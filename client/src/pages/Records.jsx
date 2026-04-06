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

const emptyForm = {
  amount: '',
  type: 'expense',
  category: '',
  date: new Date().toISOString().slice(0, 10),
  notes: '',
}

export default function Records() {
  const { isAdmin } = useAuth()
  const [records, setRecords] = useState([])
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [filters, setFilters] = useState({
    type: '',
    category: '',
    search: '',
  })
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const load = async (pageOverride) => {
    const p = pageOverride ?? page
    setLoading(true)
    setError('')
    try {
      const params = new URLSearchParams({ page: String(p), limit: '15' })
      if (filters.type) params.set('type', filters.type)
      if (filters.category) params.set('category', filters.category)
      if (filters.search) params.set('search', filters.search)
      const { data } = await api.get(`/api/records?${params}`)
      setRecords(data.records)
      setTotalPages(data.totalPages)
    } catch (e) {
      setError(e.response?.data?.error || 'Failed to load records')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, filters.type, filters.category])

  const onFilterSubmit = (e) => {
    e.preventDefault()
    setPage(1)
    load(1)
  }

  const submitRecord = async (e) => {
    e.preventDefault()
    setError('')
    const payload = {
      ...form,
      amount: Number(form.amount),
      date: new Date(form.date).toISOString(),
    }
    try {
      if (editingId) {
        await api.patch(`/api/records/${editingId}`, payload)
      } else {
        await api.post('/api/records', payload)
      }
      setForm(emptyForm)
      setEditingId(null)
      await load()
    } catch (err) {
      setError(err.response?.data?.error || 'Save failed')
    }
  }

  const startEdit = (r) => {
    setEditingId(r.id)
    setForm({
      amount: String(r.amount),
      type: r.type,
      category: r.category,
      date: new Date(r.date).toISOString().slice(0, 10),
      notes: r.notes || '',
    })
  }

  const remove = async (id) => {
    if (!window.confirm('Soft-delete this record?')) return
    try {
      await api.delete(`/api/records/${id}`)
      await load()
    } catch (err) {
      setError(err.response?.data?.error || 'Delete failed')
    }
  }

  return (
    <div className="page">
      <h1>Financial records</h1>

      <form className="card filters" onSubmit={onFilterSubmit}>
        <label>
          Type
          <select
            value={filters.type}
            onChange={(e) => setFilters((f) => ({ ...f, type: e.target.value }))}
          >
            <option value="">Any</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
        </label>
        <label>
          Category contains
          <input
            value={filters.category}
            onChange={(e) =>
              setFilters((f) => ({ ...f, category: e.target.value }))
            }
          />
        </label>
        <label>
          Search notes/category
          <input
            value={filters.search}
            onChange={(e) =>
              setFilters((f) => ({ ...f, search: e.target.value }))
            }
          />
        </label>
        <button type="submit" className="btn primary">
          Apply
        </button>
      </form>

      {isAdmin && (
        <form className="card form record-form" onSubmit={submitRecord}>
          <h2>{editingId ? 'Edit record' : 'New record'}</h2>
          <div className="form-row">
            <label>
              Amount
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                required
              />
            </label>
            <label>
              Type
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
              >
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
            </label>
            <label>
              Category
              <input
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                required
              />
            </label>
            <label>
              Date
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                required
              />
            </label>
          </div>
          <label>
            Notes
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </label>
          <div className="row-actions">
            <button type="submit" className="btn primary">
              {editingId ? 'Update' : 'Create'}
            </button>
            {editingId && (
              <button
                type="button"
                className="btn ghost"
                onClick={() => {
                  setEditingId(null)
                  setForm(emptyForm)
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      )}

      {error && <p className="error">{error}</p>}
      {loading ? (
        <p className="muted">Loading…</p>
      ) : (
        <div className="card">
          <table className="table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Category</th>
                <th>Amount</th>
                <th>By</th>
                {isAdmin && <th />}
              </tr>
            </thead>
            <tbody>
              {records.map((r) => (
                <tr key={r.id}>
                  <td>{new Date(r.date).toLocaleDateString()}</td>
                  <td>
                    <span className={`pill ${r.type}`}>{r.type}</span>
                  </td>
                  <td>{r.category}</td>
                  <td>{money(r.amount)}</td>
                  <td className="muted">{r.createdBy?.name || '—'}</td>
                  {isAdmin && (
                    <td className="actions">
                      <button
                        type="button"
                        className="btn small"
                        onClick={() => startEdit(r)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn small danger"
                        onClick={() => remove(r.id)}
                      >
                        Delete
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="pagination">
            <button
              type="button"
              className="btn ghost"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </button>
            <span className="muted">
              Page {page} / {totalPages}
            </span>
            <button
              type="button"
              className="btn ghost"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
