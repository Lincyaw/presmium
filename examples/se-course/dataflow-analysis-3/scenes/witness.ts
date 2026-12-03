import { gsapScene } from '@lincyaw/addon-motion/scene'
import { arrow, chip, frame, group, rect, ROLE, text, tools, TYPE } from './kit.ts'

const WORDS = {
  point: 'Point p', use: '… = v', value: 'v = 3', newValue: 'v = 2', read: 'Use before redefinition',
  overwrite: 'Redefinition before use', live: 'Old value live', dead: 'Old value dead',
  path: 'One possible path', replace: 'New value reaches the use',
}
export default gsapScene(ctx => {
  const path = (y: number, prefix: string, operation = '') =>
    text(9, y - 7, WORDS.point, 'df-muted', TYPE.small) + arrow(`M37 ${y}H132`, 132, y, `${prefix}-edge`, ROLE.line, 'right') +
    rect(132, y - 6, 22, 12) + text(143, y + 2, WORDS.use, 'df-mono', TYPE.body, 'middle') +
    (operation ? rect(68, y - 6, 26, 12) + text(81, y + 2, operation, `df-mono ${prefix}-assignment`, TYPE.body, 'middle') : '')
  frame(ctx.root,
    text(8, 7, WORDS.path, 'df-muted', TYPE.small) + path(24, 'wi-top') +
    chip(9, 19.5, WORDS.value, 'wi-old', ROLE.concrete, 24) +
    group('wi-live', text(8, 39, WORDS.live, 'df-accent df-heavy', TYPE.body)) +
    group('wi-bottom', path(56, 'wi-bottom', WORDS.newValue) +
      chip(9, 51.5, WORDS.value, 'wi-stopped', ROLE.concrete, 24) +
      chip(69, 51.5, WORDS.newValue, 'wi-new', ROLE.abstract, 24)) +
    group('wi-dead', text(8, 72, WORDS.dead, 'df-danger df-heavy', TYPE.body)) +
    group('wi-use-label', text(90, 39, WORDS.read, 'df-muted', TYPE.small)) +
    group('wi-replace-label', text(87, 72, WORDS.replace, 'df-muted', TYPE.small)))
  const { tl, q, T, D, hideAtStart, show, hide } = tools(ctx)
  hideAtStart('.wi-live,.wi-bottom,.wi-dead,.wi-use-label,.wi-replace-label,.wi-new')
  tl.to(q('.wi-old'), { x: 98, duration: D(1, .25), ease: 'power2.inOut' }, T(1, .14))
  show('.wi-live', 1, .5); show('.wi-use-label', 1, .52)
  show('.wi-bottom', 2, .02)
  tl.to(q('.wi-stopped'), { x: 34, duration: D(2, .22), ease: 'power2.inOut' }, T(2, .2))
  tl.to(q('.wi-stopped rect'), { stroke: ctx.color('danger'), duration: D(2, .13) }, T(2, .43))
  // Keep the assignment's glyphs out of the token's independent opacity transition.
  hide('.wi-bottom-assignment', 2, .34)
  show('.wi-new', 2, .46)
  tl.to(q('.wi-new'), { x: 38, duration: D(2, .2), ease: 'power2.inOut' }, T(2, .58))
  show('.wi-bottom-assignment', 2, .8)
  show('.wi-dead', 2, .82)
  show('.wi-replace-label', 3, .12)
  return tl
})
