export function inputClasses(
  hasError,
  { leading = false, trailing = false } = {},
) {
  return [
    'w-full rounded-xl border bg-white py-2.5 text-sm text-slate-900 shadow-sm outline-none transition',
    'placeholder:text-slate-400',
    leading ? 'pl-10' : 'pl-3.5',
    trailing ? 'pr-11' : 'pr-3.5',
    hasError
      ? 'border-rose-300 focus:border-rose-400 focus:ring-4 focus:ring-rose-100'
      : 'border-slate-200 hover:border-slate-300 focus:border-brand-500 focus:ring-4 focus:ring-brand-100',
    'disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500',
  ].join(' ')
}
