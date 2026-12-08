import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { authClient } from '../../utils/authClient'
import { notifyError, notifySuccess } from '../../utils/toast'

export default function PasswordRecovery({ reset = false }) {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)
  const token = searchParams.get('token')
  const invalidLink = reset && (!token || searchParams.has('error'))

  async function submit(event) {
    event.preventDefault()
    if (busy || invalidLink) return
    if (reset && password !== confirmation) {
      notifyError('The passwords must match')
      return
    }

    setBusy(true)
    try {
      const { error } = reset
        ? await authClient.resetPassword({ token, newPassword: password })
        : await authClient.requestPasswordReset({
          email: email.trim().toLowerCase(),
          redirectTo: new URL('/reset-password', window.location.origin).href,
        })

      if (error) {
        notifyError(error.code === 'RESET_PASSWORD_DISABLED' ? 'Password reset email is unavailable.' : error.message || 'Could not complete the request')
        return
      }
      if (reset) {
        notifySuccess('Password updated. Sign in with your new password.')
        navigate('/login', { replace: true })
      } else {
        setSent(true)
      }
    } catch {
      notifyError('Could not complete the request. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-white p-8 text-black dark:bg-neutral-950 dark:text-white">
      <section className="w-full max-w-xs space-y-6">
        <h1 className="text-xs font-bold uppercase tracking-[0.2em]">{reset ? 'Set a new password' : 'Reset your password'}</h1>
        {invalidLink ? (
          <p role="alert" className="text-sm">
            This reset link is invalid or expired. <Link className="underline" to="/forgot-password">Request a new link</Link>.
          </p>
        ) : sent ? (
          <p role="status" className="text-sm">If an account exists for that address, you’ll receive a password reset link.</p>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            {reset ? (
              <>
                <label className="block text-sm">
                  New password
                  <input className="input-minimal" type="password" autoComplete="new-password" minLength={8} maxLength={128} value={password} onChange={(event) => setPassword(event.target.value)} required />
                </label>
                <label className="block text-sm">
                  Confirm password
                  <input className="input-minimal" type="password" autoComplete="new-password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} required />
                </label>
              </>
            ) : (
              <label className="block text-sm">
                Email
                <input className="input-minimal" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
              </label>
            )}
            <button disabled={busy} className="w-full bg-black px-6 py-4 text-[11px] font-bold uppercase tracking-widest text-white disabled:opacity-50 dark:bg-white dark:text-black">
              {busy ? 'Please wait…' : reset ? 'Update password' : 'Send reset link'}
            </button>
          </form>
        )}
        <Link to="/login" className="text-sm underline underline-offset-4">Back to sign in</Link>
      </section>
    </main>
  )
}
