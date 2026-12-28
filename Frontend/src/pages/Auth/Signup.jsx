import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion as Motion } from 'framer-motion'
import { FiSquare, FiArrowRight } from 'react-icons/fi'
import { authClient } from '../../utils/authClient'
import { useUser } from '../../context/useUser'
import { getErrorMessage } from '../../utils/helper'
import { notifyError, notifySuccess } from '../../utils/toast'
import uploadImage, { profileUploadsEnabled } from '../../utils/uploadimage'
import AuthMosaic from './AuthMosaic'
import GoogleSignIn from './GoogleSignIn'

// Validation helpers
const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

const getPasswordStrength = (password) => {
  let strength = 0
  const errors = []
  
  if (password.length >= 8) strength += 1
  else errors.push('8+ characters')
  
  if (password.length <= 128) strength += 1
  else errors.push('max 128 characters')
  
  if (/[A-Z]/.test(password)) strength += 1
  else errors.push('uppercase letter')
  
  if (/[a-z]/.test(password)) strength += 1
  else errors.push('lowercase letter')
  
  if (/[0-9]/.test(password)) strength += 1
  else errors.push('number')
  
  if (/[^A-Za-z0-9]/.test(password)) strength += 1
  else errors.push('special character')
  
  return { strength: strength / 6, errors }
}

