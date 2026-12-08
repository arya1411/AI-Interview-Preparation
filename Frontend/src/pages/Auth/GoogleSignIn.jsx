import { useState } from 'react'
import { authClient } from '../../utils/authClient'
import { notifyError } from '../../utils/toast'

export default function GoogleSignIn() {
  const [busy, setBusy] = useState(false)

  async function signIn() {
    setBusy(true)
    try {
      const { error } = await authClient.signIn.social({
        provider: 'google',
        callbackURL: new URL('/dashboard', window.location.origin).href,
        errorCallbackURL: new URL('/login', window.location.origin).href,
      })
      if (error) notifyError('Google sign-in is unavailable. Try signing in with email.')
    } catch {
      notifyError('Could not start Google sign-in. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <button
      type="button"
      onClick={signIn}
      disabled={busy}
      className="mt-4 w-full border border-neutral-300 px-6 py-4 text-[11px] font-bold uppercase tracking-widest transition hover:border-black disabled:opacity-50 dark:border-neutral-700 dark:hover:border-white"
    >
      Continue with Google
    </button>
  )
}
