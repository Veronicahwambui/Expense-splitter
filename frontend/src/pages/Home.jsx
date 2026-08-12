import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { getGroups, createGroup, updateGroup, deleteGroup } from '../api'
import QuickSplit from '../components/QuickSplit'

export default function Home() {
  const [groups, setGroups] = useState([])
  const [newName, setNewName] = useState('')
  const [loading, setLoading] = useState(true)
  const [editingId, setEditingId] = useState(null)
  const [editName, setEditName] = useState('')
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)
  const editRef = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    getGroups().then(r => { setGroups(r.data); setLoading(false) })
  }, [])

  useEffect(() => {
    if (editingId && editRef.current) editRef.current.focus()
  }, [editingId])

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!newName.trim()) return
    const res = await createGroup(newName.trim())
    setGroups([res.data, ...groups])
    setNewName('')
  }

  const startEdit = (e, g) => {
    e.stopPropagation()
    setEditingId(g.id)
    setEditName(g.name)
    setConfirmDeleteId(null)
  }

  const saveEdit = async (id) => {
    if (!editName.trim()) { setEditingId(null); return }
    await updateGroup(id, editName.trim())
    setGroups(groups.map(g => g.id === id ? { ...g, name: editName.trim() } : g))
    setEditingId(null)
  }

  const startDelete = (e, id) => {
    e.stopPropagation()
    setConfirmDeleteId(id)
    setEditingId(null)
  }

  const confirmDelete = async (e, id) => {
    e.stopPropagation()
    await deleteGroup(id)
    setGroups(groups.filter(g => g.id !== id))
    setConfirmDeleteId(null)
  }

  const cancelDelete = (e) => {
    e.stopPropagation()
    setConfirmDeleteId(null)
  }

  const totalMembers = groups.reduce((s, g) => s + g.member_count, 0)
  const totalExpenses = groups.reduce((s, g) => s + g.expense_count, 0)

  return (
    <div className="page">
      <header className="page-header">
        <h1>Expense <em>Splitter</em></h1>
        <p>Create a group · Add members · Split bills fairly</p>
      </header>

      {!loading && groups.length > 0 && (
        <div className="stats-row">
          <div className="stat">
            <span className="stat-value">{groups.length}</span>
            <span className="stat-label">Groups</span>
          </div>
          <div className="stat-divider" />
          <div className="stat">
            <span className="stat-value">{totalMembers}</span>
            <span className="stat-label">Members</span>
          </div>
          <div className="stat-divider" />
          <div className="stat">
            <span className="stat-value">{totalExpenses}</span>
            <span className="stat-label">Expenses</span>
          </div>
        </div>
      )}

      <QuickSplit />

      <div className="groups-section">
        <div className="section-header" style={{ marginBottom: '1rem' }}>
          <p className="section-title" style={{ marginBottom: 0 }}>Your Groups</p>
        </div>

        <form className="create-form" onSubmit={handleCreate}>
          <input
            type="text"
            placeholder="New group name — Mombasa Trip, House Bills…"
            value={newName}
            onChange={e => setNewName(e.target.value)}
          />
          <button type="submit">Create</button>
        </form>

        {loading ? (
          <p className="muted">Loading…</p>
        ) : groups.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">🧾</span>
            <p className="empty-title">No groups yet</p>
            <p className="empty-sub">Create a group above to start tracking shared expenses with friends, roommates, or travel buddies.</p>
          </div>
        ) : (
          <div className="group-grid">
            {groups.map((g, i) => (
              <div
                key={g.id}
                className="group-card"
                style={{ animationDelay: `${i * 0.06}s` }}
                onClick={() => editingId !== g.id && confirmDeleteId !== g.id && navigate(`/groups/${g.id}`)}
              >
                {confirmDeleteId === g.id ? (
                  <div className="card-confirm-delete" onClick={e => e.stopPropagation()}>
                    <p className="card-confirm-text">Delete <strong>{g.name}</strong>?</p>
                    <p className="card-confirm-sub">This removes all members and expenses.</p>
                    <div className="card-confirm-actions">
                      <button className="btn-danger" onClick={e => confirmDelete(e, g.id)}>Delete</button>
                      <button className="btn-ghost" onClick={cancelDelete}>Cancel</button>
                    </div>
                  </div>
                ) : (
                  <>
                    {editingId === g.id ? (
                      <input
                        ref={editRef}
                        className="card-edit-input"
                        value={editName}
                        onChange={e => setEditName(e.target.value)}
                        onBlur={() => saveEdit(g.id)}
                        onKeyDown={e => {
                          if (e.key === 'Enter') saveEdit(g.id)
                          if (e.key === 'Escape') setEditingId(null)
                        }}
                        onClick={e => e.stopPropagation()}
                      />
                    ) : (
                      <h2>{g.name}</h2>
                    )}
                    <div className="group-meta">
                      <span>👥 {g.member_count} members</span>
                      <span>🧾 {g.expense_count} expenses</span>
                    </div>
                    <div className="card-actions">
                      <button className="card-action-btn" title="Rename" onClick={e => startEdit(e, g)}>✏️</button>
                      <button className="card-action-btn danger" title="Delete" onClick={e => startDelete(e, g.id)}>🗑️</button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
