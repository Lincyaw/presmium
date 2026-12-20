import { gsapScene } from '@lincyaw/addon-motion/scene'
import { ATOM_CSS } from '../../kit/atoms.ts'
import { ICONS, icon } from '../../kit/icons.ts'
import { clicks } from '../../kit/templates/stage.ts'
import { escape, frame, TYPE } from '../../kit/frame.ts'

// Every line icon of kit/icons.ts as a named grid, nine to a row, so an author can pick one by name.
// One state: the icon grid moves as one unit.

const COLS = 9

export default gsapScene(({ root, gsap, at, durations }) => {
  const names = Object.keys(ICONS) as (keyof typeof ICONS)[]
  const cells = names.map((name, i) =>
    `<div class="cell" style="left:${5 + (i % COLS) * 10}cqw;top:${17 + Math.floor(i / COLS) * 14}cqh">${icon(name)}<span>${escape(name)}</span></div>`).join('')

  frame(root, `${ATOM_CSS}
    .heading { position: absolute; left: 5cqw; top: 7cqh; font: 780 ${TYPE.title}cqw/1.15 var(--pm-font-site); font-weight: 800; white-space: nowrap; }
    .cell { position: absolute; width: 9.6cqw; display: flex; flex-direction: column; align-items: center; gap: 0.35cqh; }
    .cell .ic { font-size: 4.2cqw; color: var(--pm-color-ink); }
    .cell span { font-size: 1.32cqw; color: var(--pm-color-muted); font-family: var(--pm-font-mono); }
  `, `
    <div class="heading">Line icons</div>${cells}`)

  const tl = gsap.timeline()
  clicks(tl, at, durations)(0, '.cell', { opacity: 0.3, yPercent: 5 })
  return tl
})
