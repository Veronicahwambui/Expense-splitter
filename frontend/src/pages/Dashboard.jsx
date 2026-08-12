import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getDashboard } from '../api'

export default function Dashboard() {
  const [data, setData] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    getDashboard().then(r => setData(r.data))
  }, [])

  if (!data) return <div className="page"><p className="muted">Loading…</p></div>

  const { stats, recent_expenses, pending_settlements, groups } = data

  return (
    <div className="page">
      <header className="dash-header">
        <div>
          <h1 className="dash-title">Dashboard</h1>
          <p className="dash-sub">Your spending at a glance</p>
        </div>
        <button className="btn-ghost" onClick={() => navigate('/')}>← Home</button>
      </header>

      {/* Stats */}
      <div className="dash-stats">
        <div className="dash-stat-card accent">
          <span className="dash-stat-label">Total Spent</span>
          <span className="dash-stat-value">${stats.total_amount.toFixed(2)}</span>
        </div>
        <div className="dash-stat-card">
          <span className="dash-stat-label">Groups</span>
          <span className="dash-stat-value">{stats.total_groups}</span>
        </div>
        <div className="dash-stat-card">
          <span className="dash-stat-label">Members</span>
          <span className="dash-stat-value">{stats.total_members}</span>
        </div>
        <div className="dash-stat-card">
          <span className="dash-stat-label">Expenses</span>
          <span className="dash-stat-value">{stats.total_expenses}</span>
        </div>
      </div>

      <div className="dash-grid">
        {/* Recent Expenses */}
        <div className="section">
          <p className="section-title">Recent Expenses</p>
          {recent_expenses.length === 0 ? (
            <p className="muted" style={{ padding: '1rem 0' }}>No expenses yet.</p>
          ) : (
            <div className="dash-expense-list">
              {recent_expenses.map(e => (
                <div
                  key={e.id}
                  className="dash-expense-row"
                  onClick={() => navigate(`/groups/${e.group_id}`)}
                >
                  <div className="dash-expense-info">
                    <span className="dash-expense-title">{e.title}</span>
                    <span className="dash-expense-group">{e.group_name} · {e.paid_by_name}</span>
                  </div>
                  <span className="dash-expense-amt">${e.amount.toFixed(2)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pending Settlements */}
        <div className="section">
          <p className="section-title">Pending Settlements</p>
          {pending_settlements.length === 0 ? (
            <div className="dash-settled">
              <span className="dash-settled-icon">✓</span>
              <p>All settled up!</p>
            </div>
          ) : (
            <div className="dash-settlement-list">
              {pending_settlements.map((s, i) => (
                <div
                  key={i}
                  className="dash-settlement-row"
                  onClick={() => navigate(`/groups/${s.group_id}`)}
                >
                  <div className="dash-settlement-info">
                    <div className="dash-settlement-names">
                      <span className="dash-settlement-from">{s.from}</span>
                      <span className="dash-arrow">→</span>
                      <span className="dash-settlement-to">{s.to}</span>
                    </div>
                    <span className="dash-settlement-group">{s.group_name}</span>
                  </div>
                  <span className="dash-settlement-amt">${s.amount.toFixed(2)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Groups Summary */}
      <div className="section" style={{ marginTop: '1rem' }}>
        <p className="section-title">Groups Overview</p>
        {groups.length === 0 ? (
          <p className="muted" style={{ padding: '1rem 0' }}>No groups yet.</p>
        ) : (
          <div className="dash-groups-table">
            <div className="dash-table-head">
              <span>Group</span>
              <span>Members</span>
              <span>Expenses</span>
              <span>Total Spent</span>
            </div>
            {groups.map(g => (
              <div
                key={g.id}
                className="dash-table-row"
                onClick={() => navigate(`/groups/${g.id}`)}
              >
                <span className="dash-table-name">{g.name}</span>
                <span>{g.member_count}</span>
                <span>{g.expense_count}</span>
                <span className="dash-table-amount">${g.total_amount.toFixed(2)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
