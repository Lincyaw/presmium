import { gsapScene } from '@lincyaw/addon-motion/scene'
import { frame, text, card, tile, verbs, TYPE, ROLE } from './kit.ts'

// Page 9: the four main activities, then the same cards stepping down as the waterfall's five stages,
// then the verify edges back up with the review activities named on each, then other process models.
const ACT = [['Requirements', 'elicitation'], ['Design', ''], ['Implementation', ''], ['Validation', '']]
const STAGE = [['Requirements analysis', 'and specification'], ['Design and', 'specification'], ['Coding and', 'module testing'], ['Integration and', 'system testing'], ['Delivery and', 'maintenance']]
const W = 34, H = 11
const ROW = (i: number) => ({ x: 4 + i * 39, y: 26 })
const STAIR = (i: number) => ({ x: 4 + i * 30, y: 3 + i * 14 })
const REVIEWS: { lines: string[], x: number, y: number }[] = [
  { lines: ['Design review', 'Design walkthrough', 'Formal inspection'], x: 4, y: 27 },
  { lines: ['Code review', 'Code walkthrough'], x: 34, y: 41.4 },
  { lines: ['Testing results'], x: 64, y: 55.4 },
  { lines: ['Executions in', 'operational environment'], x: 64, y: 65.4 },
]
const MODELS = ['Iterative', 'Spiral', 'Big bang', 'Agile']

