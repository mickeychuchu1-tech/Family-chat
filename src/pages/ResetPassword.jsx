import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import AuthLayout from '../components/AuthLayout'
import Button from '../components/Button'
import FormMessage from '../components/FormMessage'
import PasswordField from '../components/PasswordField'
import PasswordStrength from '../components/PasswordStrength'
import { useAuth } from '../context/AuthContext'
import {
  confirmPasswordError,
  passwordError,
} from '../utils/validation'

export default function ResetPassword() {
  const [searchParams] = useSearchParams()
  const [form, setForm] = useState({ password: '', confirmPassword: '' })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)

  const { resetPassword } = useAuth()
  const navigate = useNavigate()
  const token = searchParams.get('token')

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
      password: passwordError(form.password),
      confirmPassword: confirmPasswordError(
        form.confirmPassword,
        form.password,
      ),
    }

    setErrors(nextErrors)
    setFormError('')

    if (Object.values(nextErrors).some(Boolean)) return

    setSubmitting(true)
    try {
      await resetPassword({ token, password: form.password })
      setDone(true)
    } catch (error) {
      setFormError(
        error.message || 'We could not reset your password. Try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  if (!token) {
    return (
      <AuthLayout
        title="Reset link missing"
        subtitle="This page needs a valid password reset link."
        footer={
          <p>
            Back to{' '}
            <Link
              to="/login"
              className="font-semibold text-brand-700 transition hover:text-brand-800"
            >
              log in
            </Link>
          </p>
        }
      >
        <div className="space-y-5">
          <FormMessage tone="error">
            We couldn&apos;t find a reset token in this link. Request a new
            password reset email to continue.
          </FormMessage>
          <Button
            className="w-full"
            onClick={() => navigate('/forgot-password')}
          >
            Request a new link
          </Button>
        </div>
      </AuthLayout>
    )
  }

  if (done) {
    return (
      <AuthLayout
        title="Password updated"
        subtitle="You're all set. Log in with your new password."
        footer={
          <p>
            Back to{' '}
            <Link
              to="/login"
              className="font-semibold text-brand-700 transition hover:text-brand-800"
            >
              log in
            </Link>
          </p>
        }
      >
        <div className="space-y-5">
          <FormMessage tone="success">
            Your password has been changed successfully.
          </FormMessage>
          <Button
            className="w-full"
            onClick={() =>
              navigate('/login', {
                replace: true,
                state: {
                  message:
                    'Your password has been updated. Log in with your new password.',
                },
              })
            }
          >
            Log in with new password
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Button>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      title="Choose a new password"
      subtitle="Make it something strong and memorable."
      footer={
        <p>
          Back to{' '}
          <Link
            to="/login"
            className="font-semibold text-brand-700 transition hover:text-brand-800"
          >
            log in
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {formError ? <FormMessage>{formError}</FormMessage> : null}

        <div>
          <PasswordField
            id="reset-password"
            label="New password"
            placeholder="At least 8 characters"
            autoComplete="new-password"
            value={form.password}
            onChange={handleChange('password')}
            error={errors.password}
            hint="Use 8 or more characters with a letter and a number."
          />
          <PasswordStrength password={form.password} />
        </div>

        <PasswordField
          id="reset-confirm-password"
          label="Confirm new password"
          placeholder="Re-enter your new password"
          autoComplete="new-password"
          value={form.confirmPassword}
          onChange={handleChange('confirmPassword')}
          error={errors.confirmPassword}
        />

        <Button type="submit" loading={submitting} className="w-full">
          Update password
          {!submitting ? (
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          ) : null}
        </Button>
      </form>
    </AuthLayout>
  )
}
