import type { gsapScene } from '@lincyaw/addon-motion/scene'
import { BLOCKS } from './data.ts'
export const TYPE = { small: 2.9, body: 3.4, lead: 4.5, big: 7.5 }
export const ROLE = {
  ink: 'var(--pm-color-ink)', muted: 'var(--pm-color-muted)', line: 'var(--pm-color-line-strong)',
  surface: 'var(--pm-color-surface)', sunk: 'var(--pm-color-sunk)', accent: 'var(--pm-color-accent)',
  concrete: 'var(--pm-color-category-1)', abstract: 'var(--pm-color-category-2)', negative: 'var(--pm-color-category-3)',
  ok: 'var(--pm-color-ok)', warn: 'var(--pm-color-warn)', danger: 'var(--pm-color-danger)',
}
export const esc = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
export const text = (x: number, y: number, s: string, cls = '', size = TYPE.body, anchor = 'start') => `<text class="${cls}" x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}">${esc(s)}</text>`
export const rect = (x: number, y: number, w: number, h: number, cls = '', fill = ROLE.surface) => `<rect class="${cls}" x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${fill}" stroke="${ROLE.line}" stroke-width=".35"/>`
export const group = (cls: string, body: string) => `<g class="${cls}">${body}</g>`
export const chip = (x: number, y: number, label: string, cls = '', role = ROLE.abstract, w = 12) => group(cls, `<rect x="${x}" y="${y}" width="${w}" height="9" rx="2" fill="${ROLE.surface}" stroke="${role}" stroke-width=".6"/>${text(x+w/2,y+6.2,label,'df-chip-text',TYPE.lead,'middle')}`)
export const arrow = (d: string, x: number, y: number, cls = '', role = ROLE.line, direction: 'right'|'down' = 'down') => group(cls, `<path class="df-shaft" d="${d}" fill="none" stroke="${role}" stroke-width=".5"/><path class="df-head" d="${direction==='down'?`M${x-1.3} ${y-2}L${x} ${y}L${x+1.3} ${y-2}`:`M${x-2} ${y-1.3}L${x} ${y}L${x-2} ${y+1.3}`}" fill="none" stroke="${role}" stroke-width=".5"/>`)
export const frame = (root: HTMLElement, body: string, extra = '') => {
  root.innerHTML = `<style>.df-frame{display:block;width:100%;height:100%;overflow:visible}.df-frame text{font-family:var(--pm-font-sans);fill:${ROLE.ink};font-weight:400}.df-frame .df-mono{font-family:var(--pm-font-mono)}.df-frame .df-muted{fill:${ROLE.muted}}.df-frame .df-accent{fill:${ROLE.accent}}.df-frame .df-danger{fill:${ROLE.danger}}.df-frame .df-warn{fill:${ROLE.warn}}.df-frame .df-ok{fill:${ROLE.ok}}.df-frame .df-heavy{font-weight:600}${extra}</style><svg class="df-frame" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 76" role="img">${body}</svg>`
}
type Ctx = Parameters<Parameters<typeof gsapScene>[0]>[0]
export const tools = ({ root, gsap, at, durations }: Ctx) => {
  const tl = gsap.timeline(), q = (s: string) => Array.from(root.querySelectorAll(s))
  // Reserve the final 36% of each state for reading its settled result.
  const active = (k: number) => (durations[k] ?? 5000) * .64
  const T = (k: number, f = 0) => (at(k) + f * active(k)) / 1000
  const D = (k: number, f = .18) => Math.min(.85, active(k) * f / 1000)
  const hideAtStart = (s: string) => gsap.set(q(s), {opacity: 0})
  const show = (s: string, k: number, f = .08, from: {x?: number,y?: number} = {}) => tl.fromTo(q(s), {opacity:0,...from}, {opacity:1,x:0,y:0,duration:D(k,.13),ease:'power2.out',immediateRender:false},T(k,f))
  const hide = (s: string, k: number, f = 0) => tl.to(q(s),{opacity:0,duration:D(k,.08)},T(k,f))
  const move = (s: string, x: number, y: number, k: number, f = .15) => tl.to(q(s),{x,y,duration:D(k,.22),ease:'power2.inOut'},T(k,f))
  const draw = (s: string, k: number, f = .1) => {
    const paths=q(`${s} .df-shaft`);gsap.set(paths,{drawSVG:'0%'})
    tl.to(paths,{drawSVG:'100%',duration:D(k,.17),ease:'power2.inOut'},T(k,f))
    const heads=q(`${s} .df-head`);gsap.set(heads,{opacity:0});tl.to(heads,{opacity:1,duration:.1},T(k,f)+D(k,.17))
  }
  return {tl,q,T,D,hideAtStart,show,hide,move,draw}
}