const SignupPage = () => {
  const { refreshUser } = useUser()
  const [busy, setBusy] = useState(false)
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    profileImageUrl: '',
  })
  const [passwordErrors, setPasswordErrors] = useState([])
  const [passwordStrength, setPasswordStrength] = useState(0)
  const invalidEmail = Boolean(form.email) && !validateEmail(form.email)

  const onChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    
    if (name === 'password') {
      const { strength, errors } = getPasswordStrength(value)
      setPasswordStrength(strength)
      setPasswordErrors(errors)
    }
  }

  const onPickImage = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const imageUrl = await uploadImage(file)
      setForm((prev) => ({ ...prev, profileImageUrl: imageUrl }))
      notifySuccess('Image uploaded')
    } catch (error) {
      notifyError(getErrorMessage(error, 'Image upload failed'))
    }
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    
    // Frontend validation
    if (form.name.length < 2) {
      notifyError('Name must be at least 2 characters')
      return
    }
    if (form.name.length > 50) {
      notifyError('Name must not exceed 50 characters')
      return
    }
    if (!validateEmail(form.email)) {
      notifyError('Please provide a valid email address')
      return
    }
    if (passwordErrors.length > 0) {
      notifyError('Password does not meet requirements')
      return
    }
    
    // Check common passwords
    const commonPasswords = ['password', '12345678', 'qwerty', 'abc123', 'letmein', 'admin', 'welcome']
    if (commonPasswords.includes(form.password.toLowerCase())) {
      notifyError('Password is too common. Please choose a stronger password.')
      return
    }
    
    setBusy(true)
    try {
      const { error } = await authClient.signUp.email({
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        image: form.profileImageUrl || undefined,
      })
      if (error) {
        notifyError(error.message || 'Could not create your account')
        return
      }
      await refreshUser()
      notifySuccess('Account created')
    } catch (error) {
      notifyError(getErrorMessage(error, 'Signup failed'))
    } finally {
      setBusy(false)
    }
  }


  return (
    <main className="claude-home flex min-h-dvh bg-white text-black dark:bg-neutral-950 dark:text-white">
      <AuthMosaic />
      <div className="flex w-full items-center justify-center px-6 py-10 sm:px-8 lg:w-1/2">
        <Motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-xs"
        >
          <Link to="/" className="mb-8 inline-flex items-center gap-3">
            <FiSquare size={24} strokeWidth={2.5} aria-hidden="true" />
            <span className="text-sm font-bold uppercase tracking-[0.3em]">PrepAI</span>
          </Link>

          <h1 className="text-xs font-bold uppercase tracking-[0.2em]">Create Account</h1>

          <form onSubmit={onSubmit} className="mt-6 space-y-5">
            <div>
              <label htmlFor="signup-name" className="mb-2 block text-[10px] font-bold uppercase tracking-widest text-neutral-500 dark:text-neutral-400">
                Full name
              </label>
              <input
                id="signup-name"
                className="input-minimal"
                type="text"
                name="name"
                autoComplete="name"
                value={form.name}
                onChange={onChange}
                required
              />
            </div>

            <div>
              <label htmlFor="signup-email" className="mb-2 block text-[10px] font-bold uppercase tracking-widest text-neutral-500 dark:text-neutral-400">
                Email
              </label>
              <input
                id="signup-email"
                className="input-minimal"
                placeholder="you@example.com"
                type="email"
                name="email"
                autoComplete="email"
                aria-invalid={invalidEmail || undefined}
                aria-describedby={invalidEmail ? 'signup-email-error' : undefined}
                value={form.email}
                onChange={onChange}
                required
              />
              {invalidEmail && (
                <p id="signup-email-error" className="mt-1 text-[9px] text-red-400">Please enter a valid email address</p>
              )}
            </div>

            <div>
              <label htmlFor="signup-password" className="mb-2 block text-[10px] font-bold uppercase tracking-widest text-neutral-500 dark:text-neutral-400">
                Password
              </label>
              <input
                id="signup-password"
                className="input-minimal"
                type="password"
                name="password"
                autoComplete="new-password"
                aria-describedby="signup-password-feedback"
                value={form.password}
                onChange={onChange}
                required
              />
              <div id="signup-password-feedback" aria-live="polite">
                {form.password && (
                  <div className="mt-2">
                    <div aria-hidden="true" className="h-1 w-full overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
                      <div
                        className={`h-full transition-all duration-300 ${
                          passwordStrength < 0.33
                            ? 'bg-red-500'
                            : passwordStrength < 0.66
                            ? 'bg-yellow-500'
                            : 'bg-green-500'
                        }`}
                        style={{ width: `${passwordStrength * 100}%` }}
                      />
                    </div>
                    {passwordErrors.length > 0 && (
                      <p className="mt-2 text-[9px] text-neutral-500 dark:text-neutral-400">
                        Missing: {passwordErrors.join(', ')}
                      </p>
                    )}
                    {passwordStrength === 1 && (
                      <p className="mt-2 text-[9px] text-green-400">Strong password</p>
                    )}
                  </div>
                )}
              </div>
            </div>

            {profileUploadsEnabled && (
              <label className="block cursor-pointer">
                <span className="mb-2 block text-[10px] font-bold uppercase tracking-widest text-neutral-500 dark:text-neutral-400">
                  Avatar <span className="font-medium lowercase tracking-normal">(optional)</span>
                </span>
                <input className="peer sr-only" type="file" accept="image/*" onChange={onPickImage} />
                <span className="flex items-center justify-center border border-dashed border-neutral-300 py-3 text-[10px] font-bold uppercase tracking-widest text-neutral-500 transition hover:border-black hover:text-black peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 dark:border-neutral-700 dark:text-neutral-400 dark:hover:border-white dark:hover:text-white">
                  {form.profileImageUrl ? 'Change image' : 'Choose image'}
                </span>
              </label>
            )}

            <button
              disabled={busy}
              type="submit"
              className="group mt-4 flex w-full items-center justify-between bg-black px-6 py-4 text-[11px] font-bold uppercase tracking-[0.2em] text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-white dark:text-black dark:hover:bg-neutral-200"
            >
              {busy ? 'Registering...' : 'Create Workspace'}
              <FiArrowRight />
            </button>
          </form>
          <GoogleSignIn />

          <p className="mt-10 text-[10px] font-bold uppercase tracking-widest text-neutral-500 dark:text-neutral-400">
            Already registered?{' '}
            <Link to="/login" className="text-black underline underline-offset-4 dark:text-white">
              Sign In
            </Link>
          </p>
        </Motion.div>
      </div>
    </main>
  )
}

export default SignupPage