export default gsapScene(({ root, gsap, at, durations }) => {
  const twoLines = (x: number, y: number, a: string, b: string, cls: string) => b
    ? `<g class="${cls}">${text(x + W / 2, y + 4.6, a, 'bold', TYPE.small, 'middle')}${text(x + W / 2, y + 8.8, b, 'bold', TYPE.small, 'middle')}</g>`
    : `<g class="${cls}">${text(x + W / 2, y + 6.8, a, 'bold', TYPE.small, 'middle')}</g>`
  const stage = (i: number) => {
    const p = STAIR(i)
    return `<g class="lc-card lc-card-${i}">${card(p.x, p.y, W, H, '', 'system')}${i < 4 ? twoLines(p.x, p.y, ACT[i]![0]!, ACT[i]![1]!, 'lc-act') : ''}${twoLines(p.x, p.y, STAGE[i]![0]!, STAGE[i]![1]!, 'lc-stage')}</g>`
  }
  const forward = [0, 1, 2, 3].map(i => {
    const a = STAIR(i), b = STAIR(i + 1)
    return `<g class="lc-fwd lc-fwd-${i}"><path class="rm-edge" d="M${a.x + W + 0.5} ${a.y + H / 2}H${b.x + 22}V${b.y - 1.6}"/><path class="rm-head" d="M0 0l-2.1 -1.1v2.2Z" transform="translate(${b.x + 22} ${b.y - 0.3}) rotate(90)"/></g>`
  }).join('')
  const verify = [0, 1, 2, 3].map(i => {
    const a = STAIR(i + 1), b = STAIR(i)
    return `<g class="lc-ver lc-ver-${i}"><path class="rm-edge" d="M${a.x - 0.5} ${a.y + H / 2}H${b.x + 8}V${b.y + H + 1.6}"/><path class="rm-head" d="M0 0l-2.1 -1.1v2.2Z" transform="translate(${b.x + 8} ${b.y + H + 0.3}) rotate(-90)"/></g>`
  }).join('')
  const row = [0, 1, 2].map(i => { const a = ROW(i), b = ROW(i + 1); return `<g class="lc-next lc-next-${i}"><path class="rm-edge" d="M${a.x + W + 0.5} ${a.y + H / 2}H${b.x - 1.6}"/><path class="rm-head" d="M0 0l-2.1 -1.1v2.2Z" transform="translate(${b.x - 0.3} ${a.y + H / 2})"/></g>` }).join('')
  root.innerHTML = frame('rm-lifecycle', `
    ${row}
    <g class="lc-loop"><path class="rm-edge" d="M${ROW(3).x + W / 2} ${26 + H + 0.5}V46H${ROW(0).x + W / 2}V${26 + H + 1.6}"/><path class="rm-head" d="M0 0l-2.1 -1.1v2.2Z" transform="translate(${ROW(0).x + W / 2} ${26 + H + 0.3}) rotate(-90)"/>${text(80, 52, 'may overlap · typically iterative', 'muted', TYPE.body, 'middle')}</g>
    ${forward}${verify}
    ${[0, 1, 2, 3, 4].map(stage).join('')}
    ${REVIEWS.map((r, i) => `<g class="lc-rev lc-rev-${i}">${r.lines.map((s, j) => text(r.x, r.y + j * 4.4, s, 'accent', TYPE.small)).join('')}</g>`).join('')}
    <g class="lc-key"><path class="lc-key-line" d="M4 72.5H12"/>${text(14, 73.6, 'verify', 'accent bold', TYPE.body)}</g>
    <g class="lc-models">${text(104, 5.6, 'more SDLC models', 'muted bold', TYPE.small)}${MODELS.map((m, i) => tile(104 + (i % 2) * 28, 8 + Math.floor(i / 2) * 12, 26, 10, m, [], `lc-model lc-model-${i}`, 'third')).join('')}</g>
  `, `
    .rm-lifecycle .lc-ver .rm-edge,.rm-lifecycle .lc-key-line,.rm-lifecycle .lc-loop .rm-edge{stroke:${ROLE.accent};stroke-width:.5}
    .rm-lifecycle .lc-ver .rm-head,.rm-lifecycle .lc-loop .rm-head{fill:${ROLE.accent}}
    .rm-lifecycle .lc-key-line{fill:none}
  `)
  const { q, tl, T, D, show, hide, draw, hidden, undrawn } = verbs(root, gsap, at, durations)
  hidden('.lc-card,.lc-stage,.lc-next,.lc-loop,.lc-fwd,.lc-ver,.lc-rev,.lc-key,.lc-models,.lc-model')
  undrawn('.lc-next,.lc-loop,.lc-fwd,.lc-ver')
  // The four activity cards start in a row; the fifth card belongs to the waterfall only.
  ;[0, 1, 2, 3].forEach(i => { const a = ROW(i), b = STAIR(i); gsap.set(q(`.lc-card-${i}`), { x: a.x - b.x, y: a.y - b.y }) })
  // 0 activities: four activities in order; they may overlap and repeat.
  ;[0, 1, 2, 3].forEach(i => {
    show(`.lc-card-${i}`, 0, 0.04 + i * 0.12)
    if (i < 3) draw(`.lc-next-${i}`, 0, 0.12 + i * 0.12, 0.05)
  })
  draw('.lc-loop', 0, 0.6, 0.12)
  // 1 waterfall: the row leaves; the cards step down and take the stage names; delivery and maintenance last.
  hide('.lc-next, .lc-loop', 1, 0.02, 0.05)
  ;[0, 1, 2, 3].forEach(i => {
    tl.to(q(`.lc-card-${i}`), { x: 0, y: 0, duration: D(1, 0.12), ease: 'power2.inOut' }, T(1, 0.08 + i * 0.05))
    hide(`.lc-card-${i} .lc-act`, 1, 0.08 + i * 0.05, 0.05)
    tl.to(q(`.lc-card-${i} .lc-stage`), { opacity: 1, duration: 0.4 }, T(1, 0.2 + i * 0.05))
  })
  show('.lc-card-4', 1, 0.46, { y: -2 })
  tl.set(q('.lc-card-4 .lc-stage'), { opacity: 1 }, T(1, 0.46))
  ;[0, 1, 2, 3].forEach(i => draw(`.lc-fwd-${i}`, 1, 0.56 + i * 0.08, 0.06))
  // 2 verify: each stage is verified against the one before, and the review activities are named.
  show('.lc-key', 2, 0.02)
  ;[3, 2, 1, 0].forEach((i, n) => {
    draw(`.lc-ver-${i}`, 2, 0.08 + n * 0.2, 0.08)
    show(`.lc-rev-${i}`, 2, 0.16 + n * 0.2, { x: -2 })
  })
  // 3 models: other ways to organize the same activities.
  show('.lc-models', 3, 0.04)
  MODELS.forEach((_, i) => show(`.lc-model-${i}`, 3, 0.1 + i * 0.12, { y: 2 }))
  return tl
})
