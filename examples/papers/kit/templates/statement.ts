import { gsapScene } from '@lincyaw/addon-motion/scene'
import { ATOM_CSS, atoms, chip } from '../atoms.ts'
import { brand, clock, escape, frame, TYPE } from '../frame.ts'

// A statement page: one claim in large type, an optional kicker chip above it and a source note below.
// Parameters: paper (the docked brand's paper label), kicker, text, source.
// States: s0 — the kicker, the claim and the source enter.

export default gsapScene(({ root, gsap, at, durations, parameters }) => {
  const { T } = clock(at, durations)
  const p = (key: string) => String(parameters[key] ?? '')
  const kicker = p('kicker') ? `<div class="stmt__k">${chip(p('kicker'), { tone: 'accent' })}</div>` : ''
  const source = p('source') ? `<div class="stmt__s">${escape(p('source'))}</div>` : ''

  frame(root, `${ATOM_CSS}
    .stmt { position: absolute; left: 8cqw; right: 8cqw; top: 26cqh; display: flex; flex-direction: column; gap: 2.2cqh; }
    .stmt__k { display: flex; }
    .stmt__t { font-size: ${TYPE.title}cqw; font-weight: 800; line-height: 1.22; letter-spacing: -0.01em; }
    .stmt__s { position: absolute; left: 8cqw; top: 74cqh; right: 8cqw; font-size: ${TYPE.tiny}cqw; color: var(--pm-color-muted); white-space: nowrap; }
  `, `${p('paper') ? brand(p('paper')) : ''}<div class="stmt">${kicker}<div class="stmt__t">${escape(p('text'))}</div></div>${source}`)

  const tl = gsap.timeline()
  const a = atoms(gsap, tl)
  if (p('kicker')) a.enter('.stmt__k', T(0, 0.06), { from: 'fade' })
  a.enter('.stmt__t', T(0, 0.14), { from: 'below', duration: 0.55 })
  if (p('source')) a.enter('.stmt__s', T(0, 0.55), { from: 'fade' })
  tl.set({}, {}, T(1))
  return tl
})
