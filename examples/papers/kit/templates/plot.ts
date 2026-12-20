// Shared local coordinates for a stage body 88cqw × 41cqh. The chart owns the left
// three quarters. Keep a separate lane for direct labels at the right.
import { scale } from '../chart.ts'

export const box = '0 0 140 36.7'
export const chartCss = `
  .plot { position: absolute; inset: 0; width: 100%; height: 100%; }
  .plot text { fill: currentColor; }
  .axes { color: var(--c-muted); }
  .axes .xtitle, .axes .ytitle { font-weight: 600; }
`

/** A small set of rounded grid lines, including the full data range even for a constant series. */
export function domain(values: number[], start: number, end: number) {
  let lo = Math.min(...values), hi = Math.max(...values)
  if (lo === hi) {
    const pad = Math.abs(hi) * 0.1 || 1
    lo -= pad
    hi += pad
  }
  const guess = (hi - lo) / 4
  const base = 10 ** Math.floor(Math.log10(guess))
  const gap = [1, 2, 2.5, 5, 10].find(k => k * base >= guess)! * base
  const first = Math.floor(lo / gap)
  const last = Math.ceil(hi / gap)
  const ticks = Array.from({ length: last - first + 1 }, (_, i) => {
    const v = Number(((i + first) * gap).toPrecision(12))
    const label = String(v).length > 7 ? v.toExponential(2) : String(v)
    return { v, label }
  })
  return { axis: scale(first * gap, last * gap, start, end), ticks }
}
