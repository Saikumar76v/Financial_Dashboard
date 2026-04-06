import { useEffect, useState } from 'react'
import { api } from '../api/client'

const ROLES = ['viewer', 'analyst', 'admin']
const STATUSES = ['active', 'inactive']

export default function Users() {
  const [users, setUsers] = useState([])
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    email: '',
    password: '',
    name: '',
    role: 'viewer',
    status: 'active',
  })

  const load = async () => {
    try {
      const { data } = await api.get('/api/users')
      setUsers(data.users)
    } catch (e) {
      setError(e.response?.data?.error || 'Failed to load users')
    }
  }

  useEffect(() => {
    load()
  }, [])

  const createUser = async (e) => {
    e.preventDefault()
    setError('')
    try {
      await api.post('/api/users', form)
      setForm({
        email: '',
        password: '',
        name: '',
        role: 'viewer',
        status: 'active',
      })
      await load()
    } catch (err) {
      setError(err.response?.data?.error || 'Create failed')
    }
  }

  const patchUser = async (id, patch) => {
    setError('')
    try {
      await api.patch(`/api/users/${id}`, patch)
      await load()
    } catch (err) {
      setError(err.response?.data?.error || 'Update failed')
    }
  }

  return (
    <div className="page">
      <h1>User management</h1>
      <p className="muted">Admins can create users and change roles or status.</p>

      <form className="card form" onSubmit={createUser}>
        <h2>New user</h2>
        <div className="form-row">
          <label>
            Email
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
              minLength={8}
            />
          </label>
          <label>
            Name
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </label>
          <label>
            Role
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </label>
          <label>
            Status
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
        </div>
        <button type="submit" className="btn primary">
          Create user
        </button>
      </form>

      {error && <p className="error">{error}</p>}

      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td>
                  <select
                    value={u.role}
                    onChange={(e) => patchUser(u.id, { role: e.target.value })}
                  >
                    {ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </td>
                <td>
                  <select
                    value={u.status}
                    onChange={(e) => patchUser(u.id, { status: e.target.value })}
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
