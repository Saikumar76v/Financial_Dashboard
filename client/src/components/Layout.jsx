import { Link, NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Layout() {
  const { user, logout, isAdmin, isAnalyst } = useAuth()

  const linkStyle = ({ isActive }) => ({
    fontWeight: isActive ? 600 : 400,
    color: isActive ? 'var(--accent)' : 'var(--muted)',
  })

  return (
    <div className="shell">
      <header className="topbar">
        <Link to="/" className="brand">
          Finance Dashboard
        </Link>
        <nav className="nav">
          <NavLink to="/" end style={linkStyle}>
            Dashboard
          </NavLink>
          {isAnalyst && (
            <NavLink to="/records" style={linkStyle}>
              Records
            </NavLink>
          )}
          {isAdmin && (
            <NavLink to="/users" style={linkStyle}>
              Users
            </NavLink>
          )}
        </nav>
        <div className="user-meta">
          <span className="pill">{user?.role}</span>
          <span>{user?.name}</span>
          <button type="button" className="btn ghost" onClick={logout}>
            Log out
          </button>
        </div>
      </header>
      <main className="main">
        <Outlet />
      </main>
    </div>
  )
}
