import { gsapScene } from '@lincyaw/addon-motion/scene'
import { frame, text, card, verbs, TYPE, ROLE } from './kit.ts'

// Page 6: static numerical requirements (three capacities) stay in the top band; below, the dynamic one:
// twenty equal transactions on a time ruler, nineteen of them sorted before the strict 1 s line.
const STATIC = [
  { name: 'terminals', detail: 'number supported' },
  { name: 'users', detail: 'simultaneous, supported' },
  { name: 'information', detail: 'amount handled' },
]
const RULER = { x0: 22, x1: 146, y: 64 }
const X = (s: number) => RULER.x0 + (RULER.x1 - RULER.x0) * s / 2
const START = Array.from({ length: 20 }, (_, i) => ({ x: 40 + (i % 10) * 9, y: 41 + Math.floor(i / 10) * 8 }))
// The slow transaction sits at an arbitrary place in the unsorted grid; the 19 fast ones fill two rows before 1 s.
const SLOW = 13
const END = (i: number) => {
  if (i === SLOW) return { x: X(1.35), y: 49 }
  const k = i < SLOW ? i : i - 1
  return { x: X(0.08) + (k % 10) * 5.6, y: 45 + Math.floor(k / 10) * 7 }
}
const icon = (k: number, x: number, y: number) => k === 0
  ? `<rect class="rp-ico" x="${x}" y="${y}" width="11" height="7.5" rx="0.6"/><path class="rp-ico" d="M${x + 3} ${y + 10}H${x + 8}M${x + 5.5} ${y + 7.5}V${y + 10}"/>`
  : k === 1
    ? [0, 6].map(dx => `<circle class="rp-ico" cx="${x + 3 + dx}" cy="${y + 2.4}" r="2"/><path class="rp-ico" d="M${x - 0.6 + dx} ${y + 10}a3.6 3.6 0 0 1 7.2 0"/>`).join('')
    : `<ellipse class="rp-ico" cx="${x + 5.5}" cy="${y + 1.4}" rx="5" ry="1.6"/><path class="rp-ico" d="M${x + 0.5} ${y + 1.4}V${y + 8.6}a5 1.6 0 0 0 10 0V${y + 1.4}M${x + 0.5} ${y + 5}a5 1.6 0 0 0 10 0"/>`

export default gsapScene(({ root, gsap, at, durations, color }) => {
  root.innerHTML = frame('rm-performance', `
    <g class="rp-static">${text(2, 4.6, 'static', 'muted bold', TYPE.small)}
      ${STATIC.map((s, i) => `<g class="rp-cap rp-cap-${i}">${card(2 + i * 53, 7, 50, 17, '', 'system')}${icon(i, 7 + i * 53, 10.5)}${text(22 + i * 53, 14.2, s.name, 'bold', TYPE.body)}${text(22 + i * 53, 19.4, s.detail, 'muted', TYPE.small)}</g>`).join('')}</g>
    <g class="rp-dynamic">${text(2, 31, 'dynamic', 'muted bold', TYPE.small)}${text(20, 31, 'transactions within a time period · average and peak workload', '', TYPE.small)}
      <path class="rp-axis" d="M${RULER.x0} ${RULER.y}H${RULER.x1}${[0, 1, 2].map(s => `M${X(s)} ${RULER.y - 2}V${RULER.y + 2}`).join('')}"/>
      ${[0, 1, 2].map(s => text(X(s), RULER.y + 6.4, `${s} s`, '', TYPE.body, 'middle')).join('')}
    </g>
    <g class="rp-threshold"><path class="rp-limit" d="M${X(1)} 34V${RULER.y + 2}"/>${text(X(1) + 1.5, 38, '< 1 second', 'accent bold', TYPE.body)}</g>
    ${START.map((p, i) => `<circle class="rp-dot rp-dot-${i}" cx="${p.x}" cy="${p.y}" r="2.2"/>`).join('')}
    <g class="rp-result">${text(X(0.5) - 2, 39, '19 / 20 = 95%', 'pass bold', TYPE.lead, 'middle')}</g>
  `, `
    .rm-performance .rp-ico{fill:none;stroke:${ROLE.system};stroke-width:.5;stroke-linejoin:round}
    .rm-performance .rp-axis{fill:none;stroke:${ROLE.ink};stroke-width:.4}
    .rm-performance .rp-dot{fill:${ROLE.surface};stroke:${ROLE.line};stroke-width:.45}
    .rm-performance .rp-limit{fill:none;stroke:${ROLE.accent};stroke-width:.6;stroke-dasharray:1.4 1}
  `)
  const { q, tl, T, D, show, hide, hidden } = verbs(root, gsap, at, durations)
  hidden('.rp-static,.rp-cap,.rp-dynamic,.rp-dot,.rp-threshold,.rp-result')
  // 0 static: three capacities, one by one.
  show('.rp-static', 0, 0.02)
  STATIC.forEach((_, i) => show(`.rp-cap-${i}`, 0, 0.12 + i * 0.2, { y: 2 }))
  // 1 dynamic: the static band dims; the time ruler, then twenty equal transactions.
  hide('.rp-static', 1, 0.02, 0.06, 0.45)
  show('.rp-dynamic', 1, 0.1)
  q('.rp-dot').forEach((dot, i) => tl.fromTo(dot, { opacity: 0, scale: 0.4, transformOrigin: '50% 50%' }, { opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(2)', immediateRender: false }, T(1, 0.3) + i * D(1, 0.4) / 20))
  // 2 threshold: the strict line first; then the transactions sort by time; then the share.
  show('.rp-threshold', 2, 0.03)
  q('.rp-dot').forEach((dot, i) => {
    const p = END(i), fast = i !== SLOW
    tl.to(dot, { attr: { cx: p.x, cy: p.y }, fill: color(fast ? 'ok-soft' : 'danger-soft'), stroke: color(fast ? 'ok' : 'danger'), duration: D(2, 0.1), ease: 'power2.inOut' }, T(2, 0.2) + i * D(2, 0.4) / 20)
  })
  show('.rp-result', 2, 0.8, { y: 2 })
  return tl
})
