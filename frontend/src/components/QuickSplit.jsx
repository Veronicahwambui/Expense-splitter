import { useState } from 'react'

const TIP_OPTIONS = [0, 10, 15, 18, 20]

export default function QuickSplit() {
  const [amount, setAmount] = useState('')
  const [people, setPeople] = useState(2)
  const [tip, setTip] = useState(0)
  const [customTip, setCustomTip] = useState('')
  const [names, setNames] = useState(['', ''])

  const tipPct = customTip !== '' ? parseFloat(customTip) || 0 : tip
  const base = parseFloat(amount) || 0
  const total = base + (base * tipPct) / 100
  const perPerson = people > 0 ? total / people : 0

  const handlePeopleChange = (n) => {
    const val = Math.max(2, Math.min(20, parseInt(n) || 2))
    setPeople(val)
    setNames(prev => {
      const next = [...prev]
      while (next.length < val) next.push('')
      return next.slice(0, val)
    })
  }

  const handleName = (i, val) => {
    setNames(prev => { const n = [...prev]; n[i] = val; return n })
  }

  const label = (i) => names[i].trim() || `Person ${i + 1}`

  return (
    <div className="qs-card">
      <div className="qs-header">
        <span className="qs-icon">⚡</span>
        <div>
          <p className="qs-title">Quick Split</p>
          <p className="qs-sub">Calculate instantly — no group needed</p>
        </div>
      </div>

      <div className="qs-row">
        <div className="qs-field">
          <label className="qs-label">Total Bill ($)</label>
          <input
            className="qs-input"
            type="number"
            placeholder="0.00"
            value={amount}
            onChange={e => setAmount(e.target.value)}
            min="0"
            step="0.01"
          />
        </div>
        <div className="qs-field">
          <label className="qs-label">People</label>
          <input
            className="qs-input"
            type="number"
            value={people}
            onChange={e => handlePeopleChange(e.target.value)}
            min="2"
            max="20"
          />
        </div>
      </div>

      <div className="qs-tip-row">
        <label className="qs-label">Tip</label>
        <div className="qs-tip-pills">
          {TIP_OPTIONS.map(t => (
            <button
              key={t}
              type="button"
              className={`qs-tip-pill ${tip === t && customTip === '' ? 'active' : ''}`}
              onClick={() => { setTip(t); setCustomTip('') }}
            >
              {t === 0 ? 'None' : `${t}%`}
            </button>
          ))}
          <input
            className="qs-tip-custom"
            type="number"
            placeholder="Other %"
            value={customTip}
            onChange={e => setCustomTip(e.target.value)}
            min="0"
            max="100"
          />
        </div>
      </div>

      {base > 0 && (
        <>
          <div className="qs-result">
            <div className="qs-result-main">
              <span className="qs-result-label">Each person pays</span>
              <span className="qs-result-amount">${perPerson.toFixed(2)}</span>
            </div>
            <div className="qs-result-meta">
              <span>Bill: <strong>${base.toFixed(2)}</strong></span>
              {tipPct > 0 && <span>Tip ({tipPct}%): <strong>${(base * tipPct / 100).toFixed(2)}</strong></span>}
              <span>Total: <strong>${total.toFixed(2)}</strong></span>
            </div>
          </div>

          <div className="qs-breakdown">
            <p className="qs-label" style={{ marginBottom: '0.6rem' }}>Breakdown</p>
            <div className="qs-breakdown-grid">
              {Array.from({ length: people }, (_, i) => (
                <div key={i} className="qs-person">
                  <input
                    className="qs-name-input"
                    type="text"
                    placeholder={`Person ${i + 1}`}
                    value={names[i]}
                    onChange={e => handleName(i, e.target.value)}
                  />
                  <span className="qs-person-amount">${perPerson.toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
