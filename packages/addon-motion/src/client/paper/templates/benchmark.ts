import { escape, TYPE } from '../frame.ts'
import { delta, meter } from '../parts.ts'
import { stage } from './stage.ts'

interface Benchmark {
  rows: { label: string, value: number }[]
  max?: number
  decimals: number
  unit: string
  deltaUnit: string
}

// baseline → comparison. Rows stay in authored order. A gain can be negative.
export default stage<Benchmark>(({ rows, max, decimals, unit, deltaUnit }, { draw, tone, beat }) => {
  const first = rows[0]!
  const last = rows[rows.length - 1]!
  const ceiling = Math.max(max ?? 0, ...rows.map(row => row.value))
  const entries = rows.map(({ label, value }, i) => {
    const final = i === rows.length - 1
    return `<div class="bar-row r${i}${final ? ' last' : ''}">
      <b>${escape(label)}</b>
      ${meter(value, ceiling, final ? tone : 'muted')}
      <strong>${value.toFixed(decimals)}<small>${escape(unit)}</small></strong>
    </div>`
  })
  draw(`
    .bars { display: grid; height: 74%; grid-template-columns: max-content 1fr max-content; column-gap: 2cqw;
      grid-template-rows: repeat(${rows.length}, 1fr) auto; align-items: center; }
    .bar-row, .difference { --fill: 1; }
    .bar-row .part-meter i { transform: scaleX(var(--fill)); }
    .bar-row strong, .difference { opacity: var(--fill); }
    .bar-row { display: contents; font-size: ${TYPE.body}cqw; }
    .bar-row strong { justify-self: end; font-size: ${TYPE.lead}cqw; line-height: 1.2; white-space: nowrap; }
    .bar-row small { margin-left: ${unit === '%' ? 0.05 : 0.24}em; font-size: ${TYPE.label}cqw; }
    .last { color: var(--atom-tone); }
    .extent { grid-column: 2; display: flex; justify-content: space-between; color: var(--c-muted); font-size: ${TYPE.small}cqw; }
    .difference { display: flex; height: 26%; align-items: center; gap: 1.3cqw; font-size: ${TYPE.label}cqw; }
    .part-delta { font-size: ${TYPE.title}cqw; }
  `, `<div class="bars">${entries.join('')}
        <div class="extent"><span>0</span><span>${ceiling || ''}</span></div>
      </div>
      <div class="difference">${escape(first.label)} → ${escape(last.label)}
        ${delta(first.value, last.value, deltaUnit, decimals, tone)}
      </div>`)

  beat(0, '.r0', { '--fill': 0 })
  beat(1, '.bar-row:not(.r0), .difference', { '--fill': 0 })
})
