import { gsapScene } from '@lincyaw/addon-motion/scene'
import { ATOM_CSS, atoms } from '../atoms.ts'
import { icon } from '../icons.ts'
import { brand, clock, escape, frame, TYPE } from '../frame.ts'

// A quote page: a sentence quoted from the paper, its mark and the source line.
// Parameters: paper, text, source, tone.
// States: s0 — the quote mark, the text and the source enter.

export default gsapScene(({ root, gsap, at, durations, parameters }) => {
  const { T } = clock(at, durations)
  const p = (key: string) => String(parameters[key] ?? '')
  const tone = p('tone') || 'accent'

  frame(root, `${ATOM_CSS}
    .quote { position: absolute; left: 8cqw; right: 8cqw; top: 24cqh; display: flex; flex-direction: column; gap: 2cqh; }
    .quote__m { font-size: 6cqw; color: var(--pm-color-${tone === 'accent' ? 'accent' : 'muted'}); line-height: 1; }
    .quote__t { font-size: ${TYPE.lead}cqw; font-weight: 650; line-height: 1.45; }
    .quote__s { font-size: ${TYPE.small}cqw; color: var(--pm-color-muted); white-space: nowrap; }
  `, `${p('paper') ? brand(p('paper')) : ''}
    <div class="quote">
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
