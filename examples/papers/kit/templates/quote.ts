import { gsapScene } from '@lincyaw/addon-motion/scene'
import { ATOM_CSS, atoms, type Tone } from '../atoms.ts'
import { icon } from '../icons.ts'
import { clock, escape, frame, TYPE } from '../frame.ts'

// A quote page: a sentence quoted from the paper, its mark and the source line.
// Parameters: text, source, tone.
// States: s0 — the quote mark, the text and the source enter.

export default gsapScene(({ root, gsap, at, durations, parameters }) => {
  const { T } = clock(at, durations)
  const p = (key: string) => String(parameters[key] ?? '')
  const tone = (p('tone') || 'accent') as Tone

  frame(root, `${ATOM_CSS}
    .quote { position: absolute; left: 8cqw; right: 8cqw; top: 12cqh; bottom: 24cqh; justify-content: center; display: flex; flex-direction: column; gap: 2cqh; }
    .quote__m { font-size: 7cqw; color: var(--atom-tone); display: flex; align-items: center; gap: 2cqw; line-height: 1; }
    .quote__m::after { content: ''; height: 0.18cqw; width: 10cqw; background: currentColor; }
    .quote__t { font-size: ${p('text').length > 75 ? TYPE.lead : 4.1}cqw; text-wrap: balance; font-family: var(--pm-font-serif); font-weight: 600; line-height: 1.35; }
    .quote__s { font-size: ${TYPE.label}cqw; color: var(--pm-color-muted); white-space: nowrap; }
  `, `
    <div class="quote atom-tone-${tone}">
      <div class="quote__m">${icon('quote')}</div>
      <div class="quote__t">${escape(p('text'))}</div>
      ${p('source') ? `<div class="quote__s">${escape(p('source'))}</div>` : ''}
    </div>`)

  const tl = gsap.timeline()
  const a = atoms(gsap, tl)
  a.enter('.quote__m', T(0, 0.06), { from: 'scale', duration: 0.4 })
  a.enter('.quote__t', T(0, 0.16), { from: 'below', duration: 0.5 })
  if (p('source')) a.enter('.quote__s', T(0, 0.55), { from: 'fade' })
  tl.set({}, {}, T(1))
  return tl
})
