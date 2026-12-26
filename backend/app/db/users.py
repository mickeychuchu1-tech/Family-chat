import hashlib
import secrets
import uuid
from datetime import datetime, timedelta, timezone
from typing import Any

from app.db.client import password_resets_collection, users_collection


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def _new_id() -> str:
    return str(uuid.uuid4())


def _normalize_email(email: str) -> str:
    return email.strip().lower()


def _user_doc_to_public(doc: dict[str, Any]) -> dict[str, Any]:
    return {
        "id": doc.get("id") or str(doc.get("_id")),
        "firstName": doc.get("first_name", ""),
        "lastName": doc.get("last_name", ""),
        "email": doc.get("email", ""),
        "phone": doc.get("phone", ""),
        "dialCode": doc.get("dial_code", ""),
        "phoneCountry": doc.get("phone_country", ""),
        "country": doc.get("country") or "",
        "createdAt": doc.get("created_at", ""),
    }


# Backward-compatible name used by routers/deps (was for sqlite Row)
def row_to_user_public(row: Any) -> dict[str, Any]:
    if row is None:
        raise ValueError("User row is None")
    if isinstance(row, dict):
        return _user_doc_to_public(row)
    # Fallback for any mapping-like object
    return _user_doc_to_public(dict(row))


def get_user_by_email(email: str) -> dict[str, Any] | None:
    normalized = _normalize_email(email)
    return users_collection().find_one({"email": normalized})


def get_user_by_id(user_id: str) -> dict[str, Any] | None:
    doc = users_collection().find_one({"_id": user_id})
    if doc:
        return doc
    # fallback if documents were stored with a separate id field
    return users_collection().find_one({"id": user_id})


def create_user(data: dict[str, Any], password_hash: str) -> dict[str, Any]:
    user_id = _new_id()
    created_at = _now_iso()
    doc = {
        "_id": user_id,
        "id": user_id,  # keep explicit id for readability/compat
        "first_name": data["first_name"].strip(),
        "last_name": data["last_name"].strip(),
        "email": _normalize_email(data["email"]),
        "phone": data["phone"].strip(),
        "dial_code": data["dial_code"].strip(),
        "phone_country": data["phone_country"].strip(),
        "country": (data.get("country") or "").strip() or None,
        "password_hash": password_hash,
        "created_at": created_at,
    }
    users_collection().insert_one(doc)
    return row_to_user_public(doc)


def update_password(user_id: str, password_hash: str) -> None:
    users_collection().update_one(
        {"$or": [{"_id": user_id}, {"id": user_id}]},
        {"$set": {"password_hash": password_hash}},
    )


def _hash_reset_token(token: str) -> str:
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


def create_password_reset(user_id: str, ttl_minutes: int = 15) -> str:
    token = secrets.token_urlsafe(32)
    token_hash = _hash_reset_token(token)
    reset_id = _new_id()
    now = datetime.now(timezone.utc)
    expires_at = (now + timedelta(minutes=ttl_minutes)).isoformat()
    col = password_resets_collection()
    # invalidate previous unused tokens for this user
    col.update_many(
        {"user_id": user_id, "used_at": None},
        {"$set": {"used_at": now.isoformat()}},
    )
    col.insert_one(
        {
            "_id": reset_id,
            "id": reset_id,
            "user_id": user_id,
            "token_hash": token_hash,
            "expires_at": expires_at,
            "used_at": None,
            "created_at": now.isoformat(),
        }
    )
    return token


def get_valid_password_reset(token: str) -> dict[str, Any] | None:
    token_hash = _hash_reset_token(token)
    now_iso = _now_iso()
    return password_resets_collection().find_one(
        {
            "token_hash": token_hash,
            "used_at": None,
            "expires_at": {"$gt": now_iso},
        }
    )


def mark_password_reset_used(reset_id: str) -> None:
    password_resets_collection().update_one(
        {"$or": [{"_id": reset_id}, {"id": reset_id}]},
        {"$set": {"used_at": _now_iso()}},
    )
