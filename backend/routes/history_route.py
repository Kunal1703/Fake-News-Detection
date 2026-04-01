"""
routes/history_route.py — GET /history endpoint.

Returns paginated prediction history from the database.

Query params:
    page     (int, default 1)    ← page number (1-indexed)
    per_page (int, default 20)   ← records per page (max 100)
    label    (str, optional)     ← filter by 'FAKE' or 'REAL'
"""

import logging
from flask import Blueprint, request, jsonify
from sqlalchemy import desc

from database.db     import get_db
from database.models import Prediction

logger = logging.getLogger(__name__)

history_bp = Blueprint("history", __name__)


@history_bp.route("/history", methods=["GET"])
def history_endpoint():
    """
    GET /history

    Query params:
        page     — page number (default: 1)
        per_page — items per page (default: 20, max: 100)
        label    — filter by prediction label: 'FAKE' or 'REAL'

    Response:
        {
            "data":       [ <prediction>, ... ],
            "total":      int,      ← total records matching filter
            "page":       int,
            "per_page":   int,
            "total_pages":int,
        }
    """
    # ── Parse + validate query params ─────────────────────────────────────────
    try:
        page     = max(1, int(request.args.get("page",     1)))
        per_page = min(100, max(1, int(request.args.get("per_page", 20))))
    except (ValueError, TypeError):
        return jsonify({"error": "page and per_page must be integers."}), 400

    label_filter = request.args.get("label", "").upper().strip()
    if label_filter and label_filter not in ("FAKE", "REAL"):
        return jsonify({"error": "label must be 'FAKE' or 'REAL'."}), 400

    # ── Query database ─────────────────────────────────────────────────────────
    try:
        with get_db() as db:
            query = db.query(Prediction)

            if label_filter:
                query = query.filter(Prediction.prediction == label_filter)

            total   = query.count()
            records = (
                query
                .order_by(desc(Prediction.timestamp))
                .offset((page - 1) * per_page)
                .limit(per_page)
                .all()
            )

            # Serialise INSIDE the session while objects are still attached
            data        = [r.to_dict() for r in records]
            total_pages = max(1, -(-total // per_page))   # ceiling division

    except Exception as exc:
        logger.exception("Database error fetching history")
        return jsonify({"error": "Could not retrieve history from database."}), 500

    return jsonify({
        "data":        data,
        "total":       total,
        "page":        page,
        "per_page":    per_page,
        "total_pages": total_pages,
    }), 200


@history_bp.route("/history/<int:prediction_id>", methods=["GET"])
def history_detail(prediction_id: int):
    """
    GET /history/<id>

    Returns a single prediction record by ID.
    """
    try:
        with get_db() as db:
            record = db.query(Prediction).filter(Prediction.id == prediction_id).first()
            if record is None:
                return jsonify({"error": f"Prediction {prediction_id} not found."}), 404
            data = record.to_dict()   # serialise INSIDE the session
    except Exception as exc:
        logger.exception("DB error fetching prediction id=%s", prediction_id)
        return jsonify({"error": "Database error."}), 500

    return jsonify(data), 200


@history_bp.route("/history/<int:prediction_id>", methods=["DELETE"])
def history_delete(prediction_id: int):
    """
    DELETE /history/<id>

    Removes a single prediction record.
    """
    try:
        with get_db() as db:
            record = db.query(Prediction).filter(Prediction.id == prediction_id).first()
            if record is None:
                return jsonify({"error": f"Prediction {prediction_id} not found."}), 404
            db.delete(record)
        return jsonify({"message": f"Prediction {prediction_id} deleted."}), 200

    except Exception as exc:
        logger.exception("DB error deleting prediction id=%s", prediction_id)
        return jsonify({"error": "Database error."}), 500
