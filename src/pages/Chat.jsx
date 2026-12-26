import { useEffect, useMemo, useRef, useState } from "react"
import { useNavigate } from "react-router-dom"
import { LogOut, Send, Wifi, WifiOff } from "lucide-react"
import Logo from "../components/Logo"
import { useAuth } from "../context/AuthContext"
import { getMessages } from "../api/chat"

const ROOM_ID = "family"
const API_BASE = (import.meta.env.VITE_BACKEND_URL || "").replace(/\/$/, "")

function getWebSocketUrl(roomId) {
  if (API_BASE) {
    const url = new URL(API_BASE)
    url.protocol = url.protocol === "https:" ? "wss:" : "ws:"
    url.pathname = "/ws/chat"
    url.search = `?room_id=${encodeURIComponent(roomId)}`
    return url.toString()
  }
  const proto = window.location.protocol === "https:" ? "wss" : "ws"
  return `${proto}://${window.location.host}/ws/chat?room_id=${encodeURIComponent(roomId)}`
}

function formatTime(iso) {
  try {
    return new Date(iso).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
  } catch {
    return ""
  }
}

export default function Chat() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState("")
  const [status, setStatus] = useState("connecting") // connecting | connected | disconnected
  const [error, setError] = useState("")
  const [notice, setNotice] = useState("")
  const wsRef = useRef(null)
  const listRef = useRef(null)
  const seenIdsRef = useRef(new Set())

  const initials = useMemo(() => {
    if (!user) return "FC"
    return `${user.firstName?.[0] ?? ""}${user.lastName?.[0] ?? ""}`.toUpperCase() || "FC"
  }, [user])

  useEffect(() => {
    if (!listRef.current) return
    listRef.current.scrollTop = listRef.current.scrollHeight
  }, [messages])

  useEffect(() => {
    let active = true

    async function loadHistory() {
      try {
        const history = await getMessages(ROOM_ID)
        if (!active) return
        const next = []
        const seen = new Set()
        for (const m of history) {
          if (!seen.has(m.id)) {
            seen.add(m.id)
            next.push(m)
          }
        }
        seenIdsRef.current = seen
        setMessages(next)
      } catch (err) {
        if (active) setError("Could not load message history.")
      }
    }

    loadHistory()
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!user) return

    const ws = new WebSocket(getWebSocketUrl(ROOM_ID))
    wsRef.current = ws
    setStatus("connecting")
    setError("")

    ws.onopen = () => {
      setStatus("connected")
      setNotice("")
    }

    ws.onmessage = (event) => {
      let data
      try {
        data = JSON.parse(event.data)
      } catch {
        return
      }

      const { type, payload } = data || {}

      if (type === "message.new" && payload) {
        setMessages((prev) => {
          if (seenIdsRef.current.has(payload.id)) return prev
          seenIdsRef.current.add(payload.id)
          return [...prev, payload]
        })
        return
      }

      if (type === "presence.join") {
        if (payload?.userId !== user.id) {
          setNotice(`${payload?.senderName || "Someone"} joined the chat.`)
        }
        return
      }

      if (type === "presence.leave") {
        if (payload?.userId !== user.id) {
          setNotice(`${payload?.senderName || "Someone"} left the chat.`)
        }
        return
      }

      if (type === "error") {
        setError(payload?.message || "Something went wrong.")
      }
    }

    ws.onclose = (event) => {
      if (wsRef.current === ws) {
        setStatus("disconnected")
        if (event.code === 4401) {
          setError("Your session expired. Please log in again.")
        }
      }
    }

    ws.onerror = () => {
      setStatus("disconnected")
    }

    return () => {
      wsRef.current = null
      try {
        ws.close()
      } catch {
        // ignore
      }
    }
  }, [user])

  async function handleLogout() {
    try {
      const ws = wsRef.current
      if (ws) ws.close()
    } catch {
      // ignore
    }
    await logout()
    navigate("/login", { replace: true })
  }

  function handleSend(e) {
    e.preventDefault()
    const content = input.trim()
    if (!content) return
    const ws = wsRef.current
    if (!ws || ws.readyState !== WebSocket.OPEN) {
      setError("Not connected. Please refresh the page.")
      return
    }
    ws.send(JSON.stringify({ type: "message.send", payload: { content } }))
    setInput("")
    setError("")
  }

  if (!user) return null

  return (
    <div className="flex min-h-screen flex-col bg-cream-50">
      <header className="border-b border-slate-200/70 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
          <Logo />

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-slate-800">
                {user.firstName} {user.lastName}
              </p>
              <p className="text-xs text-slate-500">{user.email}</p>
            </div>
            <div className="grid h-9 w-9 place-items-center rounded-full bg-brand-700 text-sm font-semibold text-white">
              {initials}
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-600 transition hover:border-slate-300 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-slate-200"
            >
              <LogOut aria-hidden="true" className="h-4 w-4" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-4 py-6 sm:px-8">
        <div className="flex flex-1 flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-xl shadow-slate-200/50">
          <div className="flex items-center justify-between gap-3 border-b border-slate-200/80 px-5 py-4">
            <div>
              <h1 className="font-display text-xl font-semibold text-slate-900">Family room</h1>
              <p className="text-xs text-slate-500">Real-time messages for everyone signed in.</p>
            </div>
            <div className="flex items-center gap-2 text-xs font-medium">
              {status === "connected" ? (
                <>
                  <Wifi aria-hidden="true" className="h-4 w-4 text-emerald-600" />
                  <span className="text-emerald-700">Connected</span>
                </>
              ) : status === "connecting" ? (
                <>
                  <Wifi aria-hidden="true" className="h-4 w-4 text-amber-500" />
                  <span className="text-amber-700">Connecting...</span>
                </>
              ) : (
                <>
                  <WifiOff aria-hidden="true" className="h-4 w-4 text-rose-500" />
                  <span className="text-rose-700">Disconnected</span>
                </>
              )}
            </div>
          </div>

          {notice ? (
            <div className="border-b border-slate-100 bg-brand-50/60 px-5 py-2 text-xs text-brand-800">
              {notice}
            </div>
          ) : null}
          {error ? (
            <div className="border-b border-rose-100 bg-rose-50 px-5 py-2 text-xs text-rose-700">
              {error}
            </div>
          ) : null}

          <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto bg-cream-50/40 px-4 py-5 sm:px-6">
            {messages.length === 0 ? (
              <div className="grid h-full min-h-[220px] place-items-center text-center">
                <div>
                  <p className="text-sm font-medium text-slate-700">No messages yet</p>
                  <p className="mt-1 text-xs text-slate-500">Say hi to start the family conversation.</p>
                </div>
              </div>
            ) : (
              messages.map((msg) => {
                const mine = msg.userId === user.id
                return (
                  <div key={msg.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-2.5 shadow-sm sm:max-w-[70%] ${
                        mine
                          ? "bg-brand-700 text-white"
                          : "border border-slate-200/80 bg-white text-slate-800"
                      }`}
                    >
                      {!mine ? (
                        <p className="mb-1 text-[11px] font-semibold text-brand-700">{msg.senderName}</p>
                      ) : null}
                      <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">{msg.content}</p>
                      <p className={`mt-1 text-[10px] ${mine ? "text-brand-100" : "text-slate-400"}`}>
                        {formatTime(msg.createdAt)}
                      </p>
                    </div>
                  </div>
                )
              })
            )}
          </div>

          <form onSubmit={handleSend} className="border-t border-slate-200/80 bg-white p-4">
            <div className="flex items-end gap-2">
              <label htmlFor="chat-message" className="sr-only">
                Message
              </label>
              <textarea
                id="chat-message"
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault()
                    e.currentTarget.form?.requestSubmit()
                  }
                }}
                placeholder="Type a message..."
                className="min-h-[44px] max-h-36 flex-1 resize-y rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-brand-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand-100"
              />
              <button
                type="submit"
                disabled={!input.trim() || status !== "connected"}
                className="inline-flex h-11 items-center gap-2 rounded-2xl bg-brand-700 px-4 text-sm font-semibold text-white transition hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-200"
              >
                <Send aria-hidden="true" className="h-4 w-4" />
                <span className="hidden sm:inline">Send</span>
              </button>
            </div>
            <p className="mt-2 text-[11px] text-slate-400">Press Enter to send, Shift+Enter for a new line.</p>
          </form>
        </div>
      </main>

      <footer className="pb-6 text-center text-xs text-slate-400">Family Chat - private family room</footer>
    </div>
  )
}
