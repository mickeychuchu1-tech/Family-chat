from fastapi import HTTPException, Request, status

from app.core.config import settings
from app.core.security import decode_access_token
from app.db.users import get_user_by_id, row_to_user_public


def get_current_user(request: Request) -> dict:
    token = request.cookies.get(settings.cookie_name)
    if not token:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Not authenticated")

    payload = decode_access_token(token)
    if not payload:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid or expired session")

    user_id = payload.get("sub")
    row = get_user_by_id(user_id)
    if not row:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")

    return row_to_user_public(row)


def get_current_user_optional(request: Request) -> dict | None:
    token = request.cookies.get(settings.cookie_name)
    if not token:
        return None
    payload = decode_access_token(token)
    if not payload:
        return None
    row = get_user_by_id(payload.get("sub"))
    if not row:
        return None
    return row_to_user_public(row)
