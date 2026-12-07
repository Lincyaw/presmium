import { gsapScene } from '@lincyaw/addon-motion/scene'
import { ROLE, TYPE, esc } from './kit.ts'

// The concolic sheet of the running examples: the program at left; concrete state, symbolic state and path condition
// in three columns; a Solve box below them. One layout for concolic-runs, concretization, missed-errors, heap-input
// and heap-cycle, so that the same kind of value always sits in the same place.
// A page declares its items (SVG groups) and, per state, which items show and from which fraction of the state they
// enter. Items that leave fade first; a highlight walks the code lines of the state; carriers fly a solution into the
// concrete column. Every state's rest frame is the end of its stretch of the one timeline.

export const COL = [
  { x: 70, w: 26, title: 'Concrete state', tone: 'concrete' },
  { x: 98, w: 30, title: 'Symbolic state', tone: 'symbolic' },
  { x: 130, w: 28, title: 'Path condition', tone: 'ink' },
] as const
const CARD = { y: 9, h: 41 }
export const rowY = (i: number) => 15.8 + i * 6.2
export const SOLVE = { x: 70, y: 52, w: 88 }

const t = (x: number, y: number, s: string, cls = '', size: number = TYPE.body) => `<text x="${x}" y="${y}" class="${cls}" font-size="${size}">${esc(s)}</text>`

/** A value in a column; `size` is smaller for long expressions. */
export const val = (col: number, row: number, s: string, cls = '', size: number = TYPE.body) => t(COL[col]!.x + 2, rowY(row), s, `sh-code ${cls}`, size)

/** A heap cell `[data | next]` with its pointer `p →`; `next` is a word or 'self' for a pointer back to the cell. */
export const cell = (x: number, y: number, data: string, next: string, label = 'p') => {
  const w = 8, h = 6
  const loop = next === 'self'
    ? `<path class="sh-loop" d="M${x + w * 1.5} ${y}C${x + w * 1.5} ${y - 5} ${x + w * .5} ${y - 5} ${x + w * .5 + 1} ${y - .6}"/><path class="sh-loop-head" d="M${x + w * .5 + 1.1} ${y - .2}l-1.5 -1.9l2.4 -.5z"/>`
    : t(x + w * 1.5, y + 4.3, next, 'sh-code sh-mid sh-concrete', TYPE.small)
  return `<g>${t(x - 7.4, y + 4.4, label, 'sh-code', TYPE.small)}<path class="sh-ptr" d="M${x - 5} ${y + 3}H${x - .8}"/><path class="sh-ptr-head" d="M${x - .2} ${y + 3}l-1.6 -1v2z"/>
    <rect class="sh-cell" x="${x}" y="${y}" width="${w * 2}" height="${h}" rx=".6"/><path class="sh-cell-mid" d="M${x + w} ${y}v${h}"/>
    ${t(x + w / 2, y + 4.4, data, 'sh-code sh-mid sh-concrete', TYPE.small)}${loop}</g>`
}

/** Where the text of Solve-box line `i` starts, and the x of character `n` in it (body-size monospace). */
export const solveLine = (i: number) => ({ x: SOLVE.x + 17, y: SOLVE.y + 6.4 + i * 6.4 })
export const charX = (n: number) => SOLVE.x + 17 + n * TYPE.body * .6
/** A piece of text that can fly: drawn at (x, y), marked as moving over other text on purpose. */
export const piece = (x: number, y: number, s: string, cls = '') => `<g data-behind="">${t(x, y, s, `sh-code ${cls}`)}</g>`

/** The Solve box frame for `n` lines, and one line of it: a bold label and the text after it. */
export const solveFrame = (n: number, tone: 'warn' | 'danger' | 'ok' = 'warn') => `<rect class="sh-solve-box sh-solve-${tone}" x="${SOLVE.x}" y="${SOLVE.y}" width="${SOLVE.w}" height="${n * 6.4 + 3.6}" rx="1.6"/>`
export const solveText = (i: number, label: string, s: string, cls = '') => `${label ? t(SOLVE.x + 2.5, SOLVE.y + 6.4 + i * 6.4, label, 'sh-bold', TYPE.small) : ''}${s ? t(SOLVE.x + 17, SOLVE.y + 6.4 + i * 6.4, s, `sh-code ${cls}`) : ''}`
/** A whole Solve box: `lines` are [label, text, class] rows. */
export const solveBox = (lines: [string, string, string?][], tone: 'warn' | 'danger' | 'ok' = 'warn') => solveFrame(lines.length, tone) + lines.map(([label, s, cls], i) => solveText(i, label, s, cls)).join('')

