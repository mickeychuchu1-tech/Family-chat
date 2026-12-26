export default function Checkbox({
  id,
  checked,
  onChange,
  error,
  children,
}) {
  return (
    <div>
      <div className="flex items-start gap-2.5">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={onChange}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-slate-300 accent-brand-700 focus:ring-brand-200"
        />
        <label
          htmlFor={id}
          className="text-sm leading-relaxed text-slate-600"
        >
          {children}
        </label>
      </div>
      {error ? (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-1.5 text-xs font-medium text-rose-600"
        >
          {error}
        </p>
      ) : null}
    </div>
  )
}
