import { CircleAlert, CircleCheck, Info } from 'lucide-react'

const tones = {
  error: {
    classes: 'border-rose-200 bg-rose-50 text-rose-700',
    Icon: CircleAlert,
  },
  success: {
    classes: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    Icon: CircleCheck,
  },
  info: {
    classes: 'border-brand-200 bg-brand-50 text-brand-800',
    Icon: Info,
  },
}

export default function FormMessage({ tone = 'error', children, className = '' }) {
  const { classes, Icon } = tones[tone] ?? tones.error

  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-sm ${classes} ${className}`}
    >
      <Icon aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
      <div className="min-w-0">{children}</div>
    </div>
  )
}
