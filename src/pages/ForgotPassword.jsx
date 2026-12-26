import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Mail } from 'lucide-react'
import AuthLayout from '../components/AuthLayout'
import Button from '../components/Button'
import FormMessage from '../components/FormMessage'
import TextField from '../components/TextField'
import { useAuth } from '../context/AuthContext'
import { emailError } from '../utils/validation'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [sent, setSent] = useState(null)

  const { requestPasswordReset } = useAuth()
  const navigate = useNavigate()

  async function handleSubmit(event) {
    event.preventDefault()

    const nextError = emailError(email)
    setError(nextError)
    setFormError('')

    if (nextError) return

    setSubmitting(true)
    try {
      const result = await requestPasswordReset(email)
      setSent(result)
    } catch (requestError) {
      setFormError(
        requestError.message ||
          'Something went wrong. Please try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  if (sent) {
    return (
      <AuthLayout
        title="Check your email"
        subtitle="We've sent a password reset link to your inbox."
        footer={
          <p>
            Remembered your password?{' '}
            <Link
              to="/login"
              className="font-semibold text-brand-700 transition hover:text-brand-800"
            >
              Back to log in
            </Link>
          </p>
        }
      >
        <div className="space-y-5">
          <FormMessage tone="success">
            A reset link is on its way to{' '}
            <span className="font-semibold">{sent.email}</span>.
          </FormMessage>

          <p className="text-sm leading-relaxed text-slate-600">
            In a real app you would open the link from your email. For this
            demo, continue below to choose a new password.
          </p>

          <Button
            className="w-full"
            onClick={() =>
              navigate(
                `/reset-password?token=${encodeURIComponent(sent.token)}`,
              )
            }
          >
            Continue to reset password
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Button>

          <button
            type="button"
            onClick={() => setSent(null)}
            className="w-full text-center text-sm font-semibold text-brand-700 transition hover:text-brand-800"
          >
            Use a different email
          </button>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      title="Forgot password?"
      subtitle="Enter the email linked to your account and we'll send you a reset link."
      footer={
        <p>
          Remembered your password?{' '}
          <Link
            to="/login"
            className="font-semibold text-brand-700 transition hover:text-brand-800"
          >
            Back to log in
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {formError ? <FormMessage>{formError}</FormMessage> : null}

        <TextField
          id="forgot-email"
          label="Email address"
          type="email"
          inputMode="email"
          icon={Mail}
          placeholder="ada@example.com"
          autoComplete="email"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value)
            if (error) setError('')
            setFormError('')
          }}
          error={error}
        />

        <Button type="submit" loading={submitting} className="w-full">
          Send reset link
          {!submitting ? (
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          ) : null}
        </Button>

        <p className="text-center text-sm">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 font-semibold text-brand-700 transition hover:text-brand-800"
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            Back to log in
          </Link>
        </p>
      </form>
    </AuthLayout>
  )
}
