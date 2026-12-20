import { gsapScene } from '@lincyaw/addon-motion/scene'
import { ATOM_CSS, atoms, definitionChip } from '../atoms.ts'
import type { Tone } from '../atoms.ts'
import type { IconName } from '../icons.ts'
import { clock, escape, frame, TYPE } from '../frame.ts'

// A definition page: one term with its icon tile and one short phrase, centred in the frame.
// Parameters: icon (an icons.ts name), term, phrase, tone, source.
// States: s0 — the definition enters; its phrase follows the term.

export default gsapScene(({ root, gsap, at, durations, parameters }) => {
  const { T } = clock(at, durations)
  const p = (key: string) => String(parameters[key] ?? '')
  const tone = (p('tone') || 'accent') as Tone
  const source = p('source') ? `<div class="defp__s">${escape(p('source'))}</div>` : ''
  const chipHtml = definitionChip({
    icon: (p('icon') || undefined) as IconName | undefined,
    term: p('term'),
    phrase: p('phrase'),
    tone,
    cls: 'defp__chip',
    size: Math.min(4.2, 85 / (4.5 + Math.max(p('term').length * 0.65, p('phrase').length * 0.42))),
  })

  frame(root, `${ATOM_CSS}
    .defp { position: absolute; inset: 0; display: grid; place-items: center; padding-bottom: 18cqh; }
    .defp__s { position: absolute; left: 8cqw; top: 73cqh; right: 8cqw; font-size: ${TYPE.small}cqw; color: var(--pm-color-muted); white-space: nowrap; }
  `, `<div class="defp">${chipHtml}</div>${source}`)

  const tl = gsap.timeline()
  const a = atoms(gsap, tl)
  a.enter('.defp__chip', T(0, 0.08), { from: 'below', duration: 0.55 })
  if (p('phrase')) a.enter('.defp__chip .atom-def__t > span', T(0, 0.5), { from: 'fade' })
  if (p('source')) a.enter('.defp__s', T(0, 0.7), { from: 'fade' })
  tl.set({}, {}, T(1))
  return tl
})
