"""
routes/predict_route.py — POST /predict endpoint.

Accepts:
    { "text": "..." }          ← raw article text
    { "url":  "https://..." }  ← article URL (scraped server-side)

Returns:
    {
        "prediction":    "FAKE" | "REAL",
        "confidence":    float,
        "probabilities": { "FAKE": float, "REAL": float },
        "top_features":  [ { "feature": str, "score": float }, ... ],
        "text_preview":  str,
        "input_type":    "text" | "url",
        "source_url":    str | null,
    }
"""

import json
import logging
from datetime import datetime

from flask import Blueprint, request, jsonify

from utils.predict     import predict as run_prediction
from utils.preprocess  import clean_text
from utils.scraper     import scrape_article
from database.db       import get_db
from database.models   import Prediction

logger = logging.getLogger(__name__)

predict_bp = Blueprint("predict", __name__)


# ─── Helpers ──────────────────────────────────────────────────────────────────

def _bad_request(message: str, status: int = 400):
    return jsonify({"error": message}), status


def _save_prediction(
    text:         str,
    result:       dict,
    input_type:   str = "text",
    source_url:   str = None,
) -> int:
    """Persist a prediction record to the database. Returns the new record id."""
    top_features_json = json.dumps(result.get("top_features", []))

    record = Prediction(
        input_type   = input_type,
        source_url   = source_url,
        text         = text[:5000],      # cap stored text to 5 000 chars
        prediction   = result["prediction"],
        confidence   = result["confidence"],
        prob_fake    = result["probabilities"].get("FAKE", 0.0),
        prob_real    = result["probabilities"].get("REAL", 0.0),
        top_features = top_features_json,
        timestamp    = datetime.utcnow(),
    )

    with get_db() as db:
        db.add(record)
        db.flush()       # assigns id before commit
        new_id = record.id   # read id inside the session

    logger.info("Saved prediction id=%s label=%s", new_id, result["prediction"])
    return new_id


# ─── Route ────────────────────────────────────────────────────────────────────

@predict_bp.route("/predict", methods=["POST"])
def predict_endpoint():
    """
    POST /predict

    Body (JSON):
        { "text": "<article text>" }
        or
        { "url": "<article url>" }

    Returns 200 on success, 4xx on client error, 500 on server error.
    """
    # ── Parse JSON body ───────────────────────────────────────────────────────
    data = request.get_json(silent=True)
    if not data:
        return _bad_request("Request body must be valid JSON.")

    text       = data.get("text", "").strip()
    url        = data.get("url",  "").strip()
    input_type = "text"
    source_url = None

    # ── Determine input source ────────────────────────────────────────────────
    if url:
        # URL mode: scrape article text first
        logger.info("URL mode — scraping: %s", url)
        try:
            scraped    = scrape_article(url)
            text       = scraped["text"]
            input_type = "url"
            source_url = url
        except (ValueError, RuntimeError) as exc:
            logger.warning("Scraping failed for %s: %s", url, exc)
            return _bad_request(str(exc))
        except ImportError as exc:
            return _bad_request(str(exc), 500)

    elif not text:
        return _bad_request(
            'Request must include either "text" (article content) or "url" (article URL).'
        )

    # ── Validate text length ──────────────────────────────────────────────────
    try:
        from config import MAX_TEXT_LENGTH
    except ImportError:
        MAX_TEXT_LENGTH = 10_000

    if len(text) > MAX_TEXT_LENGTH:
        text = text[:MAX_TEXT_LENGTH]
        logger.info("Input text truncated to %d characters.", MAX_TEXT_LENGTH)

    # ── Run ML prediction ─────────────────────────────────────────────────────
    try:
        result = run_prediction(text)
    except ValueError as exc:
        return _bad_request(str(exc))
    except FileNotFoundError as exc:
        logger.error("Model file missing: %s", exc)
        return jsonify({"error": str(exc)}), 503
    except Exception as exc:
        logger.exception("Unexpected error during prediction")
        return jsonify({"error": "Internal prediction error. Please try again."}), 500

    # ── Save to database ──────────────────────────────────────────────────────
    try:
        record_id = _save_prediction(text, result, input_type, source_url)
    except Exception as exc:
        logger.error("Failed to save prediction to DB: %s", exc)
        record_id = None   # non-fatal — still return the prediction

    # ── Build response ────────────────────────────────────────────────────────
    response = {
        "id":            record_id,
        "prediction":    result["prediction"],
        "confidence":    result["confidence"],
        "probabilities": result["probabilities"],
        "top_features":  result["top_features"],
        "text_preview":  text[:300] + "…" if len(text) > 300 else text,
        "input_type":    input_type,
        "source_url":    source_url,
    }

    return jsonify(response), 200
