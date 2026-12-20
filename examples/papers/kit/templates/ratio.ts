import { stat } from '../atoms.ts'
import { escape } from '../frame.ts'
import { stage } from './stage.ts'

interface Ratio { percent: number, label: string, remainder: string }

// grid → share. Each cell is one percentage point. The two readouts use the same integer as the fill.
export default stage<Ratio>(({ percent, label, remainder }, { draw, tone, a, T, D }) => {
  const cells = Array.from({ length: 100 }, (_, i) =>
    `<i>${i < percent ? '<b></b>' : ''}</i>`).join('')
  draw(`
    .ratio { display: grid; height: 100%; grid-template-columns: 43% 1fr; gap: 5cqw; align-items: center; }
    .waffle { width: 39cqh; aspect-ratio: 1; justify-self: center; display: grid;
      grid-template-columns: repeat(10, 1fr); grid-template-rows: repeat(10, 1fr); gap: 0.28cqw; }
    .waffle i, .key::before { border-radius: 0.36cqw; background: var(--c-line); }
    .waffle b { display: block; height: 100%; background: var(--atom-tone); border-radius: inherit; }
    .key { display: flex; align-items: center; gap: 0.9cqw; font-size: 2.45cqw; font-weight: 650; }
    .key::before { content: ''; width: 1.55cqw; height: 1.55cqw; }
    .main::before { background: var(--atom-tone); }
    .reading { display: grid; margin-block: 0.5cqh 1.7cqh; }
    .reading > * { grid-area: 1 / 1; }
    .rest { color: var(--c-muted); font-size: 2.05cqw; padding-top: 1.7cqh; border-top: 0.1cqw solid var(--c-line); }
  `, `<div class="ratio">
    <div class="waffle" aria-hidden="true">${cells}</div>
    <div>
      <div class="key main">${escape(label)}</div>
      <div class="reading">
        ${stat({ value: '?', unit: '%', size: 4.2, tone: 'muted', cls: 'unknown' })}
        ${stat({ value: percent, unit: '%', size: 4.2, tone, cls: 'answer' })}
      </div>
      <div class="key rest">${escape(remainder)}<b>${100 - percent}%</b></div>
    </div>
  </div>`)
  a.enter('.waffle i', T(0, 0.02), { from: 'fade', duration: D(0) * 0.1, stagger: D(0) * 0.004 })
  a.enter('.key, .unknown', T(0, 0.08), { from: 'fade' })
  if (percent) a.enter('.waffle b', T(1, 0.03), {
    from: 'fade', duration: D(1) * 0.06, stagger: D(1) * 0.46 / percent,
  })
  a.replace('.unknown', '.answer', T(1, percent ? 0.45 : 0.04))
  a.enter('.rest b', T(1, percent ? 0.61 : 0.22), { from: 'fade' })
})
