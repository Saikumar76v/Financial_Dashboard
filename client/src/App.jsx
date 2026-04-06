import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Layout from './components/Layout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Records from './pages/Records'
import Users from './pages/Users'

function PrivateRoute({ children }) {
  const { token, loading } = useAuth()
  if (loading) return <p className="muted center">Loading…</p>
  if (!token) return <Navigate to="/login" replace />
  return children
}

function RoleRoute({ allow, children }) {
  const { user } = useAuth()
  if (!allow.includes(user?.role)) {
    return <Navigate to="/" replace />
  }
  return children
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/"
        element={
          <PrivateRoute>
            <Layout />
          </PrivateRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route
          path="records"
          element={
            <RoleRoute allow={['analyst', 'admin']}>
              <Records />
            </RoleRoute>
          }
        />
        <Route
          path="users"
          element={
            <RoleRoute allow={['admin']}>
              <Users />
            </RoleRoute>
          }
        />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}
