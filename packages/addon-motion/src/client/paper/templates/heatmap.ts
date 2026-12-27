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
export default stage<Heatmap>(({ columns, rows, focusRow, focusColumn, unit, decimals }, { draw, beat }) => {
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
    .matrix { --focus: 1; height: 100%; display: grid; grid-template-columns: 15cqw repeat(${columns.length}, 1fr);
      grid-template-rows: auto repeat(${rows.length}, 1fr); gap: 0.4cqw; align-items: stretch; }
    .matrix b, .cell { display: grid; place-items: center; text-align: center; font-size: ${TYPE.label}cqw; line-height: 1.2; }
    .matrix .row-label { justify-items: start; }
    .cell { font-size: ${columns.length > 4 || rows.length > 4 ? TYPE.body : TYPE.lead}cqw;
      font-weight: 650; white-space: nowrap; border-radius: 0.46cqw;
      background: color-mix(in srgb, var(--atom-tone) var(--weight), var(--c-surface)); }
    .focus { position: relative; }
    .focus::after { content: ''; position: absolute; inset: 0; border: 0.27cqw solid var(--atom-tone);
      border-radius: inherit; opacity: var(--focus); }
    .pick { color: color-mix(in srgb, var(--atom-tone) calc(100% * var(--focus)), var(--c-ink)); }
    .other { font-weight: calc(650 - 250 * var(--focus)); }
  `, `<div class="matrix"><div></div>${heads.join('')}${lines.join('')}</div>`)
  beat(0, '.cell', { autoAlpha: 0 })
  beat(1, '.matrix', { '--focus': 0 })
})
