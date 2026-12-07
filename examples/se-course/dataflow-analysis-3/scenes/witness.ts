import { gsapScene } from '@lincyaw/addon-motion/scene'
import { card, chip, frame, group, line, ROLE, SOFT, text, tools, TYPE } from './kit.ts'

// Two paths from the same point p. The old value v = 3 travels on each; on the lower path v = 2 stops it.
const WORDS = {
  p: 'p', use: '… = v', useLabel: 'use(v)', exit: 'exit', value: 'v = 3', newValue: 'v = 2',
  redefined: 'redefined before use', live: 'v live at p', dead: 'v dead at p',
}
const Y = [22, 54] as const
const behind = (s: string) => s.replace('<g ', '<g data-behind ')
export default gsapScene(ctx => {
  const row = (y: number, k: string, op: boolean) =>
    `<circle cx="32" cy="${y}" r="1.2" fill="${ROLE.ink}"/>` + text(32, y - 6, WORDS.p, 'df-heavy', TYPE.body, 'middle') +
    `<path d="M33.5 ${y}H112" fill="none" stroke="${ROLE.line}" stroke-width=".5"/>` +
    group(`wi-${k}-live`, `<path class="df-shaft" d="M33.5 ${y}H${op ? 64 : 112}" fill="none" stroke="${ROLE.accent}" stroke-width=".8"/>`) +
    (op ? card(64, y - 6, 26, 12, '', ROLE.line) + group(`wi-${k}-op-hit`, card(64, y - 6, 26, 12, '', ROLE.danger, SOFT.danger)) +
      text(77, y + 2, WORDS.newValue, 'df-mono', TYPE.body, 'middle') +
      group(`wi-${k}-redefined`, text(77, y + 10.5, WORDS.redefined, 'df-danger', TYPE.small, 'middle')) : '') +
    card(112, y - 6, 26, 12) + group(`wi-${k}-use-hit`, card(112, y - 6, 26, 12, '', op ? ROLE.abstract : ROLE.accent, op ? SOFT.abstract : SOFT.accent)) +
    text(125, y + 2, WORDS.use, 'df-mono', TYPE.body, 'middle') + text(125, y + 10.5, WORDS.useLabel, 'df-muted df-mono', TYPE.small, 'middle') +
    line(138, y, 146, y) + text(147.5, y + 1, WORDS.exit, 'df-muted', TYPE.small) +
    chip(6, y - 4.5, WORDS.value, `wi-${k}-old`, ROLE.concrete, 22)
  frame(ctx.root,
    group('wi-top', row(Y[0], 'top', false)) +
    group('wi-bottom', row(Y[1], 'bottom', true) +
      behind(chip(66, Y[1] - 4.5, WORDS.newValue, 'wi-new', ROLE.abstract, 22))) +
    group('wi-live', text(8, Y[0] + 13, WORDS.live, 'df-accent df-heavy', TYPE.body)) +
    group('wi-dead', text(8, Y[1] + 13, WORDS.dead, 'df-danger df-heavy', TYPE.body)))
  const { tl, q, T, D, hideAtStart, show, hide } = tools(ctx)
  hideAtStart('.wi-bottom,.wi-live,.wi-dead,.wi-new,.wi-top-use-hit,.wi-bottom-use-hit,.wi-bottom-op-hit,.wi-bottom-redefined')
  ctx.gsap.set(q('.wi-top-live .df-shaft,.wi-bottom-live .df-shaft'), { drawSVG: '0%' })
  const run = (k: string, x: number, step: number) => {
    tl.to(q(`.wi-${k}-old`), { x, duration: D(step, .26), ease: 'power2.inOut' }, T(step, .1))
    tl.to(q(`.wi-${k}-live .df-shaft`), { drawSVG: '100%', duration: D(step, .26), ease: 'power2.inOut' }, T(step, .1))
  }
  // use: the old value reaches the read unchanged.
  run('top', 84, 1)
  show('.wi-top-use-hit', 1, .42)
  show('.wi-live', 1, .56)
  // overwrite: a second path; its old value stops at v = 2, the new value goes on to the read.
  show('.wi-bottom', 2, .02, { y: 2 })
  run('bottom', 36, 2)
  show('.wi-bottom-op-hit', 2, .36)
  tl.to(q('.wi-bottom-old rect'), { stroke: ctx.color('danger'), duration: D(2, .1) }, T(2, .38))
  show('.wi-bottom-redefined', 2, .44)
  show('.wi-new', 2, .52)
  tl.to(q('.wi-new'), { x: 22, duration: D(2, .18), ease: 'power2.inOut' }, T(2, .56))
  show('.wi-bottom-use-hit', 2, .76)
  // classify
  show('.wi-dead', 3, .12)
  return tl
})
