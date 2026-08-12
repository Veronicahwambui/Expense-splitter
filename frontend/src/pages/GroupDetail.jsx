import { useState, useEffect, useCallback, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getGroup, addMember, addExpense, getBalances, updateGroup, deleteGroup, deleteExpense, deleteMember } from '../api'
import BalanceSummary from '../components/BalanceSummary'
import ExpenseForm from '../components/ExpenseForm'

export default function GroupDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [group, setGroup] = useState(null)
  const [balances, setBalances] = useState(null)
  const [memberName, setMemberName] = useState('')
  const [showExpenseForm, setShowExpenseForm] = useState(false)
  const [editingName, setEditingName] = useState(false)
  const [editName, setEditName] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [confirmExpenseId, setConfirmExpenseId] = useState(null)
  const [confirmMemberId, setConfirmMemberId] = useState(null)
  const editRef = useRef(null)

  const fetchAll = useCallback(() => {
    Promise.all([getGroup(id), getBalances(id)]).then(([g, b]) => {
      setGroup(g.data)
      setBalances(b.data)
    })
  }, [id])

  useEffect(() => { fetchAll() }, [fetchAll])
  useEffect(() => { if (editingName && editRef.current) editRef.current.focus() }, [editingName])

  const handleAddMember = async (e) => {
    e.preventDefault()
    if (!memberName.trim()) return
    await addMember(id, memberName.trim())
    setMemberName('')
    fetchAll()
  }

  const handleAddExpense = async (data) => {
    await addExpense(id, data)
    setShowExpenseForm(false)
    fetchAll()
  }

  const startEditName = () => {
    setEditName(group.name)
    setEditingName(true)
    setConfirmDelete(false)
  }

  const saveEditName = async () => {
    if (editName.trim() && editName.trim() !== group.name) {
      await updateGroup(id, editName.trim())
      setGroup({ ...group, name: editName.trim() })
    }
    setEditingName(false)
  }

  const handleDelete = async () => {
    await deleteGroup(id)
    navigate('/')
  }

  const handleDeleteExpense = async (expenseId) => {
    await deleteExpense(expenseId)
    setConfirmExpenseId(null)
    fetchAll()
  }

  const handleDeleteMember = async (memberId) => {
    await deleteMember(memberId)
    setConfirmMemberId(null)
    fetchAll()
  }

  if (!group) return <div className="page"><p className="muted">Loading…</p></div>

  return (
    <div className="page">
      <button className="back-btn" onClick={() => navigate('/')}>← All Groups</button>

      <div className="group-detail-header">
        {editingName ? (
          <input
            ref={editRef}
            className="group-title-input"
            value={editName}
            onChange={e => setEditName(e.target.value)}
            onBlur={saveEditName}
            onKeyDown={e => {
              if (e.key === 'Enter') saveEditName()
              if (e.key === 'Escape') setEditingName(false)
            }}
          />
        ) : (
          <h1 className="group-title">{group.name}</h1>
        )}

        <div className="group-detail-actions">
          <button className="icon-btn" title="Rename group" onClick={startEditName}>✏️ Rename</button>
          <button className="icon-btn danger-btn" title="Delete group" onClick={() => { setConfirmDelete(true); setEditingName(false) }}>
            🗑️ Delete
          </button>
        </div>
      </div>

      {confirmDelete && (
        <div className="inline-confirm">
          <p>Delete <strong>{group.name}</strong>? This removes all members, expenses, and splits permanently.</p>
          <div className="inline-confirm-actions">
            <button className="btn-danger" onClick={handleDelete}>Yes, delete</button>
            <button className="btn-ghost" onClick={() => setConfirmDelete(false)}>Cancel</button>
          </div>
        </div>
      )}

      <div className="section">
        <p className="section-title">Members</p>
        <div className="member-list">
          {group.members.length === 0
            ? <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No members yet</span>
            : group.members.map(m => (
              <span key={m.id} className={`member-tag ${confirmMemberId === m.id ? 'member-tag-confirm' : ''}`}>
                {m.name}
                {confirmMemberId === m.id ? (
                  <>
                    <button className="member-confirm-yes" onClick={() => handleDeleteMember(m.id)}>✓</button>
                    <button className="member-confirm-no" onClick={() => setConfirmMemberId(null)}>✕</button>
                  </>
                ) : (
                  <button className="member-remove-btn" onClick={() => setConfirmMemberId(m.id)}>×</button>
                )}
              </span>
            ))
          }
        </div>
        <form className="inline-form" onSubmit={handleAddMember}>
          <input
            type="text"
            placeholder="Add a member…"
            value={memberName}
            onChange={e => setMemberName(e.target.value)}
          />
          <button type="submit">Add</button>
        </form>
      </div>

      <div className="section">
        <div className="section-header">
          <p className="section-title">Expenses</p>
          {group.members.length >= 2 && (
            <button
              className={showExpenseForm ? 'btn-ghost' : ''}
              onClick={() => setShowExpenseForm(!showExpenseForm)}
            >
              {showExpenseForm ? 'Cancel' : '+ Add Expense'}
            </button>
          )}
        </div>

        {showExpenseForm && (
          <ExpenseForm members={group.members} onSubmit={handleAddExpense} />
        )}

        {group.expenses.length === 0 ? (
          <p className="muted" style={{ padding: '1rem 0 0' }}>No expenses logged yet.</p>
        ) : (
          <div className="expense-list">
            {group.expenses.map(e => (
              <div key={e.id} className="expense-item">
                {confirmExpenseId === e.id ? (
                  <div className="expense-confirm-delete">
                    <span>Delete <strong>{e.title}</strong>?</span>
                    <div className="expense-confirm-actions">
                      <button className="btn-danger" onClick={() => handleDeleteExpense(e.id)}>Delete</button>
                      <button className="btn-ghost" onClick={() => setConfirmExpenseId(null)}>Cancel</button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="expense-title-row">
                      <div className="expense-title">{e.title}</div>
                      <button
                        className="expense-delete-btn"
                        title="Delete expense"
                        onClick={() => setConfirmExpenseId(e.id)}
                      >🗑️</button>
                    </div>
                    <div className="expense-meta">
                      <span>Paid by <strong style={{ color: 'var(--text)' }}>{e.paid_by_name}</strong></span>
                      <span className="expense-amount">${parseFloat(e.amount).toFixed(2)}</span>
                    </div>
                    <div className="split-detail">
                      Split: {e.splits.map(s => `${s.member_name} ($${parseFloat(s.amount_owed).toFixed(2)})`).join(' · ')}
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {balances && <BalanceSummary balances={balances.balances} settlements={balances.settlements} />}
    </div>
  )
}