// All worked-example pages share this geometry, including the B4 → B2 loop.
export const POS = {B1:[28,9,44,12],B2:[28,28,44,12],B4:[7,47,34,12],B3:[56,47,34,12],B5:[28,62,44,9]} as const
export const cfg = () => {
 const code = Object.fromEntries(BLOCKS.map(b => [b.id, b.code]))
 return text(50,4,'Entry','df-muted',TYPE.small,'middle') +
 arrow('M50 5V8',50,8,'g-edge g-entry')+
 arrow('M50 21V27',50,27,'g-edge g-12')+
 arrow('M38 40L24 46',24,46,'g-edge g-24')+
 arrow('M62 40L73 46',73,46,'g-edge g-23')+
 arrow('M24 59L39 61',39,61,'g-edge g-45')+
 arrow('M73 59L61 61',61,61,'g-edge g-35')+
 `<g class="g-edge g-loop"><path class="df-shaft" d="M7 53C-1 53 1 25 24 28L27 29" fill="none" stroke="${ROLE.line}" stroke-width=".5"/><path class="df-head" d="M25 27L27 29L24.5 29.5" fill="none" stroke="${ROLE.line}" stroke-width=".5"/></g>`+
 arrow('M50 71V72',50,72,'g-edge g-exit')+text(50,75.5,'Exit','df-muted',TYPE.small,'middle')+
 Object.entries(POS).map(([id,[x,y,w,h]])=>group(`g-node g-${id}`,rect(x,y,w,h,`g-box g-box-${id}`)+code[id]!.map((s,i)=>text(x+3,y+4.7+i*4.7,s,'df-mono',TYPE.small)).join('')+text(x+w+1,y+4,id,'df-muted',TYPE.small))).join('')
}
// A card with its own fill and outline role; `dash` marks an empty slot still to be answered.
export const card = (x: number, y: number, w: number, h: number, cls = '', stroke: string = ROLE.line, fill: string = ROLE.surface, dash = false) =>
 `<rect class="${cls}" x="${x}" y="${y}" width="${w}" height="${h}" rx="1.8" fill="${fill}" stroke="${stroke}" stroke-width="${dash ? .4 : .5}"${dash ? ' stroke-dasharray="1.2 1"' : ''}/>`
export const SOFT = { accent: 'var(--pm-color-accent-soft)', concrete: 'var(--pm-color-category-1-soft)', abstract: 'var(--pm-color-category-2-soft)', danger: 'var(--pm-color-danger-soft)', ok: 'var(--pm-color-ok-soft)' }
// A straight connector with its head, in any direction.
export const line = (x1: number, y1: number, x2: number, y2: number, cls = '', role: string = ROLE.line, width = .5) => {
 const a = Math.atan2(y2 - y1, x2 - x1), h = 1.6, s = .55
 const p = (t: number) => `${(x2 - h * Math.cos(a + t)).toFixed(2)} ${(y2 - h * Math.sin(a + t)).toFixed(2)}`
 return group(cls, `<path class="df-shaft" d="M${x1} ${y1}L${x2} ${y2}" fill="none" stroke="${role}" stroke-width="${width}"/><path class="df-head" d="M${p(s)}L${x2} ${y2}L${p(-s)}" fill="none" stroke="${role}" stroke-width="${width}"/>`)
}
