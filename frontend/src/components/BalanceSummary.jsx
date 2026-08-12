export default function BalanceSummary({ balances, settlements }) {
  if (!balances || balances.length === 0) return null

  return (
    <div className="section">
      <p className="section-title">Balances</p>
      <div className="balance-list">
        {balances.map(b => {
          const cls = b.balance > 0 ? 'positive' : b.balance < 0 ? 'negative' : 'zero'
          const label = b.balance > 0
            ? `+$${b.balance.toFixed(2)}`
            : b.balance < 0
            ? `-$${Math.abs(b.balance).toFixed(2)}`
            : '$0.00'
          return (
            <div key={b.member_id} className={`balance-item ${cls}`}>
              <span className="balance-name">{b.name}</span>
              <span className="balance-amount">{label}</span>
            </div>
          )
        })}
      </div>

      {settlements.length > 0 && (
        <>
          <p className="settlements-title">Who pays who</p>
          <div className="settlement-list">
            {settlements.map((s, i) => (
              <div key={i} className="settlement-item">
                <span className="settlement-from">{s.from}</span>
                <span className="settlement-arrow">→ pays →</span>
                <span className="settlement-to">{s.to}</span>
                <span className="settlement-amount">${s.amount.toFixed(2)}</span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
