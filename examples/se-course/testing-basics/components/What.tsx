import './What.css'

/** Hold the input and the expected result fixed when the implementation changes. */
export default function What({ phase = 'definition' }: { phase?: string }) {
  const faulty = phase === 'aim'
  return (
    <div className="what-box"><div className="what-page" data-fault={faulty}>
      <div className="what-input">Balance <strong>300</strong> <span aria-hidden="true">→</span> Withdraw <strong>100</strong></div>
      <div className="what-row"><span>Expected balance</span><span>300 − 100</span><strong>200</strong></div>
      <div className="what-row what-result">
        <span>Actual balance</span><span>300 {faulty ? '+' : '−'} 100</span>
        <strong>{faulty ? 400 : 200}</strong>
        <b>{faulty ? 'Fail' : 'Pass'}</b>
      </div>
    </div></div>
  )
}
