import { gsapScene } from '@lincyaw/addon-motion/scene'
import { ATOM_CSS, chip, type Tone } from '../atoms.ts'
import { clicks } from './stage.ts'
import { escape, frame, TYPE } from '../frame.ts'

// A statement page: one claim in large type, an optional kicker chip above it and a source note below.
// Parameters: kicker, text, source.
// States: s0 — the kicker, the claim and the source enter.

export default gsapScene(({ root, gsap, at, durations, parameters }) => {
  const p = (key: string) => String(parameters[key] ?? '')
  const kicker = p('kicker') ? `<div class="stmt__k">${chip(p('kicker'), { tone: (p('tone') || 'accent') as Tone })}</div>` : ''
  const source = p('source') ? `<div class="stmt__s">${escape(p('source'))}</div>` : ''

  frame(root, `${ATOM_CSS}
    .stmt { position: absolute; left: 8cqw; right: 8cqw; top: 26cqh; display: flex; flex-direction: column; gap: 2.2cqh; }
    .stmt__k { display: flex; }
    .stmt__t { font-size: ${p('text').length > 55 ? TYPE.title : TYPE.hero}cqw; text-wrap: balance; font-family: var(--pm-font-site); font-weight: 780; line-height: 1.12; letter-spacing: -0.03em; }
    .stmt__s { position: absolute; left: 8cqw; top: 73cqh; right: 8cqw; font-size: ${TYPE.small}cqw; color: var(--pm-color-muted); white-space: nowrap; }
  `, `<div class="stmt">${kicker}<div class="stmt__t">${escape(p('text'))}</div></div>${source}`)

  const tl = gsap.timeline()
  clicks(tl, at, durations)(0, '.stmt', { opacity: 0.35, yPercent: 8 })
  return tl
})
