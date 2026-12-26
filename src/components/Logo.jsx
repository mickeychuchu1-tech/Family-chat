import { MessageCircleHeart } from 'lucide-react'

export default function Logo({ variant = 'dark', className = '' }) {
  const isLight = variant === 'light'

  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <span
        className={`grid h-9 w-9 place-items-center rounded-2xl ${
          isLight
            ? 'bg-white/15 text-white ring-1 ring-inset ring-white/25'
            : 'bg-brand-700 text-white shadow-sm shadow-brand-700/25'
        }`}
      >
        <MessageCircleHeart aria-hidden="true" className="h-5 w-5" />
      </span>
      <span
        className={`font-display text-lg font-semibold tracking-tight ${
          isLight ? 'text-white' : 'text-slate-900'
        }`}
      >
        Family Chat
      </span>
    </div>
  )
}
