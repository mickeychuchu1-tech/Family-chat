import json
from typing import Any

from fastapi import APIRouter, Query, WebSocket, WebSocketDisconnect

from app.core.config import settings
from app.core.security import decode_access_token
from app.db.messages import create_message
from app.db.users import get_user_by_id, row_to_user_public
from app.services.chat_service import ConnectionManager

router = APIRouter(tags=["realtime"])
manager = ConnectionManager()


def _get_user_from_ws_cookie(websocket: WebSocket) -> dict | None:
    token = websocket.cookies.get(settings.cookie_name)
    if not token:
        return None
    payload = decode_access_token(token)
    if not payload:
        return None
    row = get_user_by_id(payload.get("sub"))
    if not row:
        return None
    return row_to_user_public(row)


@router.websocket("/ws/chat")
async def chat_ws(websocket: WebSocket, room_id: str = Query(default="family", min_length=1, max_length=100)) -> None:
    user = _get_user_from_ws_cookie(websocket)
    if not user:
        # Must accept before closing with a policy code in some clients? Better close directly.
        await websocket.close(code=4401)
        return

    await manager.connect(room_id, websocket)
    sender_name = f"{user['firstName']} {user['lastName']}".strip()

    # announce presence
    await manager.broadcast(
        room_id,
        {
            "type": "presence.join",
            "payload": {"userId": user["id"], "senderName": sender_name},
        },
    )

    try:
        # send a welcome/ready event to the connecting client
        await manager.send_personal(
            websocket,
            {
                "type": "session.ready",
                "payload": {"roomId": room_id, "userId": user["id"], "senderName": sender_name},
            },
        )

        while True:
            raw = await websocket.receive_text()
            try:
                data: dict[str, Any] = json.loads(raw)
            except json.JSONDecodeError:
                await manager.send_personal(
                    websocket,
                    {"type": "error", "payload": {"message": "Invalid JSON message."}},
                )
                continue

            msg_type = data.get("type")
            payload = data.get("payload") or {}

            if msg_type == "message.send":
                content = (payload.get("content") or "").strip()
                if not content:
                    await manager.send_personal(
                        websocket,
                        {"type": "error", "payload": {"message": "Message cannot be empty."}},
                    )
                    continue
                if len(content) > 2000:
                    await manager.send_personal(
                        websocket,
                        {"type": "error", "payload": {"message": "Message is too long."}},
                    )
                    continue

                message = create_message(
                    room_id=room_id,
                    user_id=user["id"],
                    sender_name=sender_name,
                    content=content,
                )
                await manager.broadcast(room_id, {"type": "message.new", "payload": message})

            elif msg_type == "typing":
                await manager.broadcast(
                    room_id,
                    {
                        "type": "typing",
                        "payload": {
                            "userId": user["id"],
                            "senderName": sender_name,
                            "isTyping": bool(payload.get("isTyping")),
                        },
                    },
                )
            elif msg_type == "ping":
                await manager.send_personal(websocket, {"type": "pong", "payload": {}})
            else:
                await manager.send_personal(
                    websocket,
                    {"type": "error", "payload": {"message": f"Unknown event type: {msg_type}"}},
                )

    except WebSocketDisconnect:
        pass
    except Exception:
        # avoid crashing the socket task
        pass
    finally:
        manager.disconnect(room_id, websocket)
        await manager.broadcast(
            room_id,
            {
                "type": "presence.leave",
                "payload": {"userId": user["id"], "senderName": sender_name},
            },
        )
