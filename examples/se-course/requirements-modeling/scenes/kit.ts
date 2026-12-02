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
export function frame(prefix: string, content: string, pages: string, css = '') {
  return `<style>
  .${prefix}{display:block;width:100%;height:100%;max-width:none;font-family:var(--pm-font-sans);text-rendering:geometricPrecision}
  .${prefix} text{fill:${ROLE.ink}} .${prefix} .muted{fill:${ROLE.muted}}
  .${prefix} .accent{fill:${ROLE.accent}} .${prefix} .pass{fill:${ROLE.pass}} .${prefix} .fail{fill:${ROLE.fail}}
  .${prefix} .rm-panel{fill:${ROLE.surface};stroke:${ROLE.line};stroke-width:.4}
  .${prefix} .rm-edge{fill:none;stroke:${ROLE.line};stroke-width:.45;stroke-linejoin:round}
  .${prefix} .rm-head{fill:${ROLE.line}}
  .${prefix} .soft{fill:${ROLE.accentSoft};stroke:${ROLE.accent}}
  .${prefix} .bold{font-weight:600}
  ${css}</style><svg class="${prefix}" viewBox="0 0 160 76" role="img">${content}${text(1,74.5,`Source: Pinjia He · Requirements & Modeling · ${pages}`,'muted',TYPE.small)}</svg>`
}
export function timing(at: (k: number) => number, durations: readonly number[]) {
  return { T:(k:number,f=0)=> (at(k)+durations[k]!*f)/1000,
    D:(k:number,f=.12)=> Math.min(.9,durations[k]!*f/1000) }
}
