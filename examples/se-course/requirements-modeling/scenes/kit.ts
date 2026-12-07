// Shared SVG vocabulary. The coordinator owns this file.
export const TYPE = { small: 2.9, body: 3.3, lead: 4.2, big: 7 }
export const ROLE = {
  ink: 'var(--pm-color-ink)', muted: 'var(--pm-color-muted)', surface: 'var(--pm-color-surface)',
  sunk: 'var(--pm-color-sunk)', line: 'var(--pm-color-line-strong)', accent: 'var(--pm-color-accent)',
  accentSoft: 'var(--pm-color-accent-soft)', user: 'var(--pm-color-category-1)', system: 'var(--pm-color-category-2)',
  third: 'var(--pm-color-category-3)', pass: 'var(--pm-color-ok)', fail: 'var(--pm-color-danger)',
}
export const esc = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
export function text(x: number, y: number, s: string, cls = '', size = TYPE.body, anchor = 'start') {
  return `<text class="${cls}" x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}">${esc(s)}</text>`
}
export function lines(x: number, y: number, a: string[], cls = '', size = TYPE.body, gap = 5, anchor = 'start') {
  return a.map((s, i) => text(x, y + i * gap, s, cls, size, anchor)).join('')
}
export function rect(x: number, y: number, w: number, h: number, cls = '') {
  return `<rect class="rm-panel ${cls}" x="${x}" y="${y}" width="${w}" height="${h}" rx="1.5"/>`
}
export function box(x: number, y: number, w: number, h: number, label: string, cls = '') {
  return `<g class="${cls}">${rect(x,y,w,h)}${text(x+w/2,y+h/2+1.2,label,'',TYPE.body,'middle')}</g>`
}
export function arrow(x1: number, y1: number, x2: number, y2: number, cls = '') {
  const a=Math.atan2(y2-y1,x2-x1)*180/Math.PI
  return `<g class="${cls}"><path class="rm-edge" d="M${x1} ${y1}L${x2} ${y2}"/><path class="rm-head" d="M0 0l-2.1 -1.1v2.2Z" transform="translate(${x2} ${y2}) rotate(${a})"/></g>`
}
export function frame(prefix: string, content: string, css = '') {
  return `<style>
  .${prefix}{display:block;width:100%;height:100%;max-width:none;font-family:var(--pm-font-sans);text-rendering:geometricPrecision}
  .${prefix} text{fill:${ROLE.ink}} .${prefix} .muted{fill:${ROLE.muted}}
  .${prefix} .accent{fill:${ROLE.accent}} .${prefix} .pass{fill:${ROLE.pass}} .${prefix} .fail{fill:${ROLE.fail}}
  .${prefix} .rm-panel{fill:${ROLE.surface};stroke:${ROLE.line};stroke-width:.4}
  .${prefix} .rm-edge{fill:none;stroke:${ROLE.line};stroke-width:.45;stroke-linejoin:round}
  .${prefix} .rm-head{fill:${ROLE.line}}
  .${prefix} .soft{fill:${ROLE.accentSoft};stroke:${ROLE.accent}}
  .${prefix} .bold{font-weight:600}
  ${RICH_CSS(prefix)}
  ${css}</style><svg class="${prefix}" viewBox="0 0 160 76" role="img">${content}</svg>`
}
export function timing(at: (k: number) => number, durations: readonly number[]) {
  return { T:(k:number,f=0)=> (at(k)+durations[k]!*f)/1000,
    D:(k:number,f=.12)=> Math.max(.4,Math.min(.9,durations[k]!*f/1000)) }
}

