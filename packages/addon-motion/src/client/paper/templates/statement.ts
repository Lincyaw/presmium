import { gsapScene } from '../../scene.ts'
import { ATOM_CSS, chip, type Tone } from '../atoms.ts'
import { clicks } from './stage.ts'
import { escape, frame, TYPE } from '../frame.ts'

// A statement page: one claim in large type and an optional kicker chip above it.
// Parameters: kicker, text.
// States: s0 — the kicker and claim enter.

export default gsapScene(({ root, gsap, at, durations, parameters }) => {
  const p = (key: string) => String(parameters[key] ?? '')
  const kicker = p('kicker') ? `<div class="stmt__k">${chip(p('kicker'), { tone: (p('tone') || 'accent') as Tone })}</div>` : ''

  frame(root, `${ATOM_CSS}
    .stmt { position: absolute; left: 8cqw; right: 8cqw; top: 26cqh; display: flex; flex-direction: column; gap: 2.2cqh; }
    .stmt__k { display: flex; }
    .stmt__t { font-size: ${p('text').length > 55 ? TYPE.title : TYPE.hero}cqw; text-wrap: balance; overflow-wrap: anywhere; font-family: var(--pm-font-site); font-weight: 780; line-height: 1.12; letter-spacing: -0.03em; }
  `, `<div class="stmt">${kicker}<div class="stmt__t">${escape(p('text'))}</div></div>`)

  const tl = gsap.timeline()
  clicks(tl, at, durations)(0, '.stmt', { opacity: 0.35, yPercent: 8 })
  return tl
})
