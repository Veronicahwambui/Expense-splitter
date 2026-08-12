import { useState } from 'react'

export default function ExpenseForm({ members, onSubmit }) {
  const [title, setTitle] = useState('')
  const [amount, setAmount] = useState('')
  const [paidBy, setPaidBy] = useState('')
  const [splitAmong, setSplitAmong] = useState([])

  const toggleMember = (id) => {
    setSplitAmong(prev =>
      prev.includes(id) ? prev.filter(m => m !== id) : [...prev, id]
    )
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!title || !amount || !paidBy || splitAmong.length === 0) return
    onSubmit({ title, amount: parseFloat(amount), paid_by: parseInt(paidBy), split_among: splitAmong })
  }

  return (
    <form className="expense-form" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="What was this expense? (e.g. Hotel, Dinner…)"
        value={title}
        onChange={e => setTitle(e.target.value)}
        required
      />
      <input
        type="number"
        placeholder="Amount ($)"
        value={amount}
        onChange={e => setAmount(e.target.value)}
        min="0.01"
        step="0.01"
        required
      />
      <select value={paidBy} onChange={e => setPaidBy(e.target.value)} required>
        <option value="">Who paid?</option>
        {members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
      </select>

      <p className="split-label">Split among</p>
      <div className="split-checkboxes">
        {members.map(m => (
          <label key={m.id} className={`check-pill ${splitAmong.includes(m.id) ? 'selected' : ''}`}>
            <input
              type="checkbox"
              checked={splitAmong.includes(m.id)}
              onChange={() => toggleMember(m.id)}
            />
            {m.name}
          </label>
        ))}
      </div>

      <button type="submit">Log Expense</button>
    </form>
  )
}
