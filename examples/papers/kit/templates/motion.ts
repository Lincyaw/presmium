import { chip, stat } from '../atoms.ts'
import { link, mark, meter } from '../parts.ts'
import { stage } from './stage.ts'

interface Moves { first: string, second: string, label: string, value: number }

// The same moves used by the other templates, with persistent names to identify each operation.
export default stage<Moves>(({ first, second, label, value }, { draw, tone, a, T, D, root }) => {
  const cell = (name: string, html: string) => `<div class="move"><div>${html}</div><span class="mono">${name}</span></div>`
  draw(`
    .moves { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2cqh; height: 100%; }
    .move { display: grid; justify-items: center; align-content: center; gap: 1.5cqh; }
    .move > div { display: grid; align-items: center; justify-items: center; height: 10cqh; font-size: 2.7cqw; font-weight: 700; }
    .move > div > * { grid-area: 1 / 1; }
    .move .mono { color: var(--c-muted); font-size: 1.55cqw; }
    .move .part-link, .move .part-meter { width: 15cqw; }
  `, `<div class="moves">
    ${cell('enter / exit', chip(first, { tone, size: 2, cls: 'visit' }))}
    ${cell('replace', chip(first, { tone: 'muted', size: 2, cls: 'old' }) + chip(second, { tone, size: 2, cls: 'new' }))}
    ${cell('emphasize', mark(label, tone))}
    ${cell('draw', link(tone))}
    ${cell('reveal', meter(1, 1, tone))}
    ${cell('count', stat({ value, size: 1.8, tone }))}
  </div>`)
  a.enter('.visit, .old, .part-mark', T(0, 0.03))
  a.exit('.visit', T(1, 0.01))
  a.replace('.old', '.new', T(1, 0.04))
  a.emphasize('.part-mark', T(1, 0.19))
  a.draw('.part-link path', T(1, 0.27))
  a.reveal('.part-meter i', T(1, 0.38))
  a.count(root.querySelector<HTMLElement>('.atom-stat__n')!, T(1, 0.46), 0, value, { duration: D(1) * 0.28 })
})
