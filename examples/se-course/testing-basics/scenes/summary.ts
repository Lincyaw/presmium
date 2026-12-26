import { gsapScene } from '@lincyaw/addon-motion/scene'
import { clicks } from './clicks.ts'
import { ROLE, TYPE } from './theme.ts'

// Replay the three tests from SavingsAccount against the same faulty guard.
const balance = 300
const cases = [
  { region: 'Below balance', amount: 100 },
  { region: 'At balance', amount: balance },
  { region: 'Above balance', amount: balance + 1 },
]

export default gsapScene(ctx => {
  const rows = cases.map(({ region, amount }, i) => {
    const y = 37 + 14 * i
    const expected = amount > balance ? 'Rejected' : balance - amount
    const actual = amount >= balance ? 'Rejected' : balance - amount
    const failed = actual !== expected
    return `<g>
      ${failed ? `<rect class="sm-fault" x="2" y="${y - 8}" width="156" height="12" rx="1.5" fill="var(--pm-color-danger-soft)"/>` : ''}
      <text class="sm-region" x="5" y="${y}">${region}</text>
      <text class="sm-input" x="53" y="${y}">${amount}</text>
      <text class="sm-oracle" x="86" y="${y}">${expected}</text>
      <text class="sm-fault" x="122" y="${y}" font-weight="600" fill="${failed ? ROLE.failure : ROLE.ink}">${actual}</text>
    </g>`
  }).join('')
  ctx.root.innerHTML = `
    <svg viewBox="0 0 160 76" width="100%" height="100%" fill="${ROLE.ink}" font-family="var(--pm-font-sans)" font-size="${TYPE.lead}" aria-hidden="true">
      <g class="sm-rule">
        <text x="5" y="9" font-size="${TYPE.body}" fill="${ROLE.muted}">Starting balance for each test</text>
        <text x="5" y="17" font-weight="600">SavingsAccount: ${balance}</text>
        <text x="86" y="9" font-size="${TYPE.body}" fill="${ROLE.muted}">Reject a withdrawal if</text>
        <text x="86" y="17" font-family="var(--pm-font-mono)">amount &gt; ${balance}</text>
      </g>
      <g class="sm-fault">
        <text x="122" y="17" font-family="var(--pm-font-mono)" fill="${ROLE.failure}">amount ≥ ${balance}</text>
      </g>
      <g font-size="${TYPE.body}" fill="${ROLE.muted}" font-weight="600">
        <text class="sm-region" x="5" y="26">Test condition</text>
        <text class="sm-input" x="53" y="26">Withdraw</text>
        <text class="sm-oracle" x="86" y="26">Expected</text>
        <text class="sm-fault" x="122" y="26">Actual</text>
      </g>
      ${rows}
    </svg>`
  const { tl, q, move, show } = clicks(ctx)
  ctx.gsap.set(q('.sm-rule'), { svgOrigin: '0 0', y: 22, scale: 1.3 })
  move(1, '.sm-rule', { y: 0, scale: 1 })
  // Unfold the rows below the rule as it moves up, keeping the last row in bounds.
  q('.sm-region').forEach((label, i) => ctx.gsap.set(label, {
    y: 53 + i * 6 - Number(label.getAttribute('y')), opacity: 0,
  }))
  move(1, '.sm-region', { y: 0, opacity: 1 })
  show(2, '.sm-input')
  show(3, '.sm-oracle')
  show(4, '.sm-fault')
  return tl
})
