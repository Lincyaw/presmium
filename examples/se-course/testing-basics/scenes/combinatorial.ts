import { gsapScene } from '@lincyaw/addon-motion/scene'
import { randomPicks } from './space.ts'
import { clicks } from './clicks.ts'
import { ROLE, TYPE } from './theme.ts'

// Page 13, `combinatorial`: constraints prune the combinations. The 343 combinations of a, b, c from -3 to 3 are small
// cubes; they form a block, and the rule sorts them into the cells of the table. The same cubes stay on the page in
// every state and move (they never fade out for a copy).

/** A cell of the table: a row and a column of the slide's table, or the invalid row. */
export interface Cell { id: string, row: number, col: number, cond: string[] }
export const CELLS: Cell[] = [
  { id: 'linear-two', row: 0, col: 0, cond: [] },
  { id: 'linear-one', row: 0, col: 1, cond: ['b ≠ 0'] },
  { id: 'linear-none', row: 0, col: 2, cond: ['b = 0', 'c ≠ 0'] },
  { id: 'quad-two', row: 1, col: 0, cond: ['b² − 4ac > 0'] },
  { id: 'quad-one', row: 1, col: 1, cond: ['b² − 4ac = 0'] },
  { id: 'quad-none', row: 1, col: 2, cond: ['b² − 4ac < 0'] },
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
const LEFT = { x: 2, y: 4 }
const AREA = { cx: 104 }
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
const MINI = block(137, 42, 1.6)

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

export default gsapScene(ctx => {
  const { root, gsap, color } = ctx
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
    <g class="cb-mini-label">${t(137, 21, 'All combinations', 'cb-body cb-mid')}</g>`

  const WAYS = [['Random', 'selection'], ['Semantic', 'constraints'], ['Combinatorial', 'selection']]
  const CARD = { y: 6, h: 64, w: 34, x: (i: number) => 2 + i * 37 }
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

  const SPEC = ['Find the real roots of', 'ax² + bx + c = 0', '', 'Report an error for', 'a = b = c = 0']
  const spec = `<g class="cb-spec"><rect class="cb-spec-card" x="0" y="0" width="42" height="30" rx="1.4"/>
    ${SPEC.map((l, i) => t(3.4, 6.6 + i * 5, l, `cb-spec-line ${i === 1 ? 'cb-spec-eq' : ''} ${i > 2 ? 'cb-accent' : ''}`)).join('')}</g>`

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
    <g class="cb-sample"><g class="cb-sample-1">${t(2, 42, 'Integers from −3 to 3', 'cb-body')}</g>
      <g class="cb-sample-2">${t(2, 50, Array(3).fill(VALUES.length).join(' × '), 'cb-lead')}</g>
      <g class="cb-sample-3"><text x="2" y="62"><tspan class="cb-big">${COMBOS.length}</tspan><tspan class="cb-body" dx="1.2">combinations</tspan></text></g></g>`

  // The table.
  const COLS = ['Two solutions', 'One solution', 'No solution']
  const ROWS = [['a = 0'], ['a ≠ 0'], ['Invalid', 'input']]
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
    const bx = cellBox(c), y = c.row === 2 ? bx.y + bx.h / 2 + 1.5 : bx.y + 5.0
    const x = c.row === 2 ? bx.x + bx.w - 2 : bx.x + bx.w - 1.6
    return `<text class="cb-num cb-count-${c.id} ${COUNTS[c.id] === 0 ? 'cb-muted' : 'cb-accent'}" x="${x}" y="${y}">${COUNTS[c.id]}</text>`
  }).join('')
  const filled = CELLS.filter(c => COUNTS[c.id]! > 0).length // one test for each cell that holds combinations
  const total = `<g class="cb-total">${t(2, 71, `${filled} nonempty groups`, 'cb-lead cb-bold cb-accent')}</g>`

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
      .cb .cb-spec-line { font-size: ${TYPE.body}px; }
      .cb .cb-spec-eq { font-weight: 600; }
      .cb-line { fill: none; stroke: ${ROLE.input}; stroke-width: 0.3; }
      .cb-tint { fill: ${ROLE.sunk}; }
    </style>
    <svg class="cb" viewBox="0 0 160 76" aria-hidden="true">
      ${table}
      ${left}${ways}${spec}${product}${total}${axes}
      <g class="cb-cubes">${order.map(cube).join('')}</g>
      ${conds}${counts}
    </svg>`

  const { tl, q, show, hide, move, swap } = clicks(ctx)
  const cubes = q('.cb-cube')
  const place = (k: number, pose: (n: number) => Pose) => {
    cubes.forEach((cube, n) => {
      const { x, y, s } = pose(n)
      if (k === 0) gsap.set(cube, { svgOrigin: '0 0', x, y, scale: s })
      else tl.to(cube, { x, y, scale: s, duration: ctx.durations[k]! / 1000, ease: 'power2.inOut' }, ctx.at(k) / 1000)
    })
  }
  const blockPose = (b: typeof BIG) => (n: number) => {
    const { i, j, k } = order[n]!
    return b.pose(i, j, k)
  }
  place(0, blockPose(BIG))
  place(1, blockPose(MINI))
  swap(1, '.cb-values, .cb-arrow, .cb-all-combos, .cb-explosion', '.cb-mini-label, .cb-way')
  gsap.set(q('.cb-way-1 .cb-card'), { stroke: color('accent'), strokeWidth: 0.7, autoRound: false })
  const focus = { x: 16, y: 11, scale: 1.5 }
  gsap.set(q('.cb-spec'), { svgOrigin: '0 0', ...focus })
  swap(2, '.cb-way', '.cb-spec')
  // Keep the sample below the card's moving bottom edge, including on reverse.
  gsap.set(q('.cb-sample'), { y: focus.y - LEFT.y + 30 * (focus.scale - 1) })
  move(3, '.cb-sample', { y: 0 })
  move(3, '.cb-spec', { ...LEFT, scale: 1 })
  place(3, blockPose(BIG))
  swap(3, '.cb-mini-label', '.cb-sample, .cb-axes')
  place(4, n => slotOf.get(order[n]!)!)
  hide(4, '.cb-axes')
  show(4, '.cb-table, .cb-cond')
  for (const [id, tone] of Object.entries(TONE)) {
    const group = `.cb-cube[data-cell="${id}"]`
    move(4, `${group} .cb-front`, { fill: color(`category-${tone}-soft`), stroke: color(`category-${tone}`) })
    move(4, `${group} .cb-side`, { fill: color(`category-${tone}`) })
  }
  show(5, '.cb-num, .cb-total')
  return tl

  function pairsPicture(cx: number, cy: number) {
    const xs = [-11, 0, 11].map(d => cx + d), ys = [-8, 8].map(d => cy + d)
    const rowsP = [[0, 0, 0], [0, 1, 1], [1, 0, 1], [1, 1, 0]]
    const lines = rowsP.map(r => `<path class="cb-pline" d="M${xs.map((x, i) => `${x} ${ys[r[i]!]}`).join('L')}"/>`).join('')
    const dots = xs.flatMap(x => ys.map(y => `<circle class="cb-pdot" cx="${x}" cy="${y}" r="1.7"/>`)).join('')
    return lines + dots
  }
})
