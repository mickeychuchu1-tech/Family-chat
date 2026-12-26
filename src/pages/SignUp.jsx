import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Mail, User } from 'lucide-react'
import AuthLayout from '../components/AuthLayout'
import Button from '../components/Button'
import Checkbox from '../components/Checkbox'
import FormMessage from '../components/FormMessage'
import PasswordField from '../components/PasswordField'
import PasswordStrength from '../components/PasswordStrength'
import PhoneField from '../components/PhoneField'
import SelectField from '../components/SelectField'
import TextField from '../components/TextField'
import { useAuth } from '../context/AuthContext'
import { countries } from '../utils/countries'
import {
  confirmPasswordError,
  emailError,
  nameError,
  passwordError,
  phoneError,
} from '../utils/validation'

const countryOptions = countries.map((country) => ({
  value: country.name,
  label: country.name,
}))

const initialForm = {
  firstName: '',
  lastName: '',
  email: '',
  phoneCountry: 'US',
  phone: '',
  country: '',
  password: '',
  confirmPassword: '',
}

function validate(values) {
  return {
    firstName: nameError(values.firstName, 'first name'),
    lastName: nameError(values.lastName, 'last name'),
    email: emailError(values.email),
    phone: phoneError(values.phone),
    password: passwordError(values.password),
    confirmPassword: confirmPasswordError(
      values.confirmPassword,
      values.password,
    ),
  }
}

export default function SignUp() {
  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState({})
  const [terms, setTerms] = useState(false)
  const [termsError, setTermsError] = useState('')
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const { signUp } = useAuth()
  const navigate = useNavigate()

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

  function handleTermsChange(event) {
    setTerms(event.target.checked)
    if (termsError) setTermsError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()

    const nextErrors = validate(form)
    const nextTermsError = terms
      ? ''
      : 'Please accept the terms to continue.'

    setErrors(nextErrors)
    setTermsError(nextTermsError)
    setFormError('')

    const hasErrors =
      Object.values(nextErrors).some(Boolean) || Boolean(nextTermsError)
    if (hasErrors) return

    const phoneCountry = countries.find(
      (country) => country.iso === form.phoneCountry,
    )

    setSubmitting(true)
    try {
      await signUp({
        ...form,
        dialCode: phoneCountry?.dial ?? '',
      })
      navigate('/chat', { replace: true })
    } catch (error) {
      if (error.field) {
        setErrors((current) => ({
          ...current,
          [error.field]: error.message,
        }))
      } else {
        setFormError(
          error.message || 'Something went wrong. Please try again.',
        )
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Join your family's private space in less than a minute."
      footer={
        <p>
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-semibold text-brand-700 transition hover:text-brand-800"
          >
            Log in
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {formError ? <FormMessage>{formError}</FormMessage> : null}

        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            id="signup-first-name"
            label="First name"
            icon={User}
            placeholder="Ada"
            autoComplete="given-name"
            value={form.firstName}
            onChange={handleChange('firstName')}
            error={errors.firstName}
          />
          <TextField
            id="signup-last-name"
            label="Last name"
            placeholder="Lovelace"
            autoComplete="family-name"
            value={form.lastName}
            onChange={handleChange('lastName')}
            error={errors.lastName}
          />
        </div>

        <TextField
          id="signup-email"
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

        <PhoneField
          id="signup-phone"
          label="Phone number"
          country={form.phoneCountry}
          onCountryChange={handleChange('phoneCountry')}
          countries={countries}
          placeholder="555 123 4567"
          autoComplete="tel-national"
          value={form.phone}
          onChange={handleChange('phone')}
          error={errors.phone}
          hint="We'll only use this for account security."
        />

        <SelectField
          id="signup-country"
          label="Country (optional)"
          placeholder="Select your country"
          options={countryOptions}
          value={form.country}
          onChange={handleChange('country')}
        />

        <div>
          <PasswordField
            id="signup-password"
            label="Password"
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
          id="signup-confirm-password"
          label="Confirm password"
          placeholder="Re-enter your password"
          autoComplete="new-password"
          value={form.confirmPassword}
          onChange={handleChange('confirmPassword')}
          error={errors.confirmPassword}
        />

        <Checkbox
          id="signup-terms"
          checked={terms}
          onChange={handleTermsChange}
          error={termsError}
        >
          I agree to the{' '}
          <span className="font-semibold text-brand-700 underline decoration-brand-300 underline-offset-2">
            Terms of Service
          </span>{' '}
          and{' '}
          <span className="font-semibold text-brand-700 underline decoration-brand-300 underline-offset-2">
            Privacy Policy
          </span>
          .
        </Checkbox>

        <Button
          type="submit"
          loading={submitting}
          className="w-full"
        >
          Create account
          {!submitting ? (
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          ) : null}
        </Button>
      </form>
    </AuthLayout>
  )
}
