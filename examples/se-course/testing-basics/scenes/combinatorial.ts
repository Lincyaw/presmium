import { gsapScene } from '@lincyaw/addon-motion/scene'
import { randomPicks } from './space.ts'
import { ROLE, TYPE } from './theme.ts'

// Page 13, `combinatorial`: constraints prune the combinations. The 343 combinations of a, b, c from -3 to 3 are small
// cubes; they form a block, and the rule sorts them into the cells of the table. The same cubes stay on the page in
// every state and move (they never fade out for a copy). Beats are fractions of their state (`T`); moves are <= 0.9 s.

/** A cell of the table: a row and a column of the slide's table, or the invalid row. */
export interface Cell { id: string, row: number, col: number, cond: string[] }
export const CELLS: Cell[] = [
  { id: 'linear-two', row: 0, col: 0, cond: [] },
  { id: 'linear-one', row: 0, col: 1, cond: ['a = 0 and', 'b ≠ 0'] },
  { id: 'linear-none', row: 0, col: 2, cond: ['a = 0, b = 0,', 'and c ≠ 0'] },
  { id: 'quad-two', row: 1, col: 0, cond: ['a ≠ 0 and', 'b² − 4ac > 0'] },
  { id: 'quad-one', row: 1, col: 1, cond: ['a ≠ 0 and', 'b² − 4ac = 0'] },
  { id: 'quad-none', row: 1, col: 2, cond: ['a ≠ 0 and', 'b² − 4ac < 0'] },
  { id: 'invalid', row: 2, col: 0, cond: ['a = 0, b = 0, c = 0'] },
]

/** The rule of the slide: the cell of one combination. */
export function cellOf(a: number, b: number, c: number): string {
  if (a === 0 && b === 0 && c === 0) return 'invalid'
  if (a === 0 && b !== 0) return 'linear-one'
  if (a === 0) return 'linear-none'
  const disc = b * b - 4 * a * c
  return disc > 0 ? 'quad-two' : disc === 0 ? 'quad-one' : 'quad-none'
}
export const VALUES = [-3, -2, -1, 0, 1, 2, 3]
/** All 343 combinations, classified by the rule. Nothing is counted by hand. */
export const COMBOS = VALUES.flatMap((a, i) => VALUES.flatMap((b, j) => VALUES.map((c, k) => ({ a, b, c, i, j, k, cell: cellOf(a, b, c) }))))
/** How many of the 343 combinations fall into each cell. */
export const COUNTS: Record<string, number> = Object.fromEntries(CELLS.map(c => [c.id, COMBOS.filter(q => q.cell === c.id).length]))

// ---- geometry ----
const LEFT = { x: 2, w: 42 }
const AREA = { x: 50, w: 108, cx: 104, cy: 38 }
const FRONT = 1.55 // the front face of a cube at scale 1
const PITCH = 1.95
const DEPTH = { x: 0.62, y: 0.46 } // a layer's offset, in pitches

interface Pose { x: number, y: number, s: number }
/** The block of 7 x 7 x 7 cubes with its centre at (cx, cy) and cubes of scale s. a runs right, b up, c to the back. */
const block = (cx: number, cy: number, s: number) => {
  const p = PITCH * s, w = 6 * p + FRONT * s, dx = DEPTH.x * p, dy = DEPTH.y * p
  const x0 = cx - (w + 6 * dx) / 2, y0 = cy - (w + 6 * dy) / 2 + 6 * dy
  return { x0, y0, p, s, dx, dy, w, pose: (i: number, j: number, k: number): Pose => ({ x: x0 + i * p + k * dx, y: y0 + (6 - j) * p - k * dy, s }) }
}
const BIG = block(AREA.cx, 38, 2.4)
const MINI = block(22, 46, 1)

// Table, right of the left column: header column 18, three columns of 30, rows as below.
const TABLE = { x: 50, y: 4, head: 18, colw: 30, headh: 6, rowh: [16, 36, 10] }
const rowY = (r: number) => TABLE.y + TABLE.headh + TABLE.rowh.slice(0, r).reduce((s, h) => s + h, 0)
const colX = (c: number) => TABLE.x + TABLE.head + c * TABLE.colw
const cellBox = (c: Cell) => c.row === 2
  ? { x: colX(0), y: rowY(2), w: TABLE.colw * 3, h: TABLE.rowh[2]! }
  : { x: colX(c.col), y: rowY(c.row), w: TABLE.colw, h: TABLE.rowh[c.row]! }
