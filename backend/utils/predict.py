"""
utils/predict.py — Load trained model artifacts and run inference.

Design decisions:
  * Models are loaded once at module import time (lazy-loaded on first call)
    and cached in module-level variables to avoid re-loading on every request.
  * Returns both the class label and the full probability vector.
  * Extracts top feature importances for basic explainability.
"""

import json
import logging
import pickle
from pathlib import Path
from typing import Optional

import numpy as np

from utils.preprocess import clean_text

logger = logging.getLogger(__name__)

# ─── Module-level model cache ─────────────────────────────────────────────────
_model         = None
_vectorizer    = None
_label_encoder = None
_models_loaded = False


def _load_artifact(path: Path, name: str):
    """Load a single pickle artifact with error logging."""
    if not path.exists():
        raise FileNotFoundError(
            f"{name} not found at {path}. "
            "Please run the training notebook (04_model_training.ipynb) first."
        )
    with open(path, "rb") as fh:
        obj = pickle.load(fh)
    logger.info("Loaded %s from %s", name, path)
    return obj


def load_models(
    model_path: Optional[Path] = None,
    vectorizer_path: Optional[Path] = None,
    label_enc_path: Optional[Path] = None,
) -> None:
    """
    Load model artifacts into module-level cache.
    Called once at Flask app startup via app.py.

    Args:
        model_path:      Path to trained_model.pkl
        vectorizer_path: Path to vectorizer.pkl
        label_enc_path:  Path to label_encoder.pkl
    """
    global _model, _vectorizer, _label_encoder, _models_loaded

    # Use config paths as defaults
    if model_path is None or vectorizer_path is None or label_enc_path is None:
        import sys, os
        sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
        from config import MODEL_PATH, VECTORIZER_PATH, LABEL_ENC_PATH
        model_path      = model_path      or MODEL_PATH
        vectorizer_path = vectorizer_path or VECTORIZER_PATH
        label_enc_path  = label_enc_path  or LABEL_ENC_PATH

    _model         = _load_artifact(model_path,      "trained_model")
    _vectorizer    = _load_artifact(vectorizer_path,  "vectorizer")
    _label_encoder = _load_artifact(label_enc_path,   "label_encoder")
    _models_loaded = True
    logger.info("All model artifacts loaded successfully.")


def _ensure_loaded():
    """Lazy-load models if not yet initialized."""
    global _models_loaded
    if not _models_loaded:
        logger.warning("Models not pre-loaded; lazy-loading now.")
        load_models()


# ─── Feature importance extraction ────────────────────────────────────────────

def get_top_features(
    tfidf_vector,
    vectorizer,
    n: int = 10,
) -> list[dict]:
    """
    Extract the top-N TF-IDF features contributing to the prediction.

    Args:
        tfidf_vector: Sparse matrix row (1 x vocab_size).
        vectorizer:   Fitted TfidfVectorizer.
        n:            Number of top features to return.

    Returns:
        List of {"feature": str, "score": float} sorted by score descending.
    """
    feature_names = vectorizer.get_feature_names_out()
    dense         = tfidf_vector.toarray().flatten()
    top_indices   = np.argsort(dense)[::-1][:n]

    return [
        {"feature": feature_names[i], "score": round(float(dense[i]), 4)}
        for i in top_indices
        if dense[i] > 0
    ]


# ─── Main prediction function ─────────────────────────────────────────────────

def predict(text: str) -> dict:
    """
    Classify a piece of news text as FAKE or REAL.

    Pipeline:
        raw text → preprocess → TF-IDF transform → model.predict_proba → label

    Args:
        text: Raw article text (may be dirty; preprocessing handles cleaning).

    Returns:
        {
            "prediction":   "FAKE" | "REAL",
            "confidence":   float,          ← probability of predicted class
            "probabilities": {
                "FAKE": float,
                "REAL": float,
            },
            "top_features": [...],           ← top TF-IDF features
            "cleaned_text": str,             ← text after preprocessing
        }

    Raises:
        ValueError:    If text is empty after preprocessing.
        RuntimeError:  If models fail to load.
    """
    _ensure_loaded()

    if not text or not isinstance(text, str):
        raise ValueError("Input text must be a non-empty string.")

    # 1. Preprocess
    cleaned = clean_text(text)
    if not cleaned.strip():
        raise ValueError(
            "Text is empty after preprocessing. "
            "Please provide more meaningful article content."
        )

    # 2. TF-IDF transform
    tfidf_vec = _vectorizer.transform([cleaned])

    # 3. Predict class probabilities
    proba = _model.predict_proba(tfidf_vec)[0]   # shape: (n_classes,)

    # 4. Decode label
    classes     = _label_encoder.classes_           # e.g. ['FAKE', 'REAL']
    pred_index  = int(np.argmax(proba))
    pred_label  = str(classes[pred_index])
    confidence  = float(proba[pred_index])

    # Build full probability dict  {class_name: prob, ...}
    probabilities = {str(cls): round(float(p), 4) for cls, p in zip(classes, proba)}

    # 5. Top feature importances (explainability)
    top_features = get_top_features(tfidf_vec, _vectorizer, n=10)

    logger.info(
        "Prediction: %s (confidence=%.3f) for text of length %d",
        pred_label, confidence, len(text),
    )

    return {
        "prediction":    pred_label,
        "confidence":    round(confidence, 4),
        "probabilities": probabilities,
        "top_features":  top_features,
        "cleaned_text":  cleaned[:500],   # return first 500 chars of cleaned text
    }
