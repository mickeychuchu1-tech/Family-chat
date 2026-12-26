from fastapi import APIRouter, Depends, Query

from app.core.deps import get_current_user
from app.db.messages import list_messages
from app.schemas.chat import MessageListResponse

router = APIRouter(prefix="/api/chat", tags=["chat"])


@router.get("/messages", response_model=MessageListResponse)
def get_messages(
    room_id: str = Query(default="family", min_length=1, max_length=100),
    limit: int = Query(default=50, ge=1, le=200),
    _current_user: dict = Depends(get_current_user),
) -> MessageListResponse:
    return MessageListResponse(messages=list_messages(room_id=room_id, limit=limit))
