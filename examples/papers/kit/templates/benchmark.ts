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
export default stage<Benchmark>(({ rows, max, decimals, unit, deltaUnit }, { draw, tone, T, D, tl, a }) => {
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

  rows.forEach((_, i) => {
    const step = i ? 1 : 0
    const start = i ? 0.03 + 0.13 * (i - 1) : 0.05
    tl.from(`.r${i} .part-meter i`, { scaleX: 0, duration: D(step) * 0.3, ease: 'power2.inOut' }, T(step, start))
    a.enter(`.r${i} strong`, T(step, start + 0.25), { from: 'fade' })
  })
  a.enter('.difference', T(1, 0.64))
})
