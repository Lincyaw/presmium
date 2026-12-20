import { escape } from '../frame.ts'
import { mark } from '../parts.ts'
import { icon } from '../icons.ts'
import { stage } from './stage.ts'

// passage → focus. The annotation points at an explicit span, even when the same words recur.
interface Passage { prefix: string, focus: string, suffix: string, note?: string }

export default stage<Passage>((p, { draw, tone, a, T, tl }) => {
  draw(`
    .passage { font-family: var(--pm-font-serif); font-size: ${p.prefix.length + p.focus.length + p.suffix.length > 72 ? 2.8 : 3.8}cqw; padding-top: 3cqh; font-weight: 600; line-height: 1.32; text-wrap: balance; }
    .passage .ic { font-size: 4cqw; margin-right: 1cqw; color: var(--atom-tone); }
    .annotation { display: flex; align-items: center; gap: 1cqw; position: absolute; bottom: 1cqh;
      padding-left: 1.3cqw; border-left: 0.32cqw solid currentColor; font-size: 2.25cqw; color: var(--atom-tone); font-weight: 700; }
  `, `<div class="passage">${icon('quote')}<span>${escape(p.prefix)}</span>${mark(p.focus, tone)}<span>${escape(p.suffix)}</span></div>
    ${p.note ? `<div class="annotation">${escape(p.note)}</div>` : ''}`)
  a.enter('.passage', T(0, 0.03))
  tl.from('.part-mark', { color: 'var(--c-ink)', duration: 0.35 }, T(1, 0.03))
  a.reveal('.part-mark i', T(1, 0.03))
  if (p.note) a.enter('.annotation', T(1, 0.28), { from: 'left' })
})
