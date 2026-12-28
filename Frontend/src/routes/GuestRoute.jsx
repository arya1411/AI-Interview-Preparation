import { Navigate, Outlet } from 'react-router-dom'
import { useUser } from '../context/useUser'

export default function GuestRoute() {
  const { user, loading } = useUser()

  if (loading) {
    return (
      <div role="status" className="grid min-h-screen place-items-center bg-white text-sm text-neutral-600 dark:bg-neutral-950 dark:text-neutral-300">
        Checking your session…
      </div>
    )
  }

  return user ? <Navigate to="/dashboard" replace /> : <Outlet />
}
