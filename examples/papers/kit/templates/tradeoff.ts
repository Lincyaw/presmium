import { axes } from '../chart.ts'
import { escape, TYPE } from '../frame.ts'
import { box, chartCss, domain } from './plot.ts'
import { stage } from './stage.ts'

interface Tradeoff {
  points: { label: string, x: number, y: number }[]
  xLabel: string
  yLabel: string
  focus: number
}

// points → focus. An aligned key keeps names and exact values legible even for nearby points.
export default stage<Tradeoff>(({ points, xLabel, yLabel, focus }, { draw, a, T, tl }) => {
  const { axis: x, ticks: xs } = domain(points.map(p => p.x), 14, 81)
  const { axis: y, ticks: ys } = domain(points.map(p => p.y), 27, 6)
  const grid = axes({ x, y, xTicks: xs, yTicks: ys, xTitle: escape(xLabel), yTitle: escape(yLabel), grid: true })
  const chosen = points[focus]
  if (!chosen) throw new RangeError('tradeoff.focus must index a point')
  const cx = x(chosen.x), cy = y(chosen.y)
  const symbols = points.map(p => `<circle class="point" cx="${x(p.x)}" cy="${y(p.y)}" r="1.1" fill="var(--c-muted)"/>`)
  const rows = points.map((p, i) => `<div class="datum ${i === focus ? 'chosen' : ''}">
    <b>${escape(p.label)}</b><span>${p.x}</span><span>${p.y}</span>
  </div>`)
  draw(`${chartCss}
    .guide { color: var(--atom-tone); }
    .readings { position: absolute; left: 63%; right: 0; top: 0; bottom: 0;
      display: grid; align-content: center; font-size: ${TYPE.label}cqw; line-height: 1.2; }
    .datum { display: grid; grid-template-columns: 22% 39% 39%;
      align-items: center; padding: ${points.length > 6 ? 0.27 : 0.58}cqh 0.6cqw; text-align: right; }
    .datum b { text-align: left; }
    .keys { color: var(--c-muted); border-bottom: 0.12cqw solid var(--c-line); font-size: ${TYPE.small}cqw; font-weight: 600; }
    .chosen { color: var(--atom-tone); background: var(--atom-tone-soft); font-weight: 750; }
  `, `<svg class="plot" viewBox="${box}">${grid}
      <path class="guides guide" d="M${x.r0} ${cy} H${cx} V${y.r0}" stroke="currentColor"
        stroke-width="0.35" stroke-dasharray="1 0.8" fill="none"/>
      ${symbols.join('')}
      <g class="guide target">
        <circle cx="${cx}" cy="${cy}" r="1.3" fill="currentColor"/>
        <circle cx="${cx}" cy="${cy}" r="2.2" fill="none" stroke="currentColor" stroke-width="0.4"/>
      </g>
    </svg>
    <div class="readings"><div class="datum keys"><b></b><span>${escape(xLabel)}</span><span>${escape(yLabel)}</span></div>${rows.join('')}</div>`)
  a.enter('.point', T(0, 0.04), { from: 'fade', stagger: 0.12 })
  tl.from('.chosen', { color: 'var(--c-ink)', backgroundColor: 'transparent', fontWeight: 400, duration: 0.35 }, T(1, 0.02))
  a.enter('.target', T(1, 0.06), { from: 'fade' })
  a.enter('.guides', T(1, 0.2), { from: 'fade' })
})
