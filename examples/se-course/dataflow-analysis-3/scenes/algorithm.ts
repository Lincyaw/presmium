import { gsapScene } from '@lincyaw/addon-motion/scene'
import { card, chip, frame, group, line, ROLE, SOFT, text, tools, TYPE } from './kit.ts'

// Left: the algorithm as written, one highlighted part per state. Right: what that part does to one block B.
const CODE = [
  { s: 'IN[exit] = ∅;', indent: 0 },
  { s: 'for (each basic block B \\ exit)', indent: 0 },
  { s: 'IN[B] = ∅;', indent: 2 },
  { s: 'while (changes to any IN occur)', indent: 0 },
  { s: 'for (each basic block B \\ exit) {', indent: 2 },
  { s: 'OUT[B] = ∪ IN[S];  S: successor of B', indent: 4 },
  { s: 'IN[B] = use_B ∪ (OUT[B] − def_B);', indent: 4 },
  { s: '}', indent: 2 },
]
const WORDS = {
  input: 'INPUT', inputText: 'CFG, use_B and def_B of each block B', output: 'OUTPUT', outputText: 'IN[B] and OUT[B] of each block B',
  method: 'METHOD', inEmpty: 'IN[B] = ∅', inResult: 'IN[B] = use ∪ (OUT − def)', out: 'OUT[B]', outUnion: 'OUT[B] = IN[S₁] ∪ IN[S₂]',
  b: 'B', local: 'use_B, def_B', s1: 'IN[S₁]', s2: 'IN[S₂]', again: 'IN changed: again', stop: 'no change: stop',
}
const LY = (i: number) => 30 + i * 5.6
const BAND = [[0, 2], [5, 5], [6, 6], [3, 3]] as const
export default gsapScene(ctx => {
  frame(ctx.root,
    text(6, 6, WORDS.input, 'df-heavy', TYPE.small) + text(24, 6, WORDS.inputText, '', TYPE.small) +
    text(6, 12.5, WORDS.output, 'df-heavy', TYPE.small) + text(24, 12.5, WORDS.outputText, '', TYPE.small) +
    text(6, 20, WORDS.method, 'df-heavy', TYPE.small) +
    card(6, 23, 90, 50, '', ROLE.line, ROLE.surface) +
    BAND.map(([a, b], k) => group(`al-band al-band-${k}`, card(8, LY(a) - 4.1, 86, (b - a) * 5.6 + 5.6, '', ROLE.accent, SOFT.accent))).join('') +
    CODE.map((c, i) => text(11 + c.indent * 2.4, LY(i), c.s, 'df-mono', TYPE.small)).join('') +
    group('al-loop', `<path class="df-shaft" d="M10 ${LY(7) - 1}H7.6V${LY(3) - 1}H10" fill="none" stroke="${ROLE.accent}" stroke-width=".6"/>` +
      `<path d="M8.6 ${LY(3) - 2.2}L10 ${LY(3) - 1}L8.6 ${LY(3) + .2}" fill="none" stroke="${ROLE.accent}" stroke-width=".6"/>` +
      text(20, LY(7), WORDS.again, 'df-accent df-heavy', TYPE.small) + text(92, LY(7), WORDS.stop, 'df-ok df-heavy', TYPE.small, 'end')) +
    // One block B and its two successors; information moves up.
    card(104, 3, 52, 9.5, '', ROLE.line, ROLE.surface, true) +
    group('al-in-empty', text(130, 9.4, WORDS.inEmpty, 'df-mono df-muted', TYPE.small, 'middle')) +
    group('al-in-result', card(104, 3, 52, 9.5, '', ROLE.abstract, SOFT.abstract) + text(130, 9.4, WORDS.inResult, 'df-mono', TYPE.small, 'middle')) +
    line(130, 18, 130, 13) +
    card(104, 18, 52, 13) + text(130, 24, WORDS.b, 'df-heavy', TYPE.body, 'middle') + text(130, 29, WORDS.local, 'df-mono df-muted', TYPE.small, 'middle') +
    line(130, 36, 130, 31.5) +
    card(104, 36, 52, 9.5, '', ROLE.line, ROLE.surface, true) +
    group('al-out-empty', text(130, 42.4, WORDS.out, 'df-mono df-muted', TYPE.small, 'middle')) +
    group('al-out-result', card(104, 36, 52, 9.5, '', ROLE.abstract, SOFT.abstract) + text(130, 42.4, WORDS.outUnion, 'df-mono', TYPE.small, 'middle')) +
    line(116, 58, 120, 46) + line(144, 58, 140, 46) +
    card(102, 58, 26, 10) + text(115, 64.4, WORDS.s1, 'df-mono', TYPE.small, 'middle') +
    card(132, 58, 26, 10) + text(145, 64.4, WORDS.s2, 'df-mono', TYPE.small, 'middle') +
    chip(104, 58.5, WORDS.s1, 'al-s1', ROLE.abstract, 22).replace('<g ', '<g data-behind ') +
    chip(134, 58.5, WORDS.s2, 'al-s2', ROLE.abstract, 22).replace('<g ', '<g data-behind ') +
    chip(117, 36.25, WORDS.out, 'al-out', ROLE.abstract, 26).replace('<g ', '<g data-behind '))
  const { tl, q, T, D, hideAtStart, show, hide } = tools(ctx)
  hideAtStart('.al-band-1,.al-band-2,.al-band-3,.al-loop,.al-in-result,.al-out-result,.al-s1,.al-s2,.al-out')
  // initialize: band 0 is lit from the start.
  // gather: both successor sets rise into OUT[B] and merge.
  hide('.al-band-0', 1, 0); show('.al-band-1', 1, .04)
  tl.to(q('.al-s1,.al-s2'), { opacity: 1, duration: D(1, .06) }, T(1, .12))
  tl.to(q('.al-s1'), { x: 9, y: -22, duration: D(1, .24), ease: 'power2.inOut' }, T(1, .16))
  tl.to(q('.al-s2'), { x: -9, y: -22, duration: D(1, .24), ease: 'power2.inOut' }, T(1, .16))
  tl.to(q('.al-s1,.al-s2'), { opacity: 0, duration: D(1, .06) }, T(1, .42))
  hide('.al-out-empty', 1, .42); show('.al-out-result', 1, .44)
  // transfer: OUT[B] passes through B and becomes IN[B].
  hide('.al-band-1', 2, 0); show('.al-band-2', 2, .04)
  tl.to(q('.al-out'), { opacity: 1, duration: D(2, .06) }, T(2, .12))
  tl.to(q('.al-out'), { y: -33.25, duration: D(2, .26), ease: 'power2.inOut' }, T(2, .16))
  tl.to(q('.al-out'), { opacity: 0, duration: D(2, .06) }, T(2, .44))
  hide('.al-in-empty', 2, .44); show('.al-in-result', 2, .46)
  // repeat: the while test closes the loop.
  hide('.al-band-2', 3, 0); show('.al-band-3', 3, .04)
  show('.al-loop', 3, .3)
  return tl
})
