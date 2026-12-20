import { gsapScene } from '@lincyaw/addon-motion/scene'
import { ATOM_CSS, atoms, stat } from '../atoms.ts'
import type { Tone } from '../atoms.ts'
import { brand, clock, escape, frame, TYPE } from '../frame.ts'

// A metric page: one large number that counts up, its label and a source note; the rest of the frame stays open for
// a caption or a figure of the author's own.
// Parameters: paper, value (number), from (number, default 0), decimals, prefix, suffix, unit, label, tone, source.
// States: s0 — the number enters and counts to its value.

export default gsapScene(({ root, gsap, at, durations, parameters }) => {
  const { T } = clock(at, durations)
  const p = (key: string) => String(parameters[key] ?? '')
  const value = Number(parameters.value)
  const from = Number(parameters.from ?? 0)
  const decimals = Number(parameters.decimals ?? 0)
  const prefix = p('prefix')
  const suffix = p('suffix')
  const tone = (p('tone') || 'ink') as Tone

  frame(root, `${ATOM_CSS}
    .metric { position: absolute; left: 8cqw; top: 26cqh; }
    .metric__s { position: absolute; left: 8cqw; top: 74cqh; right: 8cqw; font-size: ${TYPE.tiny}cqw; color: var(--pm-color-muted); white-space: nowrap; }
  `, `${p('paper') ? brand(p('paper')) : ''}
    <div class="metric">${stat({
      value: Number.isFinite(value) ? `${prefix}${value.toFixed(decimals)}${suffix}` : p('value'),
      unit: p('unit') || undefined,
      label: p('label') || undefined,
      tone,
      cls: 'metric__stat',
      size: 3.6,
    })}</div>
    ${p('source') ? `<div class="metric__s">${escape(p('source'))}</div>` : ''}`)

  const echo = root.querySelector<HTMLElement>('.atom-stat__n')
  const tl = gsap.timeline()
  const a = atoms(gsap, tl)
  a.enter('.metric__stat', T(0, 0.08), { from: 'below', duration: 0.55 })
  if (echo && Number.isFinite(value)) a.count(echo, T(0, 0.2), from, value, { decimals, prefix, suffix, duration: 1.1 })
  if (p('source')) a.enter('.metric__s', T(0, 0.6), { from: 'fade' })
  tl.set({}, {}, T(1))
  return tl
})
