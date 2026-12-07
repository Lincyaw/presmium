import { gsapScene } from '@lincyaw/addon-motion/scene'
import { card, frame, group, ROLE, text, tools, TYPE } from './kit.ts'

// Nested sets: Sound ⊇ Truth ⊇ Complete. The sound estimate grows out of the truth outline and the complete one
// shrinks inside it, so both are read against the same fixed truth. Areas are not measured counts.
const TRUTH = { cx: 54, cy: 46, rx: 28, ry: 22 }
const SOUND = { cx: 46, cy: 40, rx: 42, ry: 32 }
const COMPLETE = { cx: 62, cy: 52, rx: 13, ry: 11 }
const ell = (cls: string, g: typeof TRUTH, fill: string, stroke: string, sw = .6) => `<ellipse class="${cls}" cx="${g.cx}" cy="${g.cy}" rx="${g.rx}" ry="${g.ry}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`
const ROWS = [
  { cls: 'bs-row-truth', head: 'Truth', sub: 'all possible true behaviors', tone: 'df-heavy' },
  { cls: 'bs-row-sound', head: 'Sound ⊇ Truth', sub: 'over-approximate', tone: 'df-heavy' },
  { cls: 'bs-row-complete', head: 'Complete ⊆ Truth', sub: 'under-approximate', tone: 'df-heavy' },
]

export default gsapScene(ctx => {
  frame(ctx.root,
    ell('bs-sound', TRUTH, 'var(--pm-color-warn-soft)', ROLE.abstract, .8) +
    ell('bs-truth', TRUTH, 'var(--pm-color-category-1-soft)', ROLE.concrete) +
    ell('bs-complete', TRUTH, 'var(--pm-color-category-1-soft)', ROLE.abstract, .8) +
    group('bs-sound-label', text(46, 15, 'Sound', 'df-heavy', TYPE.body, 'middle')) +
    group('bs-truth-label', text(54, 31, 'Truth', 'df-heavy', TYPE.body, 'middle')) +
    group('bs-complete-label', text(62, 53.2, 'Complete', 'df-heavy', TYPE.small, 'middle')) +
    group('bs-fp', text(15, 44, 'False', 'df-warn df-heavy', TYPE.small, 'middle') + text(15, 49, 'positives', 'df-warn df-heavy', TYPE.small, 'middle')) +
    group('bs-fn', text(38, 52, 'False', 'df-danger df-heavy', TYPE.small, 'middle') + text(38, 57, 'negatives', 'df-danger df-heavy', TYPE.small, 'middle')) +
    ROWS.map((r, i) => group(r.cls, text(97, 10 + i * 15, r.head, r.tone, TYPE.lead) + text(97, 16 + i * 15, r.sub, 'df-muted', TYPE.small))).join('') +
    group('bs-row-sound-fp', text(127, 16 + 15, '· false positives', 'df-warn', TYPE.small)) +
    group('bs-row-complete-fn', text(128, 16 + 30, '· false negatives', 'df-danger', TYPE.small)) +
    group('bs-useful', card(96, 55, 60, 17, '', 'var(--pm-color-accent-soft)', ROLE.accent, .5) + text(126, 62, 'Mostly give up completeness', 'df-accent df-heavy', TYPE.body, 'middle') + text(126, 68.5, 'sound, not fully precise', '', TYPE.body, 'middle')))
  const { tl, q, T, D, hideAtStart, show } = tools(ctx)
  hideAtStart('.bs-truth,.bs-truth-label,.bs-row-truth,.bs-sound,.bs-complete,.bs-sound-label,.bs-complete-label,.bs-fp,.bs-fn,.bs-row-sound,.bs-row-complete,.bs-row-sound-fp,.bs-row-complete-fn,.bs-useful')
  tl.set(q('.bs-sound'), { opacity: 1 }, T(1, .06))
  tl.set(q('.bs-complete'), { opacity: 1 }, T(2, .06))
  // truth
  show('.bs-truth,.bs-truth-label,.bs-row-truth', 0, .06)
  // sound: the estimate grows out of the truth outline; the extra ring is what it reports falsely
  tl.to(q('.bs-sound'), { attr: SOUND, duration: D(1, .26), ease: 'power2.inOut' }, T(1, .06))
  show('.bs-sound-label,.bs-row-sound', 1, .36)
  show('.bs-fp,.bs-row-sound-fp', 1, .56)
  // complete: the estimate shrinks inside the truth; the truth it leaves out turns into missed behaviors
  tl.fromTo(q('.bs-complete'), { attr: TRUTH }, { attr: COMPLETE, duration: D(2, .26), ease: 'power2.inOut', immediateRender: false }, T(2, .06))
  show('.bs-complete-label,.bs-row-complete', 2, .36)
  tl.to(q('.bs-truth'), { fill: ctx.color('danger-soft'), duration: D(2, .14) }, T(2, .5))
  show('.bs-fn,.bs-row-complete-fn', 2, .56)
  // tradeoff
  tl.to(q('.bs-row-complete, .bs-row-complete-fn, .bs-complete-label, .bs-fn'), { opacity: .45, duration: D(3, .12) }, T(3, .06))
  show('.bs-useful', 3, .3, { y: 2 })
  return tl
})
