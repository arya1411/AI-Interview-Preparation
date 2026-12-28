import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import './index.css'
import App from './App.jsx'
import { ThemeProvider } from './context/ThemeContext'
import { UserProvider } from './context/userContext'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <UserProvider>
          <App />
          <div className="pointer-events-none fixed left-1/2 top-0 z-30 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-b-lg border border-t-0 border-neutral-700 bg-neutral-900 px-3 pb-0.5 pt-[env(safe-area-inset-top)] text-[10px] leading-4 text-neutral-100 print:hidden">
            <span className="font-bold">v0.9</span>
            <span aria-hidden="true">·</span>
            <span>Test version</span>
          </div>
          <Toaster position="top-right" />
        </UserProvider>
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>,
)
