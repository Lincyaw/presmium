import { gsapScene } from '@lincyaw/addon-motion/scene'
import { frame, group, ROLE, text, tools, TYPE } from './kit.ts'

const LABEL = { truth: 'Truth', estimate: 'Behavior estimate', sound: 'Sound', covering: 'Truth ⊆ estimate', fp: 'False positives', complete: 'Complete', contained: 'Estimate ⊆ truth', fn: 'False negatives', prefer: 'Keep every possibility', accept: 'Accept extra reports' }

export default gsapScene(ctx => {
  const points = [[32,39],[41,47],[51,35],[61,49],[70,39]]
  frame(ctx.root,
    group('bs-truth', `<ellipse cx="51" cy="37" rx="27" ry="22" fill="var(--pm-color-category-1-soft)" stroke="${ROLE.concrete}" stroke-width=".6"/>` + text(51, 22, LABEL.truth, '', TYPE.lead, 'middle') + points.map(([x,y],i)=>`<circle class="bs-point bs-point-${i}" cx="${x}" cy="${y}" r="1.5" fill="${ROLE.concrete}"/>`).join('')) +
    `<ellipse class="bs-estimate" cx="51" cy="37" rx="27" ry="22" fill="none" stroke="${ROLE.abstract}" stroke-width=".9"/>` +
    group('bs-estimate-label', text(51, 72, LABEL.estimate, 'df-muted', TYPE.small, 'middle')) +
    group('bs-sound', text(100, 19, LABEL.sound, 'df-heavy', TYPE.lead) + text(100, 30, LABEL.covering, '', TYPE.body)) +
    group('bs-fp', `<circle cx="17" cy="37" r="2.1" fill="${ROLE.warn}"/>` + text(100, 47, LABEL.fp, 'df-warn', TYPE.body)) +
    group('bs-complete', text(100, 19, LABEL.complete, 'df-heavy', TYPE.lead) + text(100, 30, LABEL.contained, '', TYPE.body)) +
    group('bs-fn', text(100, 47, LABEL.fn, 'df-danger', TYPE.body)) +
    group('bs-tradeoff', text(100, 59, LABEL.prefer, '', TYPE.small) + text(100, 67, LABEL.accept, 'df-muted', TYPE.small)))
  const { tl, q, T, D, hideAtStart, show, hide } = tools(ctx)
  hideAtStart('.bs-truth,.bs-estimate,.bs-estimate-label,.bs-sound,.bs-fp,.bs-complete,.bs-fn,.bs-tradeoff')
  show('.bs-truth', 0, .08)
  show('.bs-estimate,.bs-estimate-label', 1, .02)
  tl.to(q('.bs-estimate'), { attr: { rx:40, ry:30 }, duration:D(1,.22), ease:'power2.inOut' }, T(1,.12))
  show('.bs-sound', 1, .37); show('.bs-fp', 1, .53)
  hide('.bs-sound,.bs-fp', 2, 0)
  tl.to(q('.bs-estimate'), { attr: { rx:15, ry:12 }, duration:D(2,.22), ease:'power2.inOut' }, T(2,.12))
  tl.to(q('.bs-point-0,.bs-point-1,.bs-point-3,.bs-point-4'), { fill:ctx.color('danger'), duration:D(2,.12) }, T(2,.36))
  show('.bs-complete', 2, .4); show('.bs-fn', 2, .57)
  hide('.bs-complete,.bs-fn', 3, 0)
  tl.to(q('.bs-estimate'), { attr: { rx:40, ry:30 }, duration:D(3,.22), ease:'power2.inOut' }, T(3,.12))
  tl.to(q('.bs-point-0,.bs-point-1,.bs-point-3,.bs-point-4'), { fill:ctx.color('category-1'), duration:D(3,.12) }, T(3,.36))
  show('.bs-sound', 3, .4); show('.bs-fp', 3, .52); show('.bs-tradeoff', 3, .69)
  return tl
})
