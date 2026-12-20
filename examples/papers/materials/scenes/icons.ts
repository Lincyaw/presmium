import { gsapScene } from '@lincyaw/addon-motion/scene'
import { ATOM_CSS } from '../../kit/atoms.ts'
import { ICONS, icon } from '../../kit/icons.ts'
import { clicks } from '../../kit/templates/stage.ts'
import { escape, frame, TYPE } from '../../kit/frame.ts'

// Every line icon of kit/icons.ts as a named grid, nine to a row, so an author can pick one by name.
// The grid stays fixed while the three icons used in the pipeline come into focus.

const COLS = 9

export default gsapScene(({ root, gsap, at, durations, parameters }) => {
  const names = Object.keys(ICONS) as (keyof typeof ICONS)[]
  const chosen = new Set(parameters.selected as string[])
  const cells = names.map((name, i) =>
    `<div class="cell${chosen.has(name) ? ' chosen' : ''}" style="left:${5 + (i % COLS) * 10}cqw;top:${25 + Math.floor(i / COLS) * 14}cqh">${icon(name)}<span>${escape(name)}</span></div>`).join('')

  frame(root, `${ATOM_CSS}
    .heading { position: absolute; left: 6cqw; top: 6cqh; font: 780 ${TYPE.title}cqw/1.15 var(--pm-font-site); font-weight: 800; white-space: nowrap; }
    .guidance { position: absolute; top: 15.5cqh; left: 6cqw; font-size: 1.95cqw; }
    .cell { position: absolute; width: 9.6cqw; display: flex; flex-direction: column; align-items: center; gap: 0.35cqh; }
    .cell .ic { font-size: 4.2cqw; color: var(--pm-color-ink); }
    .cell.chosen { background: var(--c-accent-soft); border-radius: 1cqw; }
    .cell.chosen .ic, .cell.chosen span { color: var(--c-accent); }
    .cell span { font-size: 1.32cqw; color: var(--pm-color-muted); font-family: var(--pm-font-mono); }
  `, `
    <div class="heading">${escape(String(parameters.title))}</div><div class="guidance">${escape(String(parameters.guidance))}</div>${cells}`)

  const tl = gsap.timeline()
  clicks(tl, at, durations)(0, '.cell.chosen', { opacity: 0.3 })
  return tl
})