// Richer pieces used by the reworked pages: filled cards, UML classes, code blocks, and one set of timeline verbs.
/** A tone picks the card colours: '' neutral, 'user' category 1, 'system' category 2, 'third' category 3, 'accent', 'pass', 'fail'. */
export type Tone = '' | 'user' | 'system' | 'third' | 'accent' | 'pass' | 'fail'
export function card(x: number, y: number, w: number, h: number, cls = '', tone: Tone = '') {
  return `<rect class="rm-card ${tone ? `rm-tone-${tone}` : ''} ${cls}" x="${x}" y="${y}" width="${w}" height="${h}" rx="1.4"/>`
}
/** A labelled card: title (bold) and optional muted detail lines below it, all centred. */
export function tile(x: number, y: number, w: number, h: number, title: string, detail: string[] = [], cls = '', tone: Tone = '') {
  const top = y + h / 2 + 1.3 - detail.length * 2.3
  return `<g class="${cls}">${card(x, y, w, h, 'rm-tile-card', tone)}${text(x + w / 2, top, title, 'bold', TYPE.body, 'middle')}${detail.map((s, i) => text(x + w / 2, top + 5 + i * 4.4, s, 'muted', TYPE.small, 'middle')).join('')}</g>`
}
/** A UML class: name compartment, then one compartment per list of member lines. */
export function umlClass(x: number, y: number, w: number, name: string, parts: string[][] = [], cls = '', size = TYPE.body) {
  const head = size * 2.6, row = size * 1.5
  let h = head, body = ''
  for (const part of parts) {
    body += `<path class="rm-class-rule" d="M${x} ${y + h}H${x + w}"/>`
    const ph = Math.max(row * 0.9, part.length * row + row * 0.5)
    part.forEach((s, i) => { body += text(x + 2.4, y + h + row * (i + 1) - 0.2, s, 'rm-member', size) })
    h += ph
  }
  return `<g class="${cls}"><rect class="rm-class" x="${x}" y="${y}" width="${w}" height="${h}" rx="0.8"/><rect class="rm-class-head" x="${x}" y="${y}" width="${w}" height="${head}" rx="0.8"/>${text(x + w / 2, y + head / 2 + size * 0.36, name, 'bold', size, 'middle')}${body}</g>`
}
/** Monospace lines on a sunk card. Each line may carry `<b>` for keywords (escaped otherwise). */
export function code(x: number, y: number, w: number, a: string[], cls = '', size = TYPE.small, gap = 4.6) {
  const h = a.length * gap + 3.2
  const line = (s: string, i: number) => `<text class="rm-code" x="${x + 2.4}" y="${y + 2.4 + gap * (i + 0.72)}" font-size="${size}">${esc(s).replace(/\b(class|new|package|null|return|if|else)\b/g, '<tspan class="rm-kw">$1</tspan>')}</text>`
  return `<g class="${cls}"><rect class="rm-code-card" x="${x}" y="${y}" width="${w}" height="${h}" rx="1.2"/>${a.map(line).join('')}</g>`
}
/** CSS for the pieces above; `frame` adds it to every page. */
export const RICH_CSS = (p: string) => `
  .${p} .rm-card{fill:${ROLE.sunk};stroke:none}
  .${p} .rm-tone-user{fill:var(--pm-color-category-1-soft);stroke:${ROLE.user};stroke-width:.35}
  .${p} .rm-tone-system{fill:var(--pm-color-category-2-soft);stroke:${ROLE.system};stroke-width:.35}
  .${p} .rm-tone-third{fill:var(--pm-color-category-3-soft);stroke:${ROLE.third};stroke-width:.35}
  .${p} .rm-tone-accent{fill:${ROLE.accentSoft};stroke:${ROLE.accent};stroke-width:.4}
  .${p} .rm-tone-pass{fill:var(--pm-color-ok-soft);stroke:${ROLE.pass};stroke-width:.4}
  .${p} .rm-tone-fail{fill:var(--pm-color-danger-soft);stroke:${ROLE.fail};stroke-width:.4}
  .${p} .rm-class{fill:${ROLE.surface};stroke:${ROLE.user};stroke-width:.4}
  .${p} .rm-class-head{fill:var(--pm-color-category-1-soft);stroke:${ROLE.user};stroke-width:.4}
  .${p} .rm-class-rule{stroke:${ROLE.user};stroke-width:.35}
  .${p} .rm-code-card{fill:${ROLE.sunk}}
  .${p} .rm-code{font-family:var(--pm-font-mono);white-space:pre;fill:${ROLE.ink}}
  .${p} .rm-kw{fill:var(--pm-color-syntax-keyword);font-weight:600}
  .${p} .rm-mono{font-family:var(--pm-font-mono)}
`
type Gsap = any
/** Timeline verbs over fractions of a state's duration: one move at a time, each 400–900 ms. */
export function verbs(root: HTMLElement, gsap: Gsap, at: (k: number) => number, durations: readonly number[]) {
  const q = (s: string) => [...root.querySelectorAll<SVGElement>(s)]
  const { T, D } = timing(at, durations)
  const tl = gsap.timeline()
  const len = (k: number, f: number) => Math.max(0.4, D(k, f))
  /** Fades in (optionally sliding from an offset). */
  const show = (s: string, k: number, f: number, from: { x?: number, y?: number, scale?: number } = {}, d = 0.1) =>
    tl.fromTo(q(s), { opacity: 0, ...from }, { opacity: 1, ...(from.x !== undefined ? { x: 0 } : {}), ...(from.y !== undefined ? { y: 0 } : {}), ...(from.scale !== undefined ? { scale: 1 } : {}), duration: len(k, d), ease: 'power2.out', immediateRender: false }, T(k, f))
  const hide = (s: string, k: number, f: number, d = 0.07, to = 0) => tl.to(q(s), { opacity: to, duration: len(k, d), ease: 'power1.in' }, T(k, f))
  /** Draws the shafts of `s` (class rm-edge), then shows its heads (class rm-head). */
  const draw = (s: string, k: number, f: number, d = 0.1) => {
    tl.set(q(s), { opacity: 1 }, T(k, f))
    tl.fromTo(q(`${s} .rm-edge, ${s}.rm-edge`), { drawSVG: '0%' }, { drawSVG: '100%', duration: len(k, d), ease: 'power2.inOut', immediateRender: false }, T(k, f))
    tl.fromTo(q(`${s} .rm-head`), { opacity: 0 }, { opacity: 1, duration: 0.15, immediateRender: false }, T(k, f) + len(k, d) - 0.05)
  }
  const to = (s: string, k: number, f: number, vars: Record<string, unknown>, d = 0.12) => tl.to(q(s), { duration: len(k, d), ease: 'power2.inOut', ...vars }, T(k, f))
  /** Everything in `s` starts hidden; drawn edges start undrawn. */
  const hidden = (s: string) => { gsap.set(q(s), { opacity: 0 }) }
  const undrawn = (s: string) => { gsap.set(q(`${s} .rm-edge`), { drawSVG: '0%' }); gsap.set(q(`${s} .rm-head`), { opacity: 0 }) }
  return { q, T, D, tl, show, hide, draw, to, hidden, undrawn }
}
