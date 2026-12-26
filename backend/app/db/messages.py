import uuid
from datetime import datetime, timezone
from typing import Any

from app.db.client import messages_collection


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def _doc_to_message(doc: dict[str, Any]) -> dict[str, Any]:
    return {
        "id": doc.get("id") or str(doc.get("_id", "")),
        "roomId": doc.get("room_id", ""),
        "userId": doc.get("user_id", ""),
        "senderName": doc.get("sender_name", ""),
        "content": doc.get("content", ""),
        "createdAt": doc.get("created_at", ""),
    }


def create_message(room_id: str, user_id: str, sender_name: str, content: str) -> dict[str, Any]:
    message_id = str(uuid.uuid4())
    created_at = _now_iso()
    doc = {
        "_id": message_id,
        "id": message_id,
        "room_id": room_id,
        "user_id": user_id,
        "sender_name": sender_name,
        "content": content,
        "created_at": created_at,
    }
    messages_collection().insert_one(doc)
    return _doc_to_message(doc)


def list_messages(room_id: str, limit: int = 50) -> list[dict[str, Any]]:
    limit = max(1, min(limit, 200))
    cursor = messages_collection().find(
        {"room_id": room_id},
        sort={"created_at": -1},
        limit=limit,
    )
    docs = list(cursor)
    # return oldest -> newest for display
    docs.reverse()
    return [_doc_to_message(doc) for doc in docs]
