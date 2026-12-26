import { LoaderCircle } from 'lucide-react'

const variants = {
  primary:
    'bg-brand-700 text-white shadow-sm shadow-brand-700/20 hover:bg-brand-800 focus-visible:ring-brand-200',
  secondary:
    'border border-slate-200 bg-white text-slate-700 shadow-sm hover:border-slate-300 hover:text-slate-900 focus-visible:ring-slate-200',
  ghost:
    'text-brand-700 hover:bg-brand-50 focus-visible:ring-brand-200',
}

export default function Button({
  children,
  variant = 'primary',
  loading = false,
  disabled = false,
  type = 'button',
  className = '',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-4 disabled:cursor-not-allowed disabled:opacity-60 ${
        variants[variant] ?? variants.primary
      } ${className}`}
      {...props}
    >
      {loading ? (
        <LoaderCircle
          aria-hidden="true"
          className="h-4 w-4 animate-spin"
        />
      ) : null}
      {children}
    </button>
  )
}
