import { passwordStrength } from '../utils/validation'

const barColors = [
  'bg-rose-400',
  'bg-rose-400',
  'bg-amber-400',
  'bg-emerald-400',
  'bg-brand-500',
]

const textColors = [
  'text-rose-600',
  'text-rose-600',
  'text-amber-600',
  'text-emerald-600',
  'text-brand-700',
]

export default function PasswordStrength({ password }) {
  if (!password) return null

  const { score, label } = passwordStrength(password)

  return (
    <div className="mt-2" aria-live="polite">
      <div className="flex gap-1.5" aria-hidden="true">
        {[1, 2, 3, 4].map((step) => (
          <span
            key={step}
            className={`h-1.5 flex-1 rounded-full transition-colors ${
              step <= score ? barColors[score] : 'bg-slate-200'
            }`}
          />
        ))}
      </div>
      <p className="mt-1.5 text-xs text-slate-500">
        Password strength:{' '}
        <span className={`font-semibold ${textColors[score]}`}>{label}</span>
      </p>
    </div>
  )
}
