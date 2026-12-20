import { escape, TYPE } from '../frame.ts'
import { delta } from '../parts.ts'
import { stage } from './stage.ts'

interface Funnel {
  keptLabel: string
  removedLabel: string
  stages: { label: string, count: number }[]
}

// pool → filter. The width of each solid section encodes count relative to the original pool.
export default stage<Funnel>(({ stages, keptLabel, removedLabel }, { draw, a, tl, T, D }) => {
  if (stages.some(({ count }, i) => i > 0 && count > stages[i - 1]!.count)) throw new RangeError('funnel counts must not increase')
  const total = stages[0]!.count
  const inset = (count: number) => total ? (1 - count / total) * 50 : 50
  const rows = stages.map(({ label, count }, i) => {
    const before = stages[Math.max(i - 1, 0)]!.count
    const outer = inset(before), inner = inset(count)
    return `<div class="level level-${i}">
      <span>${escape(label)}</span>
      <div class="slice">
        ${i ? `<div class="join" style="clip-path:polygon(${outer}% 0,${100 - outer}% 0,${100 - inner}% 100%,${inner}% 100%)"></div>` : ''}
        <div class="band" style="inset-inline:${inner}%"></div>
      </div>
      <b>${count.toLocaleString('en-US')}</b>
      ${i ? delta(before, count, '', 0, 'muted') : '<span>—</span>'}
    </div>`
  }).join('')
  draw(`
    .filter { display: grid; height: 100%; grid-template-rows: 5cqh repeat(${stages.length}, 1fr); }
    .level { display: grid; grid-template-columns: 20% 46% 17% 17%; align-items: center;
      font-size: ${TYPE.body}cqw; text-align: right; border-bottom: 0.08cqw solid var(--c-line); }
    .level > :first-child { text-align: left; font-size: ${TYPE.label}cqw; font-weight: 650; }
    .level .part-delta { justify-self: end; font-weight: 550; }
    .filter .labels { font-size: ${TYPE.label}cqw; color: var(--c-muted); }
    .slice { position: relative; align-self: stretch; }
    .slice .join { position: absolute; inset: -19% 0 81%; background: var(--atom-tone-soft); }
    .slice .band { position: absolute; inset-block: 19%; background: var(--atom-tone); }
    .filter .level:last-child b { color: var(--atom-tone); }
  `, `<div class="filter">
    <div class="level labels"><span></span><span></span><span>${escape(keptLabel)}</span><span>${escape(removedLabel)}</span></div>
    ${rows}
  </div>`)

  a.reveal('.level-0 .band', T(0, 0.02))
  a.enter('.level-0 b', T(0, 0.15))
  const slot = 0.8 / (stages.length - 1)
  stages.slice(1).forEach((_, i) => {
    const row = `.level-${i + 1}`
    const start = 0.02 + slot * i
    const duration = D(1) * slot
    tl.fromTo(`${row} .slice`, { clipPath: 'inset(-20% 0% 120% 0%)' },
      { clipPath: 'inset(-20% 0% 0% 0%)', duration: duration * 0.65, ease: 'power2.inOut' }, T(1, start))
    a.enter(`${row} b`, T(1, start + slot * 0.32), { duration: duration * 0.45 })
    a.enter(`${row} .part-delta`, T(1, start + slot * 0.55), { from: 'left', duration: duration * 0.45 })
  })
})
