import { escape, TYPE } from '../frame.ts'
import { stage } from './stage.ts'

interface Heatmap {
  columns: string[]
  rows: { label: string, values: number[] }[]
  focusRow: number
  focusColumn: number
  unit: string
  decimals: number
}

// matrix → focus. Encode on one range across rows. Every cell retains its value.
export default stage<Heatmap>(({ columns, rows, focusRow, focusColumn, unit, decimals }, { draw, T, a, tl }) => {
  if (rows.some(r => r.values.length !== columns.length)) throw new RangeError('heatmap needs a value per column in each row')
  if (!rows[focusRow] || columns[focusColumn] === undefined) throw new RangeError('heatmap.focusRow and focusColumn must index a cell')
  const values = rows.flatMap(r => r.values)
  const low = Math.min(...values)
  const high = Math.max(...values)
  const heads = columns.map((s, i) => `<b class="${i === focusColumn ? 'pick' : ''}">${escape(s)}</b>`)
  const lines = rows.map((row, i) => {
    const cells = row.values.map((v, j) => {
      const level = high === low ? 0 : (v - low) / (high - low)
      const selected = i === focusRow && j === focusColumn
      const group = selected ? 'focus' : i === focusRow || j === focusColumn ? 'peer' : 'other'
      const label = v.toFixed(decimals) + escape(unit)
      return `<div class="cell ${group}" style="--weight:${6 + level * 40}%">${label}</div>`
    })
    return `<b class="row-label ${i === focusRow ? 'pick' : ''}">${escape(row.label)}</b>${cells.join('')}`
  })
  draw(`
    .matrix { height: 100%; display: grid; grid-template-columns: 15cqw repeat(${columns.length}, 1fr);
      grid-template-rows: auto repeat(${rows.length}, 1fr); gap: 0.4cqw; align-items: stretch; }
    .matrix b, .cell { display: grid; place-items: center; text-align: center; font-size: ${TYPE.label}cqw; line-height: 1.2; }
    .matrix .row-label { justify-items: start; }
    .cell { font-size: ${columns.length > 4 || rows.length > 4 ? TYPE.body : TYPE.lead}cqw;
      font-weight: 650; white-space: nowrap; border-radius: 0.46cqw;
      background: color-mix(in srgb, var(--atom-tone) var(--weight), var(--c-surface)); }
    .focus { position: relative; }
    .focus::after { content: ''; position: absolute; inset: 0; border: 0.27cqw solid var(--atom-tone);
      border-radius: inherit; opacity: var(--outline); }
    .pick { color: var(--atom-tone); }
  `, `<div class="matrix"><div></div>${heads.join('')}${lines.join('')}</div>`)
  a.enter('.cell', T(0, 0.04), { from: 'fade', stagger: 0.04 })
  tl.from('.pick', { color: 'var(--c-ink)', duration: 0.35 }, T(1, 0.02))
  tl.to('.other', { fontWeight: 400, duration: 0.38 }, T(1, 0.1))
  tl.fromTo('.focus', { '--outline': 0 }, { '--outline': 1, duration: 0.3 }, T(1, 0.18))
})
