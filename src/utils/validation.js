const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function nameError(value, label) {
  const trimmed = value.trim()

  if (!trimmed) return `Enter your ${label}.`
  if (trimmed.length < 2) return `Your ${label} must be at least 2 characters.`
  if (trimmed.length > 50) return `Your ${label} is too long.`
  if (!/^[\p{L}\p{M}.'’ -]+$/u.test(trimmed)) return `Enter a valid ${label}.`

  return ''
}

export function emailError(value) {
  const trimmed = value.trim()

  if (!trimmed) return 'Enter your email address.'
  if (!EMAIL_PATTERN.test(trimmed)) return 'Enter a valid email address.'

  return ''
}

export function phoneError(value) {
  const digits = value.replace(/\D/g, '')

  if (!digits) return 'Enter your phone number.'
  if (digits.length < 7 || digits.length > 15) {
    return 'Enter a phone number with 7 to 15 digits.'
  }

  return ''
}

export function passwordError(value) {
  if (!value) return 'Create a password.'
  if (value.length < 8) return 'Use at least 8 characters.'
  if (!/[A-Za-z]/.test(value)) return 'Include at least one letter.'
  if (!/\d/.test(value)) return 'Include at least one number.'

  return ''
}

export function confirmPasswordError(value, password) {
  if (!value) return 'Re-enter your password.'
  if (value !== password) return 'Passwords do not match.'

  return ''
}

export function passwordStrength(value) {
  const checks = {
    length: value.length >= 8,
    long: value.length >= 12,
    mixedCase: /[a-z]/.test(value) && /[A-Z]/.test(value),
    number: /\d/.test(value),
    symbol: /[^A-Za-z0-9]/.test(value),
  }

  let score = 0
  if (checks.length) score += 1
  if (checks.long || checks.mixedCase) score += 1
  if (checks.number) score += 1
  if (checks.symbol) score += 1

  const labels = ['Too weak', 'Weak', 'Fair', 'Good', 'Strong']

  return { score, label: labels[score], checks }
}
