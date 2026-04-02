"""
config.py — Centralized configuration for the Fake News Detector backend.
Loads settings from environment variables with sensible defaults.
"""

import os
from pathlib import Path

# ─── Base Paths ───────────────────────────────────────────────────────────────
BASE_DIR = Path(__file__).resolve().parent          # backend/
ROOT_DIR = BASE_DIR.parent                           # project root

# ─── Model Paths ──────────────────────────────────────────────────────────────
MODEL_DIR        = BASE_DIR / "model"
MODEL_PATH       = MODEL_DIR / "trained_model.pkl"
VECTORIZER_PATH  = MODEL_DIR / "vectorizer.pkl"
LABEL_ENC_PATH   = MODEL_DIR / "label_encoder.pkl"

# ─── Database ─────────────────────────────────────────────────────────────────
DATABASE_DIR = BASE_DIR / "database"
DATABASE_URL = os.getenv(
    "DATABASE_URL",
    f"sqlite:///{DATABASE_DIR / 'predictions.db'}"
)

# ─── Flask Settings ───────────────────────────────────────────────────────────
FLASK_HOST  = os.getenv("FLASK_HOST", "0.0.0.0")
FLASK_PORT  = int(os.getenv("FLASK_PORT", 5000))
FLASK_DEBUG = os.getenv("FLASK_DEBUG", "false").lower() == "true"
SECRET_KEY  = os.getenv("SECRET_KEY", "dev-secret-change-in-prod")

# ─── Prediction Settings ──────────────────────────────────────────────────────
# Maximum characters of article text to process
MAX_TEXT_LENGTH = int(os.getenv("MAX_TEXT_LENGTH", 10000))

# ─── Logging ──────────────────────────────────────────────────────────────────
LOG_LEVEL = os.getenv("LOG_LEVEL", "INFO")
LOG_FILE  = BASE_DIR / "app.log"

# ─── CORS ─────────────────────────────────────────────────────────────────────
CORS_ORIGINS = os.getenv(
    "CORS_ORIGINS",
    "http://localhost:3000,http://localhost:5173,http://127.0.0.1:5173,http://localhost:5174"
).split(",")
