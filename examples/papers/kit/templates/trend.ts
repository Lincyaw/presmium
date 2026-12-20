import { axes, path, scale } from '../chart.ts'
import { escape, TYPE, vx } from '../frame.ts'
import { box, chartCss, domain } from './plot.ts'
import { stage } from './stage.ts'

interface Trend {
  points: { label: string, base: number, test: number }[]
  baseline: string
  comparison: string
  decimals: number
  unit: string
}

// baseline → comparison. Categories are equally spaced. Both series use the same fixed domain.
export default stage<Trend>(({ points, baseline, comparison, unit, decimals }, { draw, beat }) => {
  const x = scale(0, points.length - 1, 14, 95)
  const { axis: y, ticks } = domain(points.flatMap(p => [p.base, p.test]), 31, 2)
  const grid = axes({ x, y, grid: true, yTicks: ticks, xTicks: points.map((p, v) => ({ v, label: escape(p.label) })) })
  const last = points[points.length - 1]!
  // Keep direct labels apart even when two endpoints meet or cross.
  const mid = Math.min(24, Math.max(12, (y(last.base) + y(last.test)) / 2))
  function series(key: 'base' | 'test', label: string) {
    const base = key === 'base'
    const upper = (last.base > last.test) === base
    const end = y(last[key])
    const ly = upper ? Math.max(5, Math.min(end, mid - 6)) : Math.min(31, Math.max(end, mid + 6))
    const line = path(points.map((p, i) => [x(i), y(p[key])]))
    const marks = points.map((p, i) => base
      ? `<rect x="${x(i) - 1}" y="${y(p[key]) - 1}" width="2" height="2"/>`
      : `<circle cx="${x(i)}" cy="${y(p[key])}" r="1.1"/>`).join('')
    return `<svg class="plot ${key}" viewBox="${box}">
      <path d="${line}" fill="none" stroke="currentColor" stroke-width="0.7" stroke-linejoin="round" ${base ? 'stroke-dasharray="2 1"' : ''}/>
      <g fill="currentColor" stroke="var(--c-surface)" stroke-width="0.4">${marks}</g>
      <path d="M97 ${end} L103 ${ly} H106" stroke="currentColor" stroke-width="0.3" fill="none"/>
      <text x="108" y="${ly - 1.4}" font-size="${vx(TYPE.label)}" font-weight="600">${escape(label)}</text>
      <text x="108" y="${ly + 3.6}" font-size="${vx(TYPE.lead)}" font-weight="750">${last[key].toFixed(decimals)}${escape(unit)}</text>
    </svg>`
  }
  draw(`${chartCss}
    .base, .test { clip-path: inset(0% 0% 0% 0%); }
    .base { color: var(--c-muted); }
    .test { color: var(--atom-tone); }
  `, `<svg class="plot" viewBox="${box}">${grid}</svg>${series('base', baseline)}${series('test', comparison)}`)
  beat(0, '.base', { clipPath: 'inset(0% 100% 0% 0%)' })
  beat(1, '.test', { clipPath: 'inset(0% 100% 0% 0%)' })
})
