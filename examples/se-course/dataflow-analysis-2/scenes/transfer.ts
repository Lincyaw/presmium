import { gsapScene } from '@lincyaw/addon-motion/scene'
import { TYPE, ROLE, frame, text, rect, card, group, chip, edge, tools } from './kit.ts'
import { GEN, KILL, transfer, bits } from './data.ts'

// Three trays: IN[B3] | B3 | OUT[B3]. Incoming D1, D3, D4; B3 is D7: x = m - 3.
const incoming = [1, 3, 4]
const outgoing = transfer('B3', incoming)
const TRAY = { y: 18, h: 42, w: 42, x: [4, 59, 114] }
const slot = (tray: number, row: number) => [TRAY.x[tray]! + 14.5, TRAY.y + 5 + row * 10] as const
export default gsapScene(ctx => {
  const { root, color } = ctx
  const tray = (i: number, label: string) => `${rect(TRAY.x[i]!, TRAY.y, TRAY.w, TRAY.h)}${text(TRAY.x[i]! + TRAY.w / 2, TRAY.y - 3, label, 'rd-heavy', TYPE.lead, 'middle')}`
  const [kx, ky] = [slot(1, 0)[0], 48.5]
  frame(root,
    `${card(4, 1.5, 58, 9, '', ROLE.fact)}${text(7, 7.8, 'B3', 'rd-heavy', TYPE.body)}${text(17, 7.8, 'D7: x = m − 3', 'rd-mono', TYPE.lead)}` +
    tray(0, 'IN[B3]') + tray(1, 'B3') + tray(2, 'OUT[B3]') +
    text(25, 66, bits(incoming), 'rd-mono', TYPE.body, 'middle') +
    group('rt-gen-zone', text(62, 23, 'gen', 'rd-ok rd-heavy', TYPE.small)) +
    group('rt-kill-zone', `${text(62, 45.5, 'kill', 'rd-danger rd-heavy', TYPE.small)}${text(80, 66, `kill: ${KILL.B3.map(d => `D${d}`).join(', ')}`, 'rd-danger', TYPE.body, 'middle')}`) +
    incoming.map((d, i) => chip(...slot(0, i), `D${d}`, `rt-d${d}`)).join('') +
    group('rt-cross', edge(`M${kx - 1} ${ky + 4}H${kx + 14}`, '', ROLE.danger)) +
    chip(...slot(1, 0), `D${GEN.B3[0]}`, 'rt-generated', ROLE.ok) +
    group('rt-gen-label', text(80, 72, `gen: D${GEN.B3[0]}`, 'rd-ok', TYPE.body, 'middle')) +
    group('rt-result', text(135, 66, bits(outgoing), 'rd-mono rd-ok rd-heavy', TYPE.body, 'middle')) +
    group('rt-equation', `${card(30, 67.5, 100, 8, '', ROLE.accent)}${text(80, 73.3, 'OUT[B] = genB ∪ (IN[B] − killB)', 'rd-mono', TYPE.lead, 'middle')}`)
  )
  const { tl, q, T, hideAtStart, show, hide } = tools(ctx)
  hideAtStart('.rt-gen-zone,.rt-kill-zone,.rt-cross,.rt-generated,.rt-gen-label,.rt-result,.rt-equation')
  // kill: D1 is an x definition, so it is pulled into the kill slot and struck; D3, D4 pass.
  show('.rt-kill-zone', 1, .03)
  // Right along the empty top of the trays, then down into the kill slot: it never crosses D3 or D4.
  tl.to(q('.rt-d1'), { x: kx - slot(0, 0)[0], duration: .6, ease: 'power2.inOut' }, T(1, .08))
  tl.to(q('.rt-d1'), { y: ky - slot(0, 0)[1], duration: .5, ease: 'power2.inOut' }, T(1, .21))
  tl.to(q('.rt-d1 rect'), { stroke: color('danger'), duration: .3 }, T(1, .32))
  show('.rt-cross', 1, .34)
  tl.to(q('.rt-d3,.rt-d4'), { x: TRAY.x[2]! - TRAY.x[0]!, duration: .85, ease: 'power2.inOut' }, T(1, .40))
  // gen: D7 is created inside B3 and joins the survivors.
  show('.rt-gen-zone', 2, .04)
  show('.rt-generated', 2, .10)
  tl.to(q('.rt-generated'), { x: TRAY.x[2]! - TRAY.x[1]!, duration: .8, ease: 'power2.inOut' }, T(2, .24))
  show('.rt-gen-label', 2, .14)
  show('.rt-result', 2, .48)
  // equation: the two labels give way to the formula they make.
  hide('.rt-gen-label', 3, 0)
  show('.rt-equation', 3, .10)
  return tl
})
