import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { motion as Motion } from 'framer-motion'
import { FiSquare, FiArrowRight } from 'react-icons/fi'
import { authClient } from '../../utils/authClient'
import { useUser } from '../../context/useUser'
import { notifyError, notifySuccess } from '../../utils/toast'
import GoogleSignIn from './GoogleSignIn'

const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

const LoginPage = () => {
  const navigate = useNavigate()
  const { refreshUser } = useUser()
  const [searchParams] = useSearchParams()
  const [busy, setBusy] = useState(false)
  const [form, setForm] = useState({ email: '', password: '' })
  const [cooldown, setCooldown] = useState(null)
  const [secondsLeft, setSecondsLeft] = useState(0)
  const email = form.email.trim().toLowerCase()
  const waiting = cooldown?.email === email && secondsLeft > 0

  useEffect(() => {
    if (!cooldown) return
    const timer = window.setInterval(() => {
      const seconds = Math.max(0, Math.ceil((cooldown.until - Date.now()) / 1000))
      setSecondsLeft(seconds)
      if (seconds === 0) window.clearInterval(timer)
    }, 250)
    return () => window.clearInterval(timer)
  }, [cooldown])

  const onChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))

  const onSubmit = async (e) => {
    e.preventDefault()
    if (waiting || busy) return
    
    // Frontend validation
    if (!validateEmail(email)) {
      notifyError('Please provide a valid email address')
      return
    }
    if (form.password.length < 1) {
      notifyError('Password is required')
      return
    }
    
    setBusy(true)
    try {
      const { error } = await authClient.signIn.email({
        email,
        password: form.password,
        fetchOptions: {
          onError: ({ response, error: responseError }) => {
            if (response.status !== 429) return
            const seconds = Number(responseError?.retryAfter || response.headers.get('Retry-After') || response.headers.get('X-Retry-After'))
            if (!Number.isFinite(seconds) || seconds <= 0) return
            setCooldown({ email, until: Date.now() + seconds * 1000 })
            setSecondsLeft(seconds)
          },
        },
      })
      if (error) {
        notifyError(error.status === 401 ? 'Invalid email or password' : error.message || 'Sign-in failed')
        return
      }
      await refreshUser()
      notifySuccess('Welcome back!')
      navigate('/dashboard')
    } catch {
      notifyError('Could not sign in. Please try again.')
    } finally {
      setBusy(false)
    }
  }


  return (
    <main className="claude-home flex min-h-screen bg-white text-black dark:bg-neutral-950 dark:text-white">

      <div className="hidden w-1/2 flex-col justify-between border-r border-neutral-200 p-12 dark:border-neutral-800 lg:flex">
        <Link to="/" className="flex w-fit items-center gap-3">
          <FiSquare size={24} strokeWidth={2.5} />
          <span className="text-sm font-bold tracking-[0.3em] uppercase">PrepAI</span>
        </Link>

        <div>
          <h2 className="text-4xl font-extrabold uppercase leading-tight tracking-tight">
            SYSTEM
            <br />
            ACCESS.
          </h2>
          <p className="mt-6 max-w-sm text-[11px] font-bold uppercase tracking-widest text-neutral-400">
            Secure entry to the interview preparation workspace. Performance tracking and session management enabled.
          </p>
        </div>

        <div className="text-[10px] font-bold tracking-widest uppercase text-neutral-300 dark:text-neutral-700">
          Vers. 2026.4.9 // AUTH_REQUIRED
        </div>
      </div>

      {/* ── Right side (Form) ── */}
      <div className="flex w-full items-center justify-center p-8 lg:w-1/2">
        <Motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-xs"
        >
          <Link to="/" className="mb-12 inline-flex lg:hidden">
            <FiSquare size={24} strokeWidth={2.5} />
          </Link>

          <h1 className="text-xs font-bold uppercase tracking-[0.2em]">Sign In</h1>
          <p className="mt-2 text-[10px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
            Enter credentials to commence session.
          </p>
          {searchParams.has('error') && (
            <p role="alert" className="mt-4 text-sm text-neutral-600 dark:text-neutral-300">
              Google sign-in failed. If you already have an account, sign in with email and link Google in Profile Settings.
            </p>
          )}

          <form onSubmit={onSubmit} className="space-y-6">
            <div>
              <label className="mb-2 block text-[10px] font-bold uppercase tracking-widest text-neutral-500 dark:text-neutral-400">
                Identification (Email)
              </label>
              <input
                className="input-minimal"
                placeholder="USERID@PREP.AI"
                type="email"
                name="email"
                autoComplete="email"
                value={form.email}
                onChange={onChange}
                required
              />
              {form.email && !validateEmail(form.email) && (
                <p className="mt-1 text-[9px] text-red-400">Please enter a valid email address</p>
              )}
            </div>

            <div>
              <label className="mb-2 block text-[10px] font-bold uppercase tracking-widest text-neutral-500 dark:text-neutral-400">
                Security Key (Password)
              </label>
              <input
                className="input-minimal"
                placeholder="••••••••"
                type="password"
                name="password"
                autoComplete="current-password"
                value={form.password}
                onChange={onChange}
                required
              />
              <Link to="/forgot-password" className="mt-2 inline-block text-sm underline underline-offset-4">
                Forgot password?
              </Link>
            </div>

            <button
              disabled={busy || waiting}
              type="submit"
              className="group flex w-full items-center justify-between bg-black px-6 py-4 text-[11px] font-bold uppercase tracking-[0.2em] text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-white dark:text-black dark:hover:bg-neutral-200"
            >
              {busy ? 'Verifying...' : waiting ? `Try again in ${secondsLeft}s` : 'Access Workspace'}
              <FiArrowRight />
            </button>
          </form>
          <GoogleSignIn />

          <p className="mt-10 text-[10px] font-bold uppercase tracking-widest text-neutral-500 dark:text-neutral-400">
            No credentials?{' '}
            <Link to="/signup" className="text-black underline underline-offset-4 dark:text-white">
              Create Account
            </Link>
          </p>
        </Motion.div>
      </div>
    </main>
  )
}

export default LoginPage
