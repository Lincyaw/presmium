import { gsapScene } from '@lincyaw/addon-motion/scene'
import { card, chip, frame, group, line, ROLE, SOFT, text, tools, TYPE } from './kit.ts'

// Registers on the left stay full the whole page; R keeps v = 3 (a copy travels, the register never empties).
// The path on the right is the definition's picture: point p, a later use of v, exit.
const WORDS = {
  registers: 'Registers', full: 'All full', r: 'R', other: '…', value: 'v = 3',
  p: 'p', use: '… = v', useLabel: 'use(v)', exit: 'exit',
  question: 'Reuse R?', keep: 'Keep R', live: 'v live at p',
  route: ['Live at p?', 'Propagate backward', 'Reuse dead registers'],
}
const SLOT = (i: number) => 10 + i * 12.5
const PATH_Y = 15.5
export default gsapScene(ctx => {
  frame(ctx.root,
    text(8, 7, WORDS.registers, 'df-heavy', TYPE.body) + text(56, 7, WORDS.full, 'df-muted', TYPE.small, 'end') +
    [0, 1, 2].map(i => card(8, SLOT(i), 48, 11, '', ROLE.line, i ? ROLE.sunk : ROLE.surface) +
      (i ? text(32, SLOT(i) + 7.4, WORDS.other, 'df-muted', TYPE.body, 'middle') : text(12, SLOT(i) + 7.4, WORDS.r, 'df-heavy', TYPE.body))).join('') +
    chip(20, 11, WORDS.value, 'ov-value', ROLE.concrete, 24) +
    // The path from p: the copy of the value travels on it to the use.
    `<circle cx="66" cy="${PATH_Y}" r="1.2" fill="${ROLE.ink}"/>` + text(66, 10.5, WORDS.p, 'df-heavy', TYPE.body, 'middle') +
    group('ov-path', `<path d="M67.5 ${PATH_Y}H100" fill="none" stroke="${ROLE.line}" stroke-width=".5"/>`) +
    group('ov-path-live', `<path class="df-shaft" d="M67.5 ${PATH_Y}H100" fill="none" stroke="${ROLE.accent}" stroke-width=".8"/>`) +
    card(100, 9.5, 26, 12) + group('ov-use-hit', card(100, 9.5, 26, 12, '', ROLE.accent, SOFT.accent)) +
    text(113, 17.5, WORDS.use, 'df-mono', TYPE.body, 'middle') + text(113, 26, WORDS.useLabel, 'df-muted df-mono', TYPE.small, 'middle') +
    line(126, PATH_Y, 140, PATH_Y) + text(142, PATH_Y + 1, WORDS.exit, 'df-muted', TYPE.small) +
    chip(20, 11, WORDS.value, 'ov-copy', ROLE.concrete, 24).replace('<g ', '<g data-behind ') +
    group('ov-live', text(64, 27, WORDS.live, 'df-accent df-heavy', TYPE.body)) +
    group('ov-question', text(32, 54, WORDS.question, 'df-accent', TYPE.lead, 'middle')) +
    group('ov-keep', text(32, 54, WORDS.keep, 'df-accent df-heavy', TYPE.lead, 'middle')) +
    WORDS.route.map((s, i) => group(`ov-route ov-route-${i}`,
      card(8 + i * 51, 60, 42, 13, '', ROLE.accent, SOFT.accent) +
      text(12 + i * 51, 68.2, String(i + 1), 'df-accent df-heavy', TYPE.body) +
      text(17 + i * 51, 68.2, s, '', TYPE.body))).join('') +
    [0, 1].map(i => line(51 + i * 51, 66.5, 58 + i * 51, 66.5, `ov-route-edge ov-route-edge-${i}`, ROLE.accent)).join(''))
  const { tl, q, T, D, hideAtStart, show, hide } = tools(ctx)
  hideAtStart('.ov-keep,.ov-route,.ov-route-edge,.ov-live,.ov-use-hit,.ov-copy')
  ctx.gsap.set(q('.ov-path-live .df-shaft'), { drawSVG: '0%' })
  // need: the copy separates from R, travels along the path, reaches the use; only then the verdict.
  hide('.ov-question', 1)
  tl.to(q('.ov-copy'), { opacity: .35, duration: D(1, .06) }, T(1, .08))
  tl.to(q('.ov-copy'), { x: 51, y: 0, duration: D(1, .26), ease: 'power2.inOut' }, T(1, .12))
  tl.to(q('.ov-path-live .df-shaft'), { drawSVG: '100%', duration: D(1, .26), ease: 'power2.inOut' }, T(1, .12))
  tl.to(q('.ov-copy'), { opacity: 1, duration: D(1, .08) }, T(1, .26))
  show('.ov-use-hit', 1, .46)
  show('.ov-live', 1, .56)
  show('.ov-keep', 1, .66)
  // route: the three stages of the lecture, one after another.
  for (let i = 0; i < 3; i++) {
    show(`.ov-route-${i}`, 2, .08 + i * .22, { y: 2 })
    if (i) show(`.ov-route-edge-${i - 1}`, 2, .02 + i * .22)
  }
  return tl
})
