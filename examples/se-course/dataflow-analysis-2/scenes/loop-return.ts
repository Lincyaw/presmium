import { gsapScene } from '@lincyaw/addon-motion/scene'
import { after, bits, GEN, KILL, PASSES } from './data.ts'
import { cfg, edge, frame, group, POS, ROLE, text, tools, TYPE } from './kit.ts'

// The same bit table as the first pass, now for B2 at the start of pass 2:
// both predecessor outputs, their union, kill, gen, and the new OUT.
const col = (i: number) => 113 + i * 5.8
const ROW = { b1: 20, b4: 28, in: 39, kill: 49, gen: 57, out: 69 }
export default gsapScene(ctx => {
  const second = after(7), incoming = second.incoming.B2, out = second.outgoing.B2, p = POS.B4
  const b1 = PASSES[1]!.outgoing.B1, b4 = PASSES[1]!.outgoing.B4
  const row = (label: string, y: number, set: readonly number[], cls: string, tone = '') =>
    group(cls, text(92, y, label, 'rd-muted', TYPE.small) + [...bits(set)].map((v, i) => text(col(i), y, v, `${cls}-bit bit-${i + 1} rd-mono ${v === '1' ? tone : ''}`, TYPE.lead, 'middle')).join(''))
  frame(ctx.root, cfg() +
    `<rect class="lr-focus" x="${p.x - 1}" y="${p.y - 1}" width="${p.w + 2}" height="${p.h + 2}" rx="2" fill="none" stroke="${ROLE.accent}" stroke-width=".8"/>` +
    '<circle class="lr-packet" cx="0" cy="0" r="1.4" fill="var(--pm-color-accent)"/>' +
    text(92, 6, 'Pass 2 · B2', 'rd-accent rd-heavy', TYPE.lead) +
    Array.from({ length: 8 }, (_, i) => text(col(i), 12.5, `D${i + 1}`, 'rd-muted rd-mono', TYPE.small, 'middle')).join('') +
    row('OUT[B1]', ROW.b1, b1, 'lr-b1') + row('OUT[B4]', ROW.b4, b4, 'lr-b4', 'rd-accent') +
    group('lr-rule', edge(`M110 ${ROW.b4 + 3}H158`, '', ROLE.line)) +
    row('IN ∪', ROW.in, incoming, 'lr-in') +
    row('kill', ROW.kill, KILL.B2, 'lr-kill', 'rd-danger') + row('gen', ROW.gen, GEN.B2, 'lr-gen', 'rd-ok') +
    group('lr-cross', edge(`M${col(1) - 2} ${ROW.in + .5}L${col(1) + 2} ${ROW.in - 4}`, '', ROLE.danger)) +
    row('OUT', ROW.out, out, 'lr-out', 'rd-ok') +
    group('lr-new', text(92, 75, 'new: D5, D6', 'rd-ok', TYPE.small)))
  const { tl, q, T, D, hideAtStart, show, hide } = tools(ctx)
  hideAtStart('.lr-packet, .lr-b4, .lr-rule, .lr-in, .lr-kill, .lr-gen, .lr-cross, .lr-out, .lr-new')
  // return: B4's output rides the back edge into B2, then its row appears.
  ctx.gsap.set(q('.lr-packet'), { x: 6, y: 54.5 })
  show('.lr-packet', 0, .04)
  tl.to(q('.cfg-edge-back path'), { stroke: ctx.color('accent'), duration: D(0, .08) }, T(0, .04))
  tl.to(q('.lr-packet'), { x: 2, duration: .3, ease: 'none' }, T(0, .10))
  tl.to(q('.lr-packet'), { y: 33.5, duration: .7, ease: 'none' }, T(0, .16))
  tl.to(q('.lr-packet'), { x: 28, duration: .7, ease: 'none' }, T(0, .30))
  hide('.lr-packet', 0, .45)
  const b2 = POS.B2
  tl.to(q('.lr-focus'), { attr: { x: b2.x - 1, y: b2.y - 1, width: b2.w + 2, height: b2.h + 2 }, duration: D(0, .13) }, T(0, .46))
  show('.lr-b4', 0, .58)
  // merge: the union row is drawn under both predecessor rows.
  show('.lr-rule', 1, .06)
  show('.lr-in', 1, .14)
  // kill: the kill row appears, then D2 is struck out of the input.
  show('.lr-kill', 2, .06)
  tl.to(q(`.lr-in .bit-${KILL.B2[0]}`), { fill: ctx.color('danger'), duration: D(2, .08) }, T(2, .28))
  show('.lr-cross', 2, .32)
  // out: gen appears, then the output row.
  show('.lr-gen', 3, .06)
  show('.lr-out', 3, .30)
  show('.lr-new', 3, .52)
  return tl
})
