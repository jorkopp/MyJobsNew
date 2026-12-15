// The header, menu and footer around every page.
import { useEffect } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { applyTheme } from '../lib/theme'
import './Layout.css'

export default function Layout() {
  const { user, logout } = useAuth()
  const theme = user ? user.profile?.theme || 'system' : null

  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  useEffect(() => {
    if (theme) applyTheme(theme)
  }, [theme])

  return (
    <div className="mj-shell">
      <header className="mj-header">
        <Link to="/" className="mj-brand">
          MyJobs
        </Link>
        <nav className="mj-nav" aria-label="Main">
          {user ? (
            <>
              <NavLink to="/" end className={({ isActive }) => (isActive ? 'active' : '')}>
                Home
              </NavLink>
              <NavLink to="/profile" className={({ isActive }) => (isActive ? 'active' : '')}>
                Profile
              </NavLink>
              <button type="button" className="mj-linkbtn" onClick={() => logout()}>
                Sign out
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login">Sign in</NavLink>
              <NavLink to="/register" className="mj-cta">
                Create account
              </NavLink>
            </>
          )}
        </nav>
      </header>
      <main className="mj-main">
        <Outlet />
      </main>
      <footer className="mj-footer">
        <span>MyJobs: match your resume, find jobs and track your applications.</span>
      </footer>
    </div>
  )
}
