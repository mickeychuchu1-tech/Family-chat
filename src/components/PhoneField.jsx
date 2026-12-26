import { ChevronDown, Phone } from 'lucide-react'
import { inputClasses } from './fieldStyles'

export default function PhoneField({
  id,
  label,
  country,
  onCountryChange,
  countries,
  error,
  hint,
  className = '',
  ...inputProps
}) {
  const describedBy = error
    ? `${id}-error`
    : hint
      ? `${id}-hint`
      : undefined

  return (
    <div className={className}>
      <label
        htmlFor={id}
        className="mb-1.5 block text-sm font-medium text-slate-700"
      >
        {label}
      </label>
      <div className="flex gap-2">
        <div className="relative w-[8.75rem] shrink-0">
          <label htmlFor={`${id}-country`} className="sr-only">
            Country calling code
          </label>
          <select
            id={`${id}-country`}
            value={country}
            onChange={onCountryChange}
            className={`${inputClasses(false, {
              trailing: true,
            })} cursor-pointer appearance-none`}
          >
            {countries.map((option) => (
              <option key={option.iso} value={option.iso}>
                {option.iso} · {option.dial}
              </option>
            ))}
          </select>
          <ChevronDown
            aria-hidden="true"
            className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          />
        </div>

        <div className="relative min-w-0 flex-1">
          <Phone
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          />
          <input
            id={id}
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            aria-invalid={Boolean(error)}
            aria-describedby={describedBy}
            className={inputClasses(Boolean(error), { leading: true })}
            {...inputProps}
          />
        </div>
      </div>
      {error ? (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-1.5 text-xs font-medium text-rose-600"
        >
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-slate-500">
          {hint}
        </p>
      ) : null}
    </div>
  )
}
