import { escape } from '../frame.ts'
import { stage } from './stage.ts'

interface Composition { totalLabel: string, groups: { label: string, count: number }[] }

// Angles start at twelve o'clock. The segments follow the legend order.
function arc(start: number, end: number) {
  function point(fraction: number) {
    const angle = fraction * Math.PI * 2
    return `${50 + 42 * Math.sin(angle)} ${50 - 42 * Math.cos(angle)}`
  }
  return `M${point(start)} A42 42 0 ${end - start > 0.5 ? 1 : 0} 1 ${point(end)}`
}

// total → groups. Counts are positive. Never round a small group away or its complement to 100%.
export default stage<Composition>(({ totalLabel, groups }, { draw, beat }) => {
  const total = groups.reduce((sum, group) => sum + Number(group.count), 0)
  let cumulative = 0
  const segments = groups.map(({ label, count }, i) => {
    const color = i ? `var(--pm-color-category-${i + 1})` : 'var(--atom-tone)'
    const start = cumulative / total
    cumulative += Number(count)
    const pct = 100 * count / total
    const share = pct < 0.1 ? '&lt;0.1%' : pct > 99.9 ? '&gt;99.9%' : `${Number(pct.toFixed(1))}%`
    return {
      path: `<path pathLength="1" stroke="${color}" d="${arc(start, cumulative / total)}"/>`,
      row: `<div class="group">
        <i style="background:${color}"></i><span>${escape(label)}</span>
        <b>${Number(count)}</b><span class="muted">${share}</span>
      </div>`,
    }
  })
  // Carry a short headline count into the center of the ring without replacing it.
  const size = Math.min(4.7, 22 / String(total).length)
  draw(`
    .stage { --arrival: 1; --offset: calc(1 - var(--arrival)); }
    .stage-title, .legend, .ring svg, .total span { opacity: var(--arrival); }
    .composition { --share: 1; height: 100%; display: grid; grid-template-columns: 40% 1fr; gap: 3cqw; align-items: center; }
    .ring { position: relative; width: 40cqh; aspect-ratio: 1; justify-self: center; display: grid; place-items: center; }
    .ring svg { position: absolute; inset: 0; width: 100%; height: 100%; }
    .ring path { stroke-dasharray: var(--share) 1; }
    .total { text-align: center; color: var(--c-muted); font-size: 1.7cqw; }
    .total b { display: block; line-height: 1.2; font-family: var(--pm-font-site); font-weight: 800;
      color: color-mix(in srgb, var(--atom-tone) calc(var(--offset) * 100%), var(--c-ink));
      font-size: ${size}cqw; letter-spacing: -0.035em;
      transform: translate(calc(-9.3cqw * var(--offset)), calc(-8.3cqh * var(--offset)))
        scale(calc(1 + ${Math.min(11.7 / size - 1, 43 / (size * String(total).length) - 1)} * var(--offset))); }
    .legend { display: grid; gap: 1.9cqh; }
    .group { display: grid; grid-template-columns: 1.5cqw 1fr 9cqw 9cqw; gap: 1.1cqw; align-items: center; font-size: 2.1cqw; }
    .group i { width: 1.5cqw; height: 1.5cqw; border-radius: 50%; }
    .group b, .group .muted { opacity: var(--share); text-align: right; }
    .group .muted { font-size: 1.85cqw; }
  `, `<div class="composition">
    <div class="ring">
      <svg aria-hidden="true" viewBox="0 0 100 100" fill="none" stroke-width="14">
        <circle cx="50" cy="50" r="42" stroke="var(--c-line)"/>
        ${segments.map(s => s.path).join('')}
      </svg>
      <div class="total"><b>${total}</b><span>${escape(totalLabel)}</span></div>
    </div>
    <div class="legend">${segments.map(s => s.row).join('')}</div>
  </div>`)
  beat(0, '.stage', { '--arrival': 0 })
  beat(1, '.composition', { '--share': 0 })
})