const PER_ROW = 14
const PILE = 1.95
// Categories for the six cells that hold cubes, so that a cube shows where it went.
const TONE: Record<string, number> = { 'linear-one': 1, 'linear-none': 2, 'quad-two': 5, 'quad-one': 7, 'quad-none': 4, invalid: 8 }
/** A pile's slot: bottom left, rows filling upward. */
const slot = (c: Cell, n: number): Pose => {
  const b = cellBox(c)
  if (c.row === 2) return { x: b.x + 6, y: b.y + b.h / 2 - FRONT / 2 + 0.2, s: 1 }
  return { x: b.x + 1.2 + (n % PER_ROW) * PILE, y: b.y + b.h - 1.4 - FRONT - Math.floor(n / PER_ROW) * PILE, s: 1 }
}

const t = (x: number, y: number, body: string, cls: string, extra = '') => `<text class="${cls}" x="${x}" y="${y}"${extra}>${body}</text>`
const group = (cls: string, body: string) => `<g class="${cls}">${body}</g>`

export default gsapScene(({ root, gsap, at, durations, color }) => {
  // The cubes, back to front so that nearer ones cover farther ones. Their pile slots come from the classification.
  const byCell = new Map(CELLS.map(c => [c.id, c] as const))
  const seen: Record<string, number> = {}
  const slotOf = new Map<(typeof COMBOS)[number], Pose>()
  for (const q of COMBOS) {
    const n = seen[q.cell] ?? 0
    seen[q.cell] = n + 1
    slotOf.set(q, slot(byCell.get(q.cell)!, n))
  }
  const order = [...COMBOS].sort((p, q) => q.k - p.k || p.j - q.j || p.i - q.i)
  const cube = (q: (typeof COMBOS)[number]) => `<g class="cb-cube" data-cell="${q.cell}"><path class="cb-side" d="M0 0L0.4 -0.4H${FRONT + 0.4}V${FRONT - 0.4 + 0}L${FRONT} ${FRONT}V0Z"/><rect class="cb-front" width="${FRONT}" height="${FRONT}" rx="0.12"/></g>`

  // Left text column of the explode state, the caption of the block, the three ways, the spec card.
  const left = `
    <g class="cb-left cb-values">${t(2, 30, 'Many input values', 'cb-lead cb-bold')}
      <g class="cb-row"><rect class="cb-mark" x="3" y="37.5" width="1.6" height="1.6" rx="0.3"/>${t(8, 39.4, 'equivalence classes', 'cb-body')}</g>
      <g class="cb-row"><rect class="cb-mark" x="3" y="45.5" width="1.6" height="1.6" rx="0.3"/>${t(8, 47.4, 'boundary testing', 'cb-body')}</g></g>
    <g class="cb-arrow"><path class="cb-run" d="M50 38H70"/><path class="cb-tip" d="M72 38l-2.6 -1.5v3z"/></g>
    <g class="cb-all-combos">${t(AREA.cx, 6, 'All combinations', 'cb-lead cb-mid')}</g>
    <g class="cb-explosion">${t(AREA.cx, 74, 'combinatorial explosion', 'cb-lead cb-bold cb-mid cb-accent')}</g>
    <g class="cb-mini-label">${t(22, 33, 'all combinations', 'cb-small cb-mid')}</g>`

  const WAYS = [['Random', 'selection'], ['Semantic', 'constraints'], ['Combinatorial', 'selection']]
  const CARD = { y: 6, h: 64, w: 34, x: (i: number) => 50 + i * 37 }
  const grid = (cx: number, cy: number, lit: (i: number, j: number) => boolean, zone = '') => {
    let s = zone
    for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) s += `<rect class="cb-cell ${lit(i, j) ? 'cb-cell-on' : ''}" x="${cx - 13.9 + i * 4.7}" y="${cy - 13.9 + j * 4.7}" width="3.7" height="3.7" rx="0.4"/>`
    return s
  }
  const RANDOM_ON = new Set(randomPicks(80).filter(([r, c]) => r < 6 && c < 6).slice(0, 6).map(([r, c]) => `${c},${r}`)) // drawn by the shared seeded generator
  const ZONES = [[0, 0, 6, 2], [0, 2, 3, 4], [3, 2, 3, 4]] // an illustrative grouping: three regions, one chosen in each
  const ZONE_ON = ['1,0', '1,4', '4,3']
  const ways = WAYS.map((w, i) => {
    const x = CARD.x(i), cx = x + CARD.w / 2, cy = 46
    const zoneOutline = i === 1 ? ZONES.map(([zx, zy, zw, zh]) => `<rect class="cb-zone" x="${cx - 14.4 + zx! * 4.7}" y="${cy - 14.4 + zy! * 4.7}" width="${zw! * 4.7}" height="${zh! * 4.7}" rx="0.8"/>`).join('') : ''
    const pic = i === 0 ? grid(cx, cy, (a, b) => RANDOM_ON.has(`${a},${b}`))
      : i === 1 ? grid(cx, cy, (a, b) => ZONE_ON.includes(`${a},${b}`), zoneOutline)
      : pairsPicture(cx, cy)
    return `<g class="cb-way cb-way-${i}"><rect class="cb-card" x="${x}" y="${CARD.y}" width="${CARD.w}" height="${CARD.h}" rx="1.6"/>
      ${w.map((l, n) => t(cx, CARD.y + 9 + n * 5.4, l, 'cb-lead cb-bold cb-mid')).join('')}
      <g class="cb-pic">${pic}</g></g>`
  }).join('')

  const SPEC = ['Given three values a, b, c,', 'compute all solutions of', 'ax² + bx + c = 0;', 'report an error if', 'all three are zero']
  const spec = `<g class="cb-spec"><rect class="cb-spec-card" x="0" y="0" width="42" height="30" rx="1.4"/><rect class="cb-spec-bar" x="0" y="1.4" width="0.9" height="27.2" rx="0.4"/>
    ${SPEC.map((l, i) => t(3.4, 6.6 + i * 5, l, `cb-spec-line ${i === 2 ? 'cb-spec-eq' : ''} ${i > 2 ? 'cb-accent' : ''}`)).join('')}</g>`

  // The sample's text: the values, the product, and the axes of the block.
  const b = BIG
  const ax0 = b.x0, ay0 = b.y0 + b.w, axEnd = b.x0 + b.w
  const axes = `
    <g class="cb-axes">
      ${t(ax0, ay0 + 5, '−3', 'cb-small cb-mid')}${t(axEnd, ay0 + 5, '3', 'cb-small cb-mid')}${t((ax0 + axEnd) / 2, ay0 + 5, 'a', 'cb-body cb-mid')}
      ${t(b.x0 - 2.2, ay0 - 0.2, '−3', 'cb-small cb-end')}${t(b.x0 - 2.2, b.y0 + 2.6, '3', 'cb-small cb-end')}${t(b.x0 - 2.2, (b.y0 + ay0) / 2 + 1, 'b', 'cb-body cb-end')}
      ${t(axEnd + 2.6, ay0 + 2, '−3', 'cb-small')}${t(axEnd + 6 * b.dx + 2.4, ay0 - 6 * b.dy + 1.6, '3', 'cb-small')}${t(axEnd + 3 * b.dx + 3.6, ay0 - 3 * b.dy + 3.4, 'c', 'cb-body')}
    </g>`
  const product = `
    <g class="cb-sample"><g class="cb-sample-1">${t(2, 42, 'a, b, c from −3 to 3', 'cb-body')}</g>
      <g class="cb-sample-2">${t(2, 50, Array(3).fill(VALUES.length).join(' × '), 'cb-lead')}</g>
      <g class="cb-sample-3"><text x="2" y="62"><tspan class="cb-big">${COMBOS.length}</tspan><tspan class="cb-body" dx="1.2">combinations</tspan></text></g></g>`

  // The table.
  const COLS = ['Two solutions', 'One solution', 'No solution']
  const ROWS = [['Linear', 'equation'], ['(Truly)', 'quadratic', 'equation'], ['Invalid', 'input']]
  const totalH = TABLE.headh + TABLE.rowh.reduce((s, h) => s + h, 0)
  const table = `
    <g class="cb-table">
      <rect class="cb-tint" x="${TABLE.x}" y="${TABLE.y}" width="${TABLE.head + 3 * TABLE.colw}" height="${TABLE.headh}"/>
      <rect class="cb-tint" x="${TABLE.x}" y="${TABLE.y + TABLE.headh}" width="${TABLE.head}" height="${totalH - TABLE.headh}"/>
      ${COLS.map((c, i) => t(colX(i) + TABLE.colw / 2, TABLE.y + 4.2, c, 'cb-small cb-bold cb-mid')).join('')}
      ${ROWS.map((lines, r) => lines.map((l, n) => t(TABLE.x + TABLE.head / 2, rowY(r) + TABLE.rowh[r]! / 2 + 1 + (n - (lines.length - 1) / 2) * 3.6, l, 'cb-small cb-bold cb-mid')).join('')).join('')}
      <path class="cb-line" d="${[`M${TABLE.x} ${TABLE.y}H${TABLE.x + TABLE.head + 3 * TABLE.colw}V${TABLE.y + totalH}H${TABLE.x}Z`,
        ...[1, 2].map(r => `M${TABLE.x} ${rowY(r)}H${TABLE.x + TABLE.head + 3 * TABLE.colw}`), `M${TABLE.x} ${rowY(0)}H${TABLE.x + TABLE.head + 3 * TABLE.colw}`,
        `M${TABLE.x + TABLE.head} ${TABLE.y}V${TABLE.y + totalH}`,
        ...[1, 2].map(c => `M${colX(c)} ${TABLE.y}V${rowY(2)}`)].join('')}"/>
    </g>`
  const conds = CELLS.filter(c => c.cond.length).map(c => {
    const bx = cellBox(c), one = c.row === 2
    return `<g class="cb-cond">${c.cond.map((l, n) => t(one ? bx.x + bx.w / 2 + 6 : bx.x + 1.6, one ? bx.y + bx.h / 2 + 1 : bx.y + 3.6 + n * 3.5, l, 'cb-small' + (one ? ' cb-mid' : ''))).join('')}</g>`
  }).join('')
  const counts = CELLS.map(c => {
    const bx = cellBox(c), y = c.row === 2 ? bx.y + bx.h / 2 + 1.5 : bx.y + 5.8
    const x = c.row === 2 ? bx.x + bx.w - 2 : bx.x + bx.w - 1.6
    return `<text class="cb-num cb-count-${c.id} ${COUNTS[c.id] === 0 ? 'cb-muted' : 'cb-accent'}" x="${x}" y="${y}">0</text>`
  }).join('')
  const filled = CELLS.filter(c => COUNTS[c.id]! > 0).length // one test for each cell that holds combinations
  const parts = ['invalid', 'linear-one', 'linear-none', 'quad-two', 'quad-one', 'quad-none', 'linear-two'].map(id => COUNTS[id]!)
  const total = `
    <g class="cb-total">${t(2, 67.6, parts.slice(0, 4).join(' + '), 'cb-small')}${t(2, 71.6, `+ ${parts.slice(4).join(' + ')} = ${parts.reduce((a, n) => a + n, 0)}`, 'cb-small')}</g>
    <g class="cb-cells-tests">${t(2, 75.2, `${filled} cells, ${filled} tests`, 'cb-small')}</g>`

  root.innerHTML = `
    <style>
      .cb { display: block; width: 100%; height: 100%; max-width: none; font-family: var(--pm-font-sans); font-variant-numeric: tabular-nums; }
      .cb text { fill: ${ROLE.ink}; }
      .cb .cb-small { font-size: ${TYPE.small}px; }
      .cb .cb-body { font-size: ${TYPE.body}px; }
      .cb .cb-lead { font-size: ${TYPE.lead}px; }
      .cb .cb-big { font-size: ${TYPE.big}px; font-weight: 600; fill: ${ROLE.ink}; }
      .cb .cb-bold { font-weight: 600; }
      .cb .cb-mid { text-anchor: middle; }
      .cb .cb-end { text-anchor: end; }
      .cb .cb-accent { fill: ${ROLE.chosen}; }
      .cb .cb-muted { fill: ${ROLE.muted}; }
      .cb .cb-num { font-size: ${TYPE.lead}px; font-weight: 600; text-anchor: end; }
      .cb-front { fill: ${ROLE.surface}; stroke: ${ROLE.input}; stroke-width: 0.12; }
      .cb-side { fill: ${ROLE.input}; }
      .cb-mark { fill: ${ROLE.ink}; }
      .cb-run { fill: none; stroke: ${ROLE.muted}; stroke-width: 0.5; }
      .cb-tip { fill: ${ROLE.muted}; }
      .cb-card { fill: ${ROLE.sunk}; stroke: ${ROLE.input}; stroke-width: 0.25; }
      .cb-cell { fill: ${ROLE.surface}; stroke: ${ROLE.input}; stroke-width: 0.25; }
      .cb-cell-on { fill: ${ROLE.chosen}; stroke: ${ROLE.chosen}; }
      .cb-zone { fill: none; stroke: ${ROLE.ink}; stroke-width: 0.5; }
      .cb-pline { fill: none; stroke: ${ROLE.chosen}; stroke-width: 0.5; }
      .cb-pdot { fill: ${ROLE.surface}; stroke: ${ROLE.ink}; stroke-width: 0.4; }
      .cb-spec-card { fill: ${ROLE.sunk}; stroke: ${ROLE.input}; stroke-width: 0.25; }
      .cb-spec-bar { fill: ${ROLE.chosen}; }
      .cb .cb-spec-line { font-size: ${TYPE.body}px; }
      .cb .cb-spec-eq { font-weight: 600; }
      .cb-line { fill: none; stroke: ${ROLE.input}; stroke-width: 0.3; }
      .cb-tint { fill: ${ROLE.sunk}; }
    </style>
    <svg class="cb" viewBox="0 0 160 76" aria-hidden="true">
      ${group('cb-tables', table)}${group('cb-conds', conds)}
      ${left}${ways}${spec}${product}${total}${axes}
      <g class="cb-cubes">${order.map(cube).join('')}</g>
      ${counts}
    </svg>`

  const q = (s: string) => [...root.querySelectorAll<SVGElement>(s)]
  const T = (k: number, f: number) => (at(k) + f * durations[k]!) / 1000
  const D = (k: number, f: number) => Math.min(0.9, f * durations[k]! / 1000)
  const tl = gsap.timeline()
  const cubes = q('.cb-cube')
  const big = order.map(c => BIG.pose(c.i, c.j, c.k))
  const mini = order.map(c => MINI.pose(c.i, c.j, c.k))
  const pile = order.map(c => slotOf.get(c)!)
  const rank = order.map(c => c.i + c.j + c.k) // 0..18, for the growth of the block

  gsap.set(q('.cb-values > *, .cb-values .cb-row, .cb-arrow, .cb-all-combos, .cb-explosion, .cb-mini-label, .cb-way, .cb-axes, .cb-sample-1, .cb-sample-2, .cb-sample-3, .cb-total, .cb-cells-tests, .cb-table, .cb-cond, .cb-tint'), { opacity: 0 })
  gsap.set(q('.cb-tables, .cb-conds'), { opacity: 1 })
  gsap.set(q('.cb-spec, .cb-spec-line'), { opacity: 0 })
  gsap.set(q('.cb-run'), { drawSVG: '0%' })
  gsap.set(q('.cb-num'), { opacity: 0 })
  // Cubes are placed by transform: x, y and scale about the origin.
  cubes.forEach((c, n) => gsap.set(c, { svgOrigin: '0 0', x: big[n]!.x + big[n]!.s * FRONT * 0.4, y: big[n]!.y + big[n]!.s * FRONT * 0.4, scale: 0.2, opacity: 0 }))
  gsap.set(q('.cb-spec'), { svgOrigin: '0 0', x: 66.2, y: 11, scale: 1.8 })

  const show = (s: string, k: number, f: number, from: { x?: number, y?: number } = {}, d = 0.12) =>
    tl.fromTo(q(s), { opacity: 0, ...from }, { opacity: 1, x: 0, y: 0, duration: D(k, d), ease: 'power2.out', immediateRender: false }, T(k, f))
  const hide = (s: string, k: number, f: number, d = 0.1) => tl.to(q(s), { opacity: 0, duration: D(k, d), ease: 'power1.in' }, T(k, f))
  const count = (el: Element, to: number, k: number, f: number, d: number) =>
    tl.fromTo(el, { textContent: 0 }, { textContent: to, snap: { textContent: 1 }, duration: d, ease: 'none', immediateRender: false }, T(k, f))

  // 0 explode: the two kinds of values, then every combination of them grows into a block.
  show('.cb-values text', 0, 0.02, { x: -2 })
  q('.cb-values .cb-row').forEach((el, i) => tl.fromTo(el, { opacity: 0, x: -2 }, { opacity: 1, x: 0, duration: D(0, 0.12), ease: 'power2.out', immediateRender: false }, T(0, 0.12 + 0.08 * i)))
  gsap.set(q('.cb-tip'), { opacity: 0 })
  tl.set(q('.cb-arrow'), { opacity: 1 }, T(0, 0.26))
  tl.to(q('.cb-tip'), { opacity: 1, duration: D(0, 0.03) }, T(0, 0.37))
  tl.to(q('.cb-run'), { drawSVG: '100%', duration: D(0, 0.1) }, T(0, 0.28))
  tl.to(q('.cb-all-combos'), { opacity: 1, duration: D(0, 0.1) }, T(0, 0.3))
  cubes.forEach((c, n) => {
    const d = D(0, 0.2)
    tl.fromTo(c, { opacity: 0, scale: 0.2, x: big[n]!.x + big[n]!.s * FRONT * 0.4, y: big[n]!.y + big[n]!.s * FRONT * 0.4 }, { opacity: 1, scale: big[n]!.s, x: big[n]!.x, y: big[n]!.y, duration: d, ease: 'power2.out', immediateRender: false }, T(0, 0.34 + 0.46 * rank[n]! / 18))
  })
  show('.cb-explosion', 0, 0.86, { y: 1.5 }, 0.12)

  // 1 reduce: the block shrinks to the left; three ways appear.
  hide('.cb-values, .cb-arrow, .cb-all-combos, .cb-explosion', 1, 0)
  cubes.forEach((c, n) => tl.to(c, { x: mini[n]!.x, y: mini[n]!.y, scale: mini[n]!.s, duration: D(1, 0.3), ease: 'power2.inOut' }, T(1, 0.02)))
  show('.cb-mini-label', 1, 0.32, {}, 0.1)
  ;[0, 1, 2].forEach(i => show(`.cb-way-${i}`, 1, 0.34 + 0.18 * i, { y: 2 }, 0.18))
  tl.to(q('.cb-way-1 .cb-card'), { stroke: color('accent'), strokeWidth: 0.7, autoRound: false, duration: D(1, 0.08) }, T(1, 0.91))
  gsap.set(q('.cb-pline'), { drawSVG: '0%' })
  tl.to(q('.cb-pline'), { drawSVG: '100%', duration: D(1, 0.1), stagger: D(1, 0.03), ease: 'power1.inOut' }, T(1, 0.72))

  // 2 spec: the chosen way opens into the specification.
  hide('.cb-way-0, .cb-way-2', 2, 0.02)
  hide('.cb-way-1', 2, 0.1)
  const wayX = CARD.x(1) + CARD.w / 2
  const scaleAtCard = CARD.w / 42
  tl.fromTo(q('.cb-spec'), { opacity: 0, x: wayX - 21 * scaleAtCard, y: 38 - 15 * scaleAtCard, scale: scaleAtCard }, { opacity: 1, x: 66.2, y: 11, scale: 1.8, duration: D(2, 0.34), ease: 'power3.inOut', immediateRender: false }, T(2, 0.12))
  q('.cb-spec-line').forEach((line, i) => tl.fromTo(line, { opacity: 0 }, { opacity: 1, duration: D(2, 0.08), immediateRender: false }, T(2, 0.4 + 0.1 * i)))

  // 3 sample: the block returns at full size, labelled; the specification moves to the left column.
  hide('.cb-mini-label', 3, 0)
  // It slides right at its small size, under the card, and grows in place.
  const slide = BIG.x0 + (BIG.w + 6 * BIG.dx) / 2 - MINI.x0 - (MINI.w + 6 * MINI.dx) / 2
  cubes.forEach((c, n) => {
    tl.to(c, { x: mini[n]!.x + slide, duration: D(3, 0.18), ease: 'power2.inOut' }, T(3, 0.26))
    tl.to(c, { x: big[n]!.x, y: big[n]!.y, scale: big[n]!.s, duration: D(3, 0.2), ease: 'power2.inOut' }, T(3, 0.46))
  })
  tl.to(q('.cb-spec'), { y: 4, scale: 1, duration: D(3, 0.24), ease: 'power3.out' }, T(3, 0.02))
  tl.to(q('.cb-spec'), { x: LEFT.x, duration: D(3, 0.24), ease: 'power2.inOut' }, T(3, 0.02))
  show('.cb-axes', 3, 0.68, {}, 0.08)
  show('.cb-sample-1', 3, 0.72, { x: -2 }, 0.08)
  show('.cb-sample-2', 3, 0.79, { x: -2 }, 0.08)
  show('.cb-sample-3', 3, 0.87, { x: -2 }, 0.08)

  // 4 table: the table draws, its conditions appear, and every cube falls into the cell the rule gives it.
  const k4 = 4
  hide('.cb-axes', k4, 0)
  tl.to(q('.cb-table, .cb-tint'), { opacity: 1, duration: D(k4, 0.1) }, T(k4, 0.04))
  tl.to(q('.cb-cond'), { opacity: 1, duration: D(k4, 0.08), stagger: D(k4, 0.015) }, T(k4, 0.12))
  const order4 = CELLS.map(c => c.id)
  const flightD = D(k4, 0.28)
  const seq = order.map((_, n) => n).sort((m, n) => {
    const dm = order4.indexOf(order[m]!.cell), dn = order4.indexOf(order[n]!.cell)
    return dm - dn || m - n
  })
  const span = D(k4, 0.5)
  seq.forEach((n, r) => {
    const c = cubes[n]!, start = T(k4, 0.2) + span * r / COMBOS.length
    const tone = TONE[order[n]!.cell]!
    // It is carried over its cell, takes the cell's colour, and drops into the pile.
    const hover = cellBox(byCell.get(order[n]!.cell)!).y + 0.6
    tl.to(c, { x: pile[n]!.x, y: hover, scale: pile[n]!.s, duration: flightD * 0.5, ease: 'power2.inOut' }, start)
    tl.to(c, { y: pile[n]!.y, duration: flightD * 0.5, ease: 'power2.in' }, start + flightD * 0.5)
    tl.to(c.querySelector('.cb-front')!, { fill: color(`category-${tone}-soft`), stroke: color(`category-${tone}`), duration: flightD * 0.4, ease: 'none' }, start)
    tl.to(c.querySelector('.cb-side')!, { fill: color(`category-${tone}`), duration: flightD * 0.4, ease: 'none' }, start)
  })

  // 5 counts: the number of cubes in each cell, and their sum.
  const k5 = 5
  tl.to(q('.cb-num'), { opacity: 1, duration: D(k5, 0.08), stagger: D(k5, 0.02) }, T(k5, 0.02))
  CELLS.forEach((c, i) => count(root.querySelector(`.cb-count-${c.id}`)!, COUNTS[c.id]!, k5, 0.04 + 0.1 * i, D(k5, 0.25)))
  show('.cb-total', k5, 0.82, { y: 1 }, 0.12)
  show('.cb-cells-tests', k5, 0.94, { y: 1 }, 0.06) // last, after the sum has arrived
  return tl

  function pairsPicture(cx: number, cy: number) {
    const xs = [-11, 0, 11].map(d => cx + d), ys = [-8, 8].map(d => cy + d)
    const rowsP = [[0, 0, 0], [0, 1, 1], [1, 0, 1], [1, 1, 0]]
    const lines = rowsP.map(r => `<path class="cb-pline" d="M${xs.map((x, i) => `${x} ${ys[r[i]!]}`).join('L')}"/>`).join('')
    const dots = xs.flatMap(x => ys.map(y => `<circle class="cb-pdot" cx="${x}" cy="${y}" r="1.7"/>`)).join('')
    return lines + dots
  }
})
