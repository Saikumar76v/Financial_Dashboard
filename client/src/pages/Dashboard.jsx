import { useEffect, useState } from 'react'
import { api } from '../api/client'
import { useAuth } from '../context/AuthContext'

function money(n) {
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(n)
}

export default function Dashboard() {
  const { user } = useAuth()
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const { data: res } = await api.get('/api/dashboard/summary')
        if (!cancelled) setData(res)
      } catch (e) {
        if (!cancelled)
          setError(e.response?.data?.error || 'Failed to load dashboard')
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  if (loading) return <p className="muted">Loading dashboard…</p>
  if (error) return <p className="error">{error}</p>
  if (!data) return null

  const { totals, categoryTotals, recentActivity } = data

  return (
    <div className="page">
      <h1>Welcome, {user?.name}</h1>
      <p className="muted">
        Role: <strong>{user?.role}</strong>. Viewers see summary and recent
        activity; analysts and admins can open the full records list.
      </p>

      <section className="grid stats">
        <div className="card stat">
          <h3>Total income</h3>
          <p className="figure income">{money(totals.totalIncome)}</p>
        </div>
        <div className="card stat">
          <h3>Total expenses</h3>
          <p className="figure expense">{money(totals.totalExpense)}</p>
        </div>
        <div className="card stat">
          <h3>Net balance</h3>
          <p className="figure">{money(totals.netBalance)}</p>
        </div>
      </section>

      <section className="card">
        <h2>By category</h2>
        <table className="table">
          <thead>
            <tr>
              <th>Category</th>
              <th>Type</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {categoryTotals.length === 0 && (
              <tr>
                <td colSpan={3} className="muted">
                  No data yet.
                </td>
              </tr>
            )}
            {categoryTotals.map((row, i) => (
              <tr key={`${row.category}-${row.type}-${i}`}>
                <td>{row.category}</td>
                <td>
                  <span className={`pill ${row.type}`}>{row.type}</span>
                </td>
                <td>{money(row.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="card">
        <h2>Recent activity</h2>
        <ul className="activity">
          {recentActivity.length === 0 && (
            <li className="muted">No recent entries.</li>
          )}
          {recentActivity.map((r) => (
            <li key={r.id}>
              <span className={`pill ${r.type}`}>{r.type}</span>
              <strong>{money(r.amount)}</strong>
              <span>{r.category}</span>
              <span className="muted">
                {new Date(r.date).toLocaleDateString()}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
