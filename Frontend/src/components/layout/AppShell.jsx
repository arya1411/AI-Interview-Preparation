import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { motion as Motion, AnimatePresence } from 'framer-motion'
import {
  FiSquare,
  FiHome,
  FiUser,
  FiLogOut,
  FiMenu,
  FiX,
  FiZap,
  FiLayers,
} from 'react-icons/fi'
import { useUser } from '../../context/useUser'
import { notifyError } from '../../utils/toast'

const NAV_ITEMS = [
  { label: 'Dashboard',     path: '/dashboard', icon: FiHome   },
  { label: 'Test Arena',    path: '/test',       icon: FiZap   },
  { label: 'Core Subjects', path: '/core',       icon: FiLayers },
  { label: 'Profile',       path: '/profile/edit', icon: FiUser },
]

const AppShell = ({ children, title, subtitle, compactHeader = false }) => {
  const { user, logout } = useUser()
  const navigate = useNavigate()
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const handleLogout = async () => {
    try {
      await logout()
      navigate('/login')
    } catch {
      notifyError('Could not sign out. Please try again.')
    }
  }

  const initials = (user?.name || 'G').slice(0, 2).toUpperCase()

  const sidebarContent = (
    <div className="flex h-full flex-col border-r border-neutral-800 bg-neutral-950">
      {/* Logo */}
      <Link to="/" className="flex items-center gap-2.5 px-6 pb-8 pt-10">
        <FiSquare className="text-white" size={24} strokeWidth={2.5} />
        <span className="text-sm font-bold tracking-widest uppercase text-white">
          PrepAI
        </span>
      </Link>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-4">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const isActive = location.pathname === item.path
          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setSidebarOpen(false)}
              className={`group flex items-center gap-3 px-3 py-2 text-xs font-semibold tracking-wide uppercase transition-all duration-200 ${
                isActive
                  ? 'text-white'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <Icon size={16} />
              {item.label}
              {isActive && (
                <div className="ml-auto h-1 w-1 bg-white" />
              )}
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="px-6 pb-6">
        <div className="mb-4 flex items-center gap-3">
          <div className="grid h-8 w-8 place-items-center border border-neutral-800 text-[10px] font-bold text-white">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[11px] font-bold uppercase tracking-wider text-white">
              {user?.name || 'Guest'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 border border-neutral-700 bg-neutral-950 py-2 text-[10px] font-bold uppercase tracking-widest text-white transition hover:bg-white hover:text-black"
        >
          <FiLogOut size={12} />
          Sign Out
        </button>
      </div>
    </div>
  )

  return (
    <div className="flex min-h-screen bg-neutral-950">
      {/* ── Desktop sidebar ── */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">
        {sidebarContent}
      </aside>

      {/* ── Mobile sidebar overlay ── */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <Motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
              onClick={() => setSidebarOpen(false)}
            />
            <Motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="fixed inset-y-0 left-0 z-50 w-64 lg:hidden"
            >
              {sidebarContent}
            </Motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* ── Main content ── */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        {/* Top bar */}
        <header className="sticky top-0 z-20 border-b border-neutral-800 bg-neutral-950 px-6 py-4 lg:px-10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="grid h-10 w-10 place-items-center border border-neutral-800 text-white lg:hidden"
              >
                {sidebarOpen ? <FiX size={18} /> : <FiMenu size={18} />}
              </button>

              <div>
                <h1 className="text-xs font-bold uppercase tracking-[0.2em] text-white">
                  {title}
                </h1>
                {!compactHeader && subtitle && (
                  <p className="mt-1 text-[10px] font-medium uppercase tracking-wider text-neutral-400">
                    {subtitle}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="hidden text-[11px] font-bold uppercase tracking-wider text-white sm:block">
                {user?.name || 'Guest'}
              </div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 px-6 py-10 lg:px-10">{children}</main>
      </div>
    </div>
  )
}

export default AppShell
