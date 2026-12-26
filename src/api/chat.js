const API_BASE = (import.meta.env.VITE_BACKEND_URL || '').replace(/\/$/, '')
const BASE = `${API_BASE}/api/chat`

export async function getMessages(roomId = "family") {
  const res = await fetch(`${BASE}/messages?room_id=${encodeURIComponent(roomId)}`, {
    credentials: "include",
    headers: { Accept: "application/json" },
  })
  if (!res.ok) {
    throw new Error("Unable to load messages")
  }
  const data = await res.json()
  return data.messages || []
}
