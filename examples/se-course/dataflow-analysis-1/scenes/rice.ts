import { gsapScene } from '@lincyaw/addon-motion/scene'
import { arrow, card, chip, frame, group, rect, ROLE, text, tools, TYPE } from './kit.ts'

const LABEL = { program: 'Program', property: 'Property', decider: 'Perfect analysis', exact: 'exact Yes / No', yes: 'Yes', no: 'No', theorem: 'Rice’s theorem', impossible: 'Undecidable', useful: 'Useful approximation', give: 'give up soundness or completeness' }
// The three conditions of the theorem, in the original's words.
const SCOPE = [
  { head: 'Non-trivial property', sub: 'not true or false for all' },
  { head: 'Program behavior', sub: 'at run time' },
  { head: 'r.e. language', sub: 'Turing-recognizable' },
]

export default gsapScene(ctx => {
  frame(ctx.root,
    SCOPE.map((s, i) => group(`ri-scope ri-scope-${i}`, card(6 + i * 50, 3, 46, 14, '', 'var(--pm-color-accent-soft)', ROLE.accent, .45) +
      text(29 + i * 50, 9, s.head, 'df-accent df-heavy', TYPE.body, 'middle') + text(29 + i * 50, 14.4, s.sub, 'df-muted', TYPE.small, 'middle'))).join('') +
    group('ri-program', rect(6, 22, 32, 12) + text(22, 29.6, LABEL.program, '', TYPE.body, 'middle')) +
    group('ri-property', rect(6, 38, 32, 12) + text(22, 45.6, LABEL.property, '', TYPE.body, 'middle')) +
    group('ri-decider', `<rect class="ri-box" x="62" y="25" width="48" height="22" rx="2" fill="${ROLE.surface}" stroke="${ROLE.line}" stroke-width=".35"/>` + text(86, 34.5, LABEL.decider, 'df-heavy', TYPE.body, 'middle') + text(86, 41.5, LABEL.exact, 'df-muted', TYPE.small, 'middle')) +
    arrow('M39 28H50L60 33', 60, 33, 'ri-input-a', ROLE.line, 'right') +
    arrow('M39 44H50L60 39', 60, 39, 'ri-input-b', ROLE.line, 'right') +
    arrow('M111 31H124', 124, 31, 'ri-output-a', ROLE.line, 'right') +
    arrow('M111 41H124', 124, 41, 'ri-output-b', ROLE.line, 'right') +
    group('ri-answers', chip(127, 26.5, LABEL.yes, '', ROLE.ok, 26) + chip(127, 36.5, LABEL.no, '', ROLE.danger, 26)) +
    group('ri-limit', text(140, 31, LABEL.theorem, 'df-danger', TYPE.small, 'middle') + text(140, 39.5, LABEL.impossible, 'df-danger df-heavy', TYPE.lead, 'middle')) +
    arrow('M22 51V64.5H58', 58, 64.5, 'ri-useful-route', ROLE.accent, 'right') +
    group('ri-useful', card(61, 56, 93, 17, '', ROLE.surface, ROLE.accent, .5) + text(107.5, 63.5, LABEL.useful, 'df-accent df-heavy', TYPE.lead, 'middle') + text(107.5, 70, LABEL.give, 'df-muted', TYPE.small, 'middle')))
  const { tl, q, T, D, hideAtStart, show, hide, draw } = tools(ctx)
  hideAtStart('.ri-program,.ri-property,.ri-decider,.ri-answers,.ri-scope,.ri-limit,.ri-useful')
  draw('.ri-input-a', 0, .13); draw('.ri-input-b', 0, .13)
  draw('.ri-output-a', 0, .47); draw('.ri-output-b', 0, .47)
  show('.ri-program,.ri-property', 0, .02); show('.ri-decider', 0, .3); show('.ri-answers', 0, .66)
  q('.ri-scope').forEach((_, i) => show(`.ri-scope-${i}`, 1, .08 + i * .22, { y: 2 }))
  // The answers leave first; then the box itself is marked impossible, and only then does the useful route appear.
  hide('.ri-answers,.ri-output-a,.ri-output-b', 2, 0)
  tl.to(q('.ri-box'), { stroke: ctx.color('danger'), duration: D(2, .15) }, T(2, .12))
  tl.set(q('.ri-box'), { attr: { 'stroke-dasharray': '1.6 1', 'stroke-width': .8 } }, T(2, .12))
  show('.ri-limit', 2, .24, { x: -2 })
  draw('.ri-useful-route', 2, .46)
  show('.ri-useful', 2, .6)
  return tl
})
