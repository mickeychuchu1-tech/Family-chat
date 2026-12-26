from functools import lru_cache
from typing import Any

from astrapy import DataAPIClient

from app.core.config import settings


def _require_astra_settings() -> None:
    missing = []
    if not settings.astra_db_api_endpoint:
        missing.append("ASTRA_DB_API_ENDPOINT")
    if not settings.astra_db_application_token:
        missing.append("ASTRA_DB_APPLICATION_TOKEN")
    if missing:
        raise RuntimeError(
            "Missing Astra DB configuration: " + ", ".join(missing)
        )


@lru_cache(maxsize=1)
def get_db():
    """Return an Astra Data API database handle."""
    _require_astra_settings()
    client = DataAPIClient(settings.astra_db_application_token)
    # astrapy v2: get_database(endpoint, keyspace=...) / keyspace may be optional depending on setup
    return client.get_database(
        settings.astra_db_api_endpoint,
        keyspace=settings.astra_db_keyspace or None,
    )


def users_collection():
    return get_db().get_collection(settings.astra_db_users_collection)


def password_resets_collection():
    return get_db().get_collection(settings.astra_db_password_resets_collection)


def messages_collection():
    return get_db().get_collection(settings.astra_db_messages_collection)


def _ensure_collection(name: str) -> None:
    db = get_db()
    try:
        # astrapy v2 returns collection names via list_collection_names()
        existing = set(db.list_collection_names())
    except Exception:
        existing = set()
    if name in existing:
        return
    try:
        db.create_collection(name)
    except Exception:
        # If it already exists (race) or the API behaves differently, ignore and let usage surface real errors.
        if name not in set(getattr(db, "list_collection_names", lambda: [])() or []):
            # Best-effort: only swallow "already exists"-like cases by rechecking
            try:
                existing = set(db.list_collection_names())
            except Exception:
                existing = set()
            if name not in existing:
                # As a fallback, attempt get_collection; if it works, collection is usable.
                try:
                    db.get_collection(name).find_one({})
                    return
                except Exception:
                    raise


def init_db() -> None:
    """Ensure required Astra collections exist."""
    _require_astra_settings()
    for name in (
        settings.astra_db_users_collection,
        settings.astra_db_password_resets_collection,
        settings.astra_db_messages_collection,
    ):
        _ensure_collection(name)
