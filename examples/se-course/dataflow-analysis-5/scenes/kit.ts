import type { gsapScene } from '@lincyaw/addon-motion/scene'

// Shared look of this lecture's scenes. viewBox 160 × 76; 1 unit ≈ 5.36 slide pixels; nothing read is below TYPE.small.
export const TYPE = { small: 2.9, body: 3.4, lead: 4.5, big: 7.5 }
/** One colour, one meaning; always through design tokens. */
export const ROLE = {
  ink: 'var(--pm-color-ink)', muted: 'var(--pm-color-muted)', line: 'var(--pm-color-line-strong)', faint: 'var(--pm-color-line)',
  surface: 'var(--pm-color-surface)', sunk: 'var(--pm-color-sunk)',
  accent: 'var(--pm-color-accent)', accentSoft: 'var(--pm-color-accent-soft)',
  first: 'var(--pm-color-category-1)', firstSoft: 'var(--pm-color-category-1-soft)',
  second: 'var(--pm-color-category-2)', secondSoft: 'var(--pm-color-category-2-soft)',
  compare: 'var(--pm-color-category-3)', compareSoft: 'var(--pm-color-category-3-soft)',
  ok: 'var(--pm-color-ok)', okSoft: 'var(--pm-color-ok-soft)',
  warn: 'var(--pm-color-warn)', warnSoft: 'var(--pm-color-warn-soft)',
  danger: 'var(--pm-color-danger)', dangerSoft: 'var(--pm-color-danger-soft)',
}
/** Soft fill that goes with a stroke role. */
export const SOFT: Record<string, string> = {
  [ROLE.accent]: ROLE.accentSoft, [ROLE.first]: ROLE.firstSoft, [ROLE.second]: ROLE.secondSoft, [ROLE.compare]: ROLE.compareSoft,
  [ROLE.ok]: ROLE.okSoft, [ROLE.warn]: ROLE.warnSoft, [ROLE.danger]: ROLE.dangerSoft,
}
export const esc = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
export const text = (x: number, y: number, s: string, cls = '', size = TYPE.body, anchor = 'start') => `<text class="${cls}" x="${x}" y="${y}" text-anchor="${anchor}" style="font-size:${size}px">${esc(s)}</text>`
export const group = (cls: string, body: string) => `<g class="${cls}">${body}</g>`
export const rect = (x: number, y: number, w: number, h: number, cls = '', fill = ROLE.surface, stroke = ROLE.line, sw = .35) => `<rect class="${cls}" x="${x}" y="${y}" width="${w}" height="${h}" rx="1.6" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`
/** A panel behind a group of related items (the reference pages' sunk card). */
export const card = (x: number, y: number, w: number, h: number, cls = '') => `<rect class="${cls}" x="${x}" y="${y}" width="${w}" height="${h}" rx="1.8" fill="${ROLE.sunk}"/>`
/** A labelled box centred on (x, y). */
export const node = (x: number, y: number, label: string, cls = '', o: { w?: number, h?: number, size?: number, role?: string, fill?: string, sw?: number, mono?: boolean, weight?: boolean } = {}) => {
  const w = o.w ?? 22, h = o.h ?? 8, size = o.size ?? TYPE.body
  return group(cls, rect(x - w / 2, y - h / 2, w, h, 'df5-box', o.fill ?? ROLE.surface, o.role ?? ROLE.line, o.sw ?? .35) +
    text(x, y + size * .36, label, `${o.mono ? 'df5-mono' : ''} ${o.weight ? 'df5-heavy' : ''}`, size, 'middle'))
}
/** Highlight drawn under a node's label: soft fill and coloured edge. */
export const halo = (x: number, y: number, cls: string, role = ROLE.accent, w = 22, h = 8) => `<rect class="${cls}" x="${x - w / 2 - .5}" y="${y - h / 2 - .5}" width="${w + 1}" height="${h + 1}" rx="2" fill="${SOFT[role] ?? ROLE.accentSoft}" stroke="${role}" stroke-width=".8"/>`
export const chip = (x: number, y: number, label: string, cls = '', role = ROLE.accent, w = 23) => group(cls, `<rect x="${x}" y="${y}" width="${w}" height="9" rx="2" fill="${SOFT[role] ?? ROLE.surface}" stroke="${role}" stroke-width=".6"/>${text(x + w / 2, y + 6.1, label, 'df5-heavy', TYPE.body, 'middle')}`)
const head = (x1: number, y1: number, x2: number, y2: number, role: string, size = 1.6) => {
  const a = Math.atan2(y2 - y1, x2 - x1), c = Math.cos(a), s = Math.sin(a)
  const p = (u: number, v: number) => `${(x2 + u * c - v * s).toFixed(2)} ${(y2 + u * s + v * c).toFixed(2)}`
  return `<path class="df5-head" d="M${p(0, 0)}L${p(-size * 1.5, -size * .75)}L${p(-size * 1.5, size * .75)}Z" fill="${role}"/>`
}
/** A straight arrow from (x1,y1) to (x2,y2): shaft drawn, head appears when the shaft arrives. */
export const line = (x1: number, y1: number, x2: number, y2: number, cls = '', role = ROLE.line, sw = .5) => group(cls, `<path class="df5-shaft" d="M${x1} ${y1}L${x2} ${y2}" fill="none" stroke="${role}" stroke-width="${sw}"/>${head(x1, y1, x2, y2, role)}`)
/** A path arrow; (fx,fy) is the point before the end, giving the head's direction. */
export const pathArrow = (d: string, fx: number, fy: number, x: number, y: number, cls = '', role = ROLE.line, sw = .5) => group(cls, `<path class="df5-shaft" d="${d}" fill="none" stroke="${role}" stroke-width="${sw}"/>${head(fx, fy, x, y, role)}`)
// Old signature kept for the few places that still use it.
export const arrow = (d: string, x: number, y: number, cls = '', role = ROLE.line, direction: 'right' | 'down' | 'up' = 'down') => {
  const [fx, fy] = direction === 'down' ? [x, y - 2] : direction === 'up' ? [x, y + 2] : [x - 2, y]
  return pathArrow(d, fx, fy, x, y, cls, role)
}
export const tick = (x: number, y: number, cls = '', s = 1) => `<path class="${cls}" d="M${x - 1.6 * s} ${y}L${x - .4 * s} ${y + 1.3 * s}L${x + 1.9 * s} ${y - 1.6 * s}" fill="none" stroke="${ROLE.ok}" stroke-width="${.75 * s}" stroke-linecap="round" stroke-linejoin="round"/>`
export const cross = (x: number, y: number, cls = '', s = 1) => `<path class="${cls}" d="M${x - 1.5 * s} ${y - 1.5 * s}L${x + 1.5 * s} ${y + 1.5 * s}M${x + 1.5 * s} ${y - 1.5 * s}L${x - 1.5 * s} ${y + 1.5 * s}" fill="none" stroke="${ROLE.danger}" stroke-width="${.75 * s}" stroke-linecap="round"/>`
export const frame = (root: HTMLElement, body: string, extra = '') => {
  root.innerHTML = `<style>.df5-frame{display:block;width:100%;height:100%;max-width:none;overflow:visible;font-variant-numeric:tabular-nums}.df5-frame text{font-family:var(--pm-font-sans);fill:${ROLE.ink};font-weight:400;white-space:pre}.df5-frame .df5-mono{font-family:var(--pm-font-mono)}.df5-frame .df5-serif{font-family:var(--pm-font-serif)}.df5-frame .df5-muted{fill:${ROLE.muted}}.df5-frame .df5-accent{fill:${ROLE.accent}}.df5-frame .df5-first{fill:${ROLE.first}}.df5-frame .df5-second{fill:${ROLE.second}}.df5-frame .df5-compare{fill:${ROLE.compare}}.df5-frame .df5-warn{fill:${ROLE.warn}}.df5-frame .df5-danger{fill:${ROLE.danger}}.df5-frame .df5-ok{fill:${ROLE.ok}}.df5-frame .df5-heavy{font-weight:600}${extra}</style><svg class="df5-frame" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 76" role="img">${body}</svg>`
}
type Ctx = Parameters<Parameters<typeof gsapScene>[0]>[0]
export const tools = ({ root, gsap, at, durations }: Ctx) => {
  const tl = gsap.timeline(), q = (s: string) => Array.from(root.querySelectorAll(s))
  const active = (k: number) => (durations[k] ?? 5000) * .64
  const T = (k: number, f = 0) => (at(k) + f * active(k)) / 1000
  const D = (k: number, f = .18) => Math.max(.4, Math.min(.85, active(k) * f / 1000))
  const hideAtStart = (s: string) => gsap.set(q(s), { opacity: 0 })
  const show = (s: string, k: number, f = .08, from: { x?: number, y?: number } = {}) => tl.fromTo(q(s), { opacity: 0, ...from }, { opacity: 1, x: 0, y: 0, duration: D(k, .15), ease: 'power2.out', immediateRender: false }, T(k, f))
  const hide = (s: string, k: number, f = 0) => tl.to(q(s), { opacity: 0, duration: D(k, .13) }, T(k, f))
  const move = (s: string, x: number, y: number, k: number, f = .15) => tl.to(q(s), { x, y, duration: D(k, .22), ease: 'power2.inOut' }, T(k, f))
  const draw = (s: string, k: number, f = .1) => {
    const paths = q(`${s} .df5-shaft`); gsap.set(paths, { drawSVG: '0%' })
    tl.to(paths, { drawSVG: '100%', duration: D(k, .2), ease: 'power2.inOut' }, T(k, f))
    const heads = q(`${s} .df5-head`); gsap.set(heads, { opacity: 0 }); tl.to(heads, { opacity: 1, duration: .1 }, T(k, f) + D(k, .2))
  }
  return { tl, q, T, D, hideAtStart, show, hide, move, draw }
}
