import './What.css'

/** The definition, then the same definition made small above the plain-words aim. */
export default function What({ phase = 'definition' }: { phase?: string }) {
  const aim = phase === 'aim'
  return (
    <div className="what-box"><div className="what-page" data-phase={aim ? 'aim' : 'definition'}>
      <blockquote className="what-quote">
        Software testing is the process of <b>evaluating</b> and <b>verifying</b> that a software product or
        application <b>does what it is supposed to do</b>.
        <cite>
          <a href="https://www.ibm.com/topics/software-testing" target="_blank" rel="noreferrer">IBM</a>
        </cite>
      </blockquote>
      <p className="what-aim" aria-hidden={aim ? undefined : true}>
        Find as many <b>bugs</b> as possible.
      </p>
    </div></div>
  )
}
