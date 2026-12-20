import { escape } from '../frame.ts'
import { stage } from './stage.ts'

interface Composition { totalLabel: string, groups: { label: string, count: number }[] }

// Angles start at twelve o'clock. Separate paths allow the same order for the sweep and the legend.
function arc(start: number, end: number) {
  function point(fraction: number) {
    const angle = fraction * Math.PI * 2
    return `${50 + 42 * Math.sin(angle)} ${50 - 42 * Math.cos(angle)}`
  }
  return `M${point(start)} A42 42 0 ${end - start > 0.5 ? 1 : 0} 1 ${point(end)}`
}

// total → groups. Counts are positive. Never round a small group away or its complement to 100%.
export default stage<Composition>(({ totalLabel, groups }, { draw, a, T, D }) => {
  const total = groups.reduce((sum, group) => sum + group.count, 0)
  let cumulative = 0
  const segments = groups.map(({ label, count }, i) => {
    const color = i ? `var(--pm-color-category-${i + 1})` : 'var(--atom-tone)'
    const start = cumulative / total
    cumulative += count
    const pct = 100 * count / total
    const share = pct < 0.1 ? '&lt;0.1%' : pct > 99.9 ? '&gt;99.9%' : `${Number(pct.toFixed(1))}%`
    return {
      path: `<path class="arc-${i}" stroke="${color}" d="${arc(start, cumulative / total)}"/>`,
      row: `<div class="group">
        <i style="background:${color}"></i><span>${escape(label)}</span>
        <b class="value-${i}">${count}</b><span class="value-${i} muted">${share}</span>
      </div>`,
    }
  })
  draw(`
    .composition { height: 100%; display: grid; grid-template-columns: 40% 1fr; gap: 3cqw; align-items: center; }
    .ring { position: relative; width: 40cqh; aspect-ratio: 1; justify-self: center; display: grid; place-items: center; }
    .ring svg { position: absolute; inset: 0; width: 100%; height: 100%; }
    .total { text-align: center; color: var(--c-muted); font-size: 1.7cqw; }
    .total b { display: block; color: var(--c-ink); line-height: 1.2; font-size: ${Math.min(4.7, 22 / String(total).length)}cqw; }
    .legend { display: grid; gap: 1.9cqh; }
    .group { display: grid; grid-template-columns: 1.5cqw 1fr 9cqw 9cqw; gap: 1.1cqw; align-items: center; font-size: 2.1cqw; }
    .group i { width: 1.5cqw; height: 1.5cqw; border-radius: 50%; }
    .group b, .group .muted { text-align: right; }
    .group .muted { font-size: 1.85cqw; }
  `, `<div class="composition">
    <div class="ring">
      <svg aria-hidden="true" viewBox="0 0 100 100" fill="none" stroke-width="14">
        <circle cx="50" cy="50" r="42" stroke="var(--c-line)"/>
        ${segments.map(s => s.path).join('')}
      </svg>
      <div class="total"><b>${total}</b>${escape(totalLabel)}</div>
    </div>
    <div class="legend">${segments.map(s => s.row).join('')}</div>
  </div>`)
  a.enter('.ring', T(0, 0.02), { from: 'scale' })
  a.enter('.group', T(0, 0.17), { from: 'left' })
  const slot = 0.78 / groups.length
  groups.forEach((_, i) => {
    const start = 0.02 + slot * i
    a.draw(`.arc-${i}`, T(1, start), { duration: D(1) * slot })
    a.enter(`.value-${i}`, T(1, start + slot * 0.2), { from: 'fade', duration: D(1) * slot * 0.7, stagger: 0 })
  })
})
