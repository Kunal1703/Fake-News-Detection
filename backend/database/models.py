"""
database/models.py — SQLAlchemy ORM models for the Fake News Detector.
"""

from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, DateTime, Text
from database.db import Base


class Prediction(Base):
    """
    Stores each prediction request + result for history tracking.

    Columns:
        id          — Auto-increment primary key.
        input_type  — 'text' or 'url' — how the user submitted the article.
        source_url  — Original URL (nullable; only set when input_type='url').
        text        — The article / snippet text that was classified.
        prediction  — 'FAKE' or 'REAL'.
        confidence  — Probability of the predicted class (0.0 – 1.0).
        prob_fake   — P(FAKE) from the model.
        prob_real   — P(REAL) from the model.
        top_features— JSON string of top TF-IDF feature weights.
        timestamp   — UTC datetime of the prediction.
    """

    __tablename__ = "predictions"

    id           = Column(Integer, primary_key=True, index=True, autoincrement=True)
    input_type   = Column(String(10), nullable=False, default="text")
    source_url   = Column(String(2048), nullable=True)
    text         = Column(Text, nullable=False)
    prediction   = Column(String(10), nullable=False)   # 'FAKE' or 'REAL'
    confidence   = Column(Float, nullable=False)
    prob_fake    = Column(Float, nullable=False)
    prob_real    = Column(Float, nullable=False)
    top_features = Column(Text, nullable=True)           # JSON string
    timestamp    = Column(DateTime, default=datetime.utcnow, nullable=False)

    def to_dict(self):
        """Serialize record to a plain dict for JSON responses."""
        return {
            "id":           self.id,
            "input_type":   self.input_type,
            "source_url":   self.source_url,
            "text_preview": self.text[:300] + "…" if len(self.text) > 300 else self.text,
            "prediction":   self.prediction,
            "confidence":   round(self.confidence, 4),
            "probabilities": {
                "FAKE": round(self.prob_fake, 4),
                "REAL": round(self.prob_real, 4),
            },
            "top_features": self.top_features,
            "timestamp":    self.timestamp.isoformat() + "Z",
        }

    def __repr__(self):
        return (
            f"<Prediction id={self.id} label={self.prediction} "
            f"conf={self.confidence:.2f} at={self.timestamp}>"
        )
