import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, Mail } from 'lucide-react'
import AuthLayout from '../components/AuthLayout'
import Button from '../components/Button'
import FormMessage from '../components/FormMessage'
import PasswordField from '../components/PasswordField'
import TextField from '../components/TextField'
import { useAuth } from '../context/AuthContext'
import { emailError } from '../utils/validation'

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const { login } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const successMessage = location.state?.message
  const destination = location.state?.from ?? '/chat'

  function handleChange(field) {
    return (event) => {
      const { value } = event.target
      setForm((current) => ({ ...current, [field]: value }))

      if (errors[field]) {
        setErrors((current) => ({ ...current, [field]: '' }))
      }

      setFormError('')
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()

    const nextErrors = {
      email: emailError(form.email),
      password: form.password ? '' : 'Enter your password.',
    }

    setErrors(nextErrors)
    setFormError('')

    if (Object.values(nextErrors).some(Boolean)) return

    setSubmitting(true)
    try {
      await login(form)
      navigate(destination, { replace: true })
    } catch (error) {
      setFormError(error.message || 'Unable to log in. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Pick up right where your family left off."
      footer={
        <p>
          New to Family Chat?{' '}
          <Link
            to="/signup"
            className="font-semibold text-brand-700 transition hover:text-brand-800"
          >
            Create an account
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {successMessage ? (
          <FormMessage tone="success">{successMessage}</FormMessage>
        ) : null}

        {formError ? <FormMessage>{formError}</FormMessage> : null}

        <TextField
          id="login-email"
          label="Email address"
          type="email"
          inputMode="email"
          icon={Mail}
          placeholder="ada@example.com"
          autoComplete="email"
          value={form.email}
          onChange={handleChange('email')}
          error={errors.email}
        />

        <PasswordField
          id="login-password"
          label="Password"
          placeholder="Enter your password"
          autoComplete="current-password"
          value={form.password}
          onChange={handleChange('password')}
          error={errors.password}
        />

        <div className="flex justify-end">
          <Link
            to="/forgot-password"
            className="text-sm font-semibold text-brand-700 transition hover:text-brand-800"
          >
            Forgot password?
          </Link>
        </div>

        <Button type="submit" loading={submitting} className="w-full">
          Log in
          {!submitting ? (
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          ) : null}
        </Button>
      </form>
    </AuthLayout>
  )
}