export interface SheetState {
  /** Items shown at rest, each with the fraction of the state at which it enters. */
  show: Record<string, number>
  /** Code lines the highlight visits in order; it rests on the last. */
  walk: number[]
  /** When the highlight walks. */
  walkAt?: number
  tone?: 'accent' | 'danger'
  /** Items that leave later than the start of the state, at these fractions. */
  leave?: Record<string, number>
  /** Carriers: an item that appears at `from`, moves by (dx, dy) and fades at the end. */
  fly?: { id: string, at: number, dx: number, dy: number }[]
}
export interface Sheet { name: string, code: string[], lh: number, items: Record<string, string>, states: SheetState[], extra?: string }

export const sheetScene = (sheet: Sheet) => gsapScene(({ root, gsap, at, durations, color }) => {
  const { code, lh, items, states } = sheet
  const C = { x: 2, y: 5, w: 64 }
  const base = (i: number) => C.y + 6 + i * lh
  const h = code.length * lh + 4.5
  const lines = code.map((s, i) => t(C.x + 4, base(i), s, `sh-code sh-line sh-line-${i}${s.includes('ERROR') || s.includes('COVER_ME') ? ' sh-danger' : ''}`)).join('')
  const columns = COL.map(c => `<rect class="sh-card" x="${c.x}" y="${CARD.y}" width="${c.w}" height="${CARD.h}" rx="1.4"/>${t(c.x + 1, 6.4, c.title, `sh-bold sh-${c.tone}`, TYPE.small)}`).join('')
  const ids = Object.keys(items)
  root.innerHTML = `<style>
    .sh{display:block;width:100%;height:100%;max-width:none;font-family:var(--pm-font-sans);font-variant-numeric:tabular-nums}
    .sh text{fill:${ROLE.ink}} .sh .sh-code{font-family:var(--pm-font-mono);white-space:pre}
    .sh .sh-bold{font-weight:600} .sh .sh-mid{text-anchor:middle} .sh .sh-muted{fill:${ROLE.muted}}
    .sh .sh-concrete{fill:${ROLE.concrete}} .sh .sh-symbolic{fill:${ROLE.symbolic}} .sh .sh-accent{fill:${ROLE.current}}
    .sh .sh-danger{fill:${ROLE.error}} .sh .sh-ok{fill:${ROLE.pass}} .sh .sh-warn{fill:${ROLE.warning}}
    .sh-panel{fill:${ROLE.surface};stroke:${ROLE.line};stroke-width:.3}
    .sh-card{fill:${ROLE.sunk}}
    .sh-hl rect{fill:var(--pm-color-accent-soft)} .sh-hl .sh-bar{fill:${ROLE.current}}
    .sh-solve-box{stroke-width:.35} .sh-solve-warn{fill:var(--pm-color-warn-soft);stroke:${ROLE.warning}}
    .sh-solve-danger{fill:var(--pm-color-danger-soft);stroke:${ROLE.error}} .sh-solve-ok{fill:var(--pm-color-ok-soft);stroke:${ROLE.pass}}
    .sh-cell{fill:${ROLE.surface};stroke:${ROLE.concrete};stroke-width:.35} .sh-cell-mid{stroke:${ROLE.concrete};stroke-width:.3}
    .sh-ptr,.sh-loop{fill:none;stroke:${ROLE.concrete};stroke-width:.4} .sh-ptr-head,.sh-loop-head{fill:${ROLE.concrete}}
    .sh-tag rect{fill:var(--pm-color-danger-soft);stroke:${ROLE.error};stroke-width:.35} .sh-tag .sh-tag-ok{fill:var(--pm-color-ok-soft);stroke:${ROLE.pass}}
  </style><svg class="sh" viewBox="0 0 160 76" role="img" aria-label="${sheet.name.replaceAll('-', ' ')}">
    <rect class="sh-panel" x="${C.x}" y="${C.y}" width="${C.w}" height="${h}" rx="1.6"/>
    <g class="sh-hl"><rect x="${C.x + .8}" y="${base(0) - 4.1}" width="${C.w - 1.6}" height="5.6" rx=".6"/><rect class="sh-bar" x="${C.x + .8}" y="${base(0) - 4.1}" width=".9" height="5.6" rx=".3"/></g>
    ${lines}${columns}${sheet.extra ?? ''}
    ${ids.map(id => `<g class="sh-item" data-item="${id}">${items[id]}</g>`).join('')}
  </svg>`
  const q = (s: string) => [...root.querySelectorAll<SVGElement>(s)]
  const item = (id: string) => q(`[data-item="${id}"]`)
  const T = (k: number, f: number) => (at(k) + f * durations[k]!) / 1000
  const tl = gsap.timeline()
  const shown = (k: number) => new Set(Object.keys(states[k]!.show))
  // Nothing shows before its state: the first state's items enter at their fractions too.
  gsap.set(q('.sh-item'), { opacity: 0 })
  const hlY = (line: number) => base(line) - base(0)
  gsap.set(q('.sh-hl'), { y: hlY(states[0]!.walk[0] ?? 0), opacity: states[0]!.walk.length ? 1 : 0 })
  let line = states[0]!.walk[0] ?? 0
  let tone = 'accent'
  states.forEach((s, k) => {
    const before = k ? shown(k - 1) : new Set<string>()
    const now = shown(k)
    const flying = new Set((s.fly ?? []).map(f => f.id))
    const leaving = [...before].filter(id => !now.has(id) && !flying.has(id))
    for (const id of leaving) tl.to(item(id), { opacity: 0, duration: .3 }, T(k, s.leave?.[id] ?? .02))
    // The highlight walks the lines in order: one line per beat, so the reader sees the path.
    const walkAt = s.walkAt ?? .1
    // One line per beat, at most .13 of the state apart, and done (tone included) by .9 of the state.
    const beat = s.walk.length > 1 ? Math.min(.13, (.78 - walkAt) / (s.walk.length - 1)) : .13
    const want = s.tone ?? 'accent'
    s.walk.forEach((target, i) => {
      if (k === 0 && i === 0) return
      if (target === line && !(i === s.walk.length - 1 && want !== tone)) return
      tl.to(q('.sh-hl'), { y: hlY(target), opacity: 1, duration: .4, ease: 'power2.inOut' }, T(k, walkAt + i * beat))
      line = target
    })
    if (want !== tone) {
      const last = walkAt + Math.max(0, s.walk.length - 1) * beat + .06
      tl.to(q('.sh-hl rect:first-child'), { fill: color(want === 'danger' ? 'danger-soft' : 'accent-soft'), duration: .4 }, T(k, last))
      tl.to(q('.sh-hl .sh-bar'), { fill: color(want === 'danger' ? 'danger' : 'accent'), duration: .4 }, T(k, last))
      tone = want
    }
    for (const id of now) if (!before.has(id)) tl.fromTo(item(id), { opacity: 0, y: 1.2 }, { opacity: 1, y: 0, duration: .4, immediateRender: false }, T(k, s.show[id]!))
    for (const f of s.fly ?? []) {
      tl.set(item(f.id), { opacity: 1, x: 0, y: 0 }, T(k, f.at))
      tl.to(item(f.id), { x: f.dx, y: f.dy, duration: .8, ease: 'power2.inOut' }, T(k, f.at))
      tl.to(item(f.id), { opacity: 0, duration: .2 }, T(k, f.at) + .8)
    }
  })
  return tl
})

/** A danger tag under the code panel, such as ERROR or a false negative. */
export const tag = (s: string, y = 63, x = 10, w = 48, tone: 'danger' | 'ok' = 'danger') => `<g class="sh-tag"><rect class="sh-tag-${tone}" x="${x}" y="${y}" width="${w}" height="10" rx="1.6"/>${t(x + w / 2, y + 7, s, `sh-bold sh-mid sh-${tone}`, TYPE.lead)}</g>`
