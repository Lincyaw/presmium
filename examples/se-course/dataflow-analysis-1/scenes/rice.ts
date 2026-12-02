import { gsapScene } from '@lincyaw/addon-motion/scene'
import { arrow, chip, frame, group, rect, ROLE, text, tools, TYPE } from './kit.ts'

const LABEL = { program: 'Program', property: 'Property', decider: 'Exact decider', every: 'Every program', yes: 'Yes', no: 'No', semantic: 'Semantic', nontrivial: 'Non-trivial', general: 'General programs', theorem: 'Rice’s theorem', impossible: 'Undecidable', useful: 'Useful approximation' }

export default gsapScene(ctx => {
  frame(ctx.root,
    group('ri-program', rect(6, 19, 32, 13) + text(22, 27.4, LABEL.program, '', TYPE.body, 'middle')) +
    group('ri-property', rect(6, 39, 32, 13) + text(22, 47.4, LABEL.property, '', TYPE.body, 'middle')) +
    group('ri-decider', rect(63, 25, 46, 21) + text(86, 34, LABEL.decider, '', TYPE.body, 'middle') + text(86, 41, LABEL.every, 'df-muted', TYPE.small, 'middle')) +
    arrow('M39 25H51L61 31', 61, 31, 'ri-input-a', ROLE.line, 'right') +
    arrow('M39 45H51L61 39', 61, 39, 'ri-input-b', ROLE.line, 'right') +
    arrow('M110 31H125', 125, 31, 'ri-output-a', ROLE.line, 'right') +
    arrow('M110 40H125', 125, 40, 'ri-output-b', ROLE.line, 'right') +
    group('ri-answers', chip(128, 25, LABEL.yes, '', ROLE.ok, 25) + chip(128, 38, LABEL.no, '', ROLE.danger, 25)) +
    group('ri-scope', text(6, 8, LABEL.semantic, 'df-accent', TYPE.body) + text(55, 8, LABEL.nontrivial, 'df-accent', TYPE.body) + text(108, 8, LABEL.general, 'df-accent', TYPE.body)) +
    group('ri-limit', `<path class="ri-strike" d="M64 47L108 24" fill="none" stroke="${ROLE.danger}" stroke-width="1"/>` + text(132, 29, LABEL.theorem, 'df-danger', TYPE.small, 'middle') + text(132, 41, LABEL.impossible, 'df-danger', TYPE.small, 'middle')) +
    arrow('M22 53V65H61', 61, 65, 'ri-useful-route', ROLE.accent, 'right') +
    group('ri-useful', rect(64, 59, 89, 13) + text(108.5, 67.5, LABEL.useful, 'df-accent', TYPE.lead, 'middle')))
  const { tl, q, T, D, hideAtStart, show, hide, draw } = tools(ctx)
  hideAtStart('.ri-program,.ri-property,.ri-decider,.ri-answers,.ri-scope,.ri-limit,.ri-useful')
  draw('.ri-input-a', 0, .13); draw('.ri-input-b', 0, .13)
  draw('.ri-output-a', 0, .47); draw('.ri-output-b', 0, .47)
  draw('.ri-useful-route', 2, .26)
  show('.ri-program,.ri-property', 0, .02); show('.ri-decider', 0, .3); show('.ri-answers', 0, .66)
  show('.ri-scope', 1, .12, { y: 2 })
  hide('.ri-answers,.ri-output-a,.ri-output-b', 2, 0)
  show('.ri-limit', 2, .13)
  tl.fromTo(q('.ri-strike'), { drawSVG: '0%' }, { drawSVG: '100%', duration: D(2, .18), immediateRender: false }, T(2, .13))
  show('.ri-useful', 2, .5)
  return tl
})
