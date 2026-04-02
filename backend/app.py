"""
app.py — Main Flask application entry point for the Fake News Detector API.

Startup sequence:
    1. Configure logging.
    2. Create Flask app + CORS.
    3. Initialize database (create tables if not exist).
    4. Load ML model artifacts into memory.
    5. Register route blueprints.
    6. Start server (when run directly).
"""

import logging
import sys
from pathlib import Path

from flask import Flask, jsonify
from flask_cors import CORS

# ─── Logging Setup (must happen before any other import that logs) ─────────────
import config   # noqa: E402

logging.basicConfig(
    level    = getattr(logging, config.LOG_LEVEL, logging.INFO),
    format   = "%(asctime)s | %(levelname)-8s | %(name)s | %(message)s",
    datefmt  = "%Y-%m-%d %H:%M:%S",
    handlers = [
        logging.StreamHandler(sys.stdout),
        logging.FileHandler(config.LOG_FILE, encoding="utf-8"),
    ],
)
logger = logging.getLogger(__name__)


# ─── Application Factory ───────────────────────────────────────────────────────

def create_app() -> Flask:
    """
    Create and configure the Flask application.

    Returns:
        Fully configured Flask app instance.
    """
    app = Flask(__name__)
    app.secret_key = config.SECRET_KEY

    # ── CORS ──────────────────────────────────────────────────────────────────
    #CORS(app, origins=config.CORS_ORIGINS, supports_credentials=True)
    CORS(
        app,
        resources            = {r"/*": {"origins": config.CORS_ORIGINS}},
        supports_credentials = False,   # ← change True to False if set
        allow_headers        = ["Content-Type", "Authorization", "Accept"],
        methods              = ["GET", "POST", "DELETE", "OPTIONS"],
    )
    logger.info("CORS enabled for origins: %s", config.CORS_ORIGINS)

    # ── Database ──────────────────────────────────────────────────────────────
    from database.db import init_db
    init_db()
    logger.info("Database initialized.")

    # ── ML Model Pre-loading ──────────────────────────────────────────────────
    # Load once at startup so the first request is fast.
    # If model files don't exist yet, log a warning but don't crash —
    # the /predict endpoint will return a 503 with a helpful message.
    try:
        from utils.predict import load_models
        load_models(
            model_path      = config.MODEL_PATH,
            vectorizer_path = config.VECTORIZER_PATH,
            label_enc_path  = config.LABEL_ENC_PATH,
        )
        logger.info("ML models loaded successfully.")
    except FileNotFoundError as exc:
        logger.warning(
            "Model file(s) not found: %s\n"
            "  → Run notebooks/04_model_training.ipynb to train and save models.\n"
            "  → /predict endpoint will return 503 until models are present.",
            exc,
        )

    # ── Register Blueprints ───────────────────────────────────────────────────
    from routes.predict_route import predict_bp
    from routes.history_route import history_bp

    app.register_blueprint(predict_bp)
    app.register_blueprint(history_bp)
    logger.info("Blueprints registered: /predict, /history")

    # ── Health-check endpoint ─────────────────────────────────────────────────
    @app.route("/health", methods=["GET"])
    def health():
        """Simple liveness check for Docker / load balancer probes."""
        from utils.predict import _models_loaded
        return jsonify({
            "status":        "ok",
            "models_loaded": _models_loaded,
        }), 200

    # ── Root endpoint ─────────────────────────────────────────────────────────
    @app.route("/", methods=["GET"])
    def index():
        return jsonify({
            "service":   "Fake News Detector API",
            "version":   "1.0.0",
            "endpoints": {
                "POST /predict":        "Classify an article as FAKE or REAL",
                "GET  /history":        "List past predictions",
                "GET  /history/<id>":   "Retrieve a single prediction",
                "DELETE /history/<id>": "Delete a prediction record",
                "GET  /health":         "Liveness check",
            },
        }), 200

    # ── Global Error Handlers ─────────────────────────────────────────────────
    @app.errorhandler(404)
    def not_found(e):
        return jsonify({"error": "Endpoint not found."}), 404

    @app.errorhandler(405)
    def method_not_allowed(e):
        return jsonify({"error": "Method not allowed."}), 405

    @app.errorhandler(500)
    def internal_error(e):
        logger.exception("Unhandled 500 error")
        return jsonify({"error": "Internal server error."}), 500

    return app


# ─── Entry Point ──────────────────────────────────────────────────────────────

app = create_app()

if __name__ == "__main__":
    logger.info(
        "Starting Fake News Detector API on %s:%s (debug=%s)",
        config.FLASK_HOST, config.FLASK_PORT, config.FLASK_DEBUG,
    )
    app.run(
        host  = config.FLASK_HOST,
        port  = config.FLASK_PORT,
        debug = config.FLASK_DEBUG,
    )
