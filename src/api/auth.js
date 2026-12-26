const API_BASE = (import.meta.env.VITE_BACKEND_URL || '').replace(/\/$/, '')
const BASE = `${API_BASE}/api/auth`

export class AuthError extends Error {
  constructor(message, field) {
    super(message)
    this.name = 'AuthError'
    this.field = field
  }
}

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  })

  const isJson = (res.headers.get('content-type') || '').includes('application/json')
  const data = isJson ? await res.json().catch(() => null) : null

  if (!res.ok) {
    const detail = data?.detail
    const message =
      typeof detail === 'string'
        ? detail
        : Array.isArray(detail)
          ? detail.map((d) => d.msg || 'Invalid input').join(' ')
          : data?.message || 'Something went wrong. Please try again.'

    // Map common backend errors to form fields for the existing UI.
    let field
    if (res.status === 409 && /email/i.test(message)) field = 'email'
    if (res.status === 404 && path === '/forgot-password') field = 'email'

    throw new AuthError(message, field)
  }

  return data
}

export async function signUp(input) {
  const data = await request('/signup', {
    method: 'POST',
    body: JSON.stringify({
      firstName: input.firstName,
      lastName: input.lastName,
      email: input.email,
      phone: input.phone,
      dialCode: input.dialCode,
      phoneCountry: input.phoneCountry,
      country: input.country ?? '',
      password: input.password,
    }),
  })
  return data.user
}

export async function login({ email, password }) {
  const data = await request('/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
  return data.user
}

export async function requestPasswordReset(email) {
  const data = await request('/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email }),
  })
  // Backend returns { message, token, email } for the demo flow.
  return { token: data.token, email: data.email }
}

export async function resetPassword({ token, password }) {
  const data = await request('/reset-password', {
    method: 'POST',
    body: JSON.stringify({ token, password }),
  })
  return data
}

export async function getSession() {
  try {
    const res = await fetch(`${BASE}/me`, {
      credentials: 'include',
      headers: { Accept: 'application/json' },
    })
    if (!res.ok) return null
    const data = await res.json()
    return data.user ?? null
  } catch {
    return null
  }
}

export async function logout() {
  try {
    await request('/logout', { method: 'POST' })
  } catch {
    // Still clear client state even if the request fails.
  }
}
