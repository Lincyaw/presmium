import type { gsapScene } from '@lincyaw/addon-motion/scene'

export const TYPE = { small: 2.9, body: 3.4, lead: 4.5, big: 7.5 }
export const ROLE = {
  ink: 'var(--pm-color-ink)', muted: 'var(--pm-color-muted)', line: 'var(--pm-color-line-strong)',
  surface: 'var(--pm-color-surface)', sunk: 'var(--pm-color-sunk)', accent: 'var(--pm-color-accent)',
  first: 'var(--pm-color-category-1)', second: 'var(--pm-color-category-2)', compare: 'var(--pm-color-category-3)',
  ok: 'var(--pm-color-ok)', warn: 'var(--pm-color-warn)', danger: 'var(--pm-color-danger)',
}
export const esc = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
export const text = (x: number, y: number, s: string, cls = '', size = TYPE.body, anchor = 'start') => `<text class="${cls}" x="${x}" y="${y}" text-anchor="${anchor}" style="font-size:${size}px">${esc(s)}</text>`
export const group = (cls: string, body: string) => `<g class="${cls}">${body}</g>`
export const rect = (x: number, y: number, w: number, h: number, cls = '', fill = ROLE.surface) => `<rect class="${cls}" x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${fill}" stroke="${ROLE.line}" stroke-width=".35"/>`
export const chip = (x: number, y: number, label: string, cls = '', role = ROLE.accent, w = 23) => group(cls, `<rect x="${x}" y="${y}" width="${w}" height="9" rx="2" fill="${ROLE.surface}" stroke="${role}" stroke-width=".6"/>${text(x+w/2,y+6.1,label,'df5-heavy',TYPE.body,'middle')}`)
export const arrow = (d: string, x: number, y: number, cls = '', role = ROLE.line, direction: 'right'|'down'|'up' = 'down') => group(cls, `<path class="df5-shaft" d="${d}" fill="none" stroke="${role}" stroke-width=".5"/><path class="df5-head" d="${direction==='down'?`M${x-1.3} ${y-2}L${x} ${y}L${x+1.3} ${y-2}`:direction==='up'?`M${x-1.3} ${y+2}L${x} ${y}L${x+1.3} ${y+2}`:`M${x-2} ${y-1.3}L${x} ${y}L${x-2} ${y+1.3}`}" fill="none" stroke="${role}" stroke-width=".5"/>`)
export const frame = (root: HTMLElement, body: string, extra = '') => {
  root.innerHTML = `<style>.df5-frame{display:block;width:100%;height:100%;overflow:visible}.df5-frame text{font-family:var(--pm-font-sans);fill:${ROLE.ink};font-weight:400}.df5-frame .df5-mono{font-family:var(--pm-font-mono)}.df5-frame .df5-muted{fill:${ROLE.muted}}.df5-frame .df5-accent{fill:${ROLE.accent}}.df5-frame .df5-first{fill:${ROLE.first}}.df5-frame .df5-second{fill:${ROLE.second}}.df5-frame .df5-compare{fill:${ROLE.compare}}.df5-frame .df5-warn{fill:${ROLE.warn}}.df5-frame .df5-ok{fill:${ROLE.ok}}.df5-frame .df5-heavy{font-weight:600}${extra}</style><svg class="df5-frame" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 76" role="img">${body}</svg>`
}
type Ctx = Parameters<Parameters<typeof gsapScene>[0]>[0]
export const tools = ({ root, gsap, at, durations }: Ctx) => {
  const tl = gsap.timeline(), q = (s: string) => Array.from(root.querySelectorAll(s))
  const active = (k: number) => (durations[k] ?? 5000) * .64
  const T = (k: number, f = 0) => (at(k) + f * active(k)) / 1000
  const D = (k: number, f = .18) => Math.min(.85, active(k) * f / 1000)
  const hideAtStart = (s: string) => gsap.set(q(s), {opacity: 0})
  const show = (s: string, k: number, f = .08, from: {x?: number,y?: number} = {}) => tl.fromTo(q(s), {opacity:0,...from}, {opacity:1,x:0,y:0,duration:D(k,.15),ease:'power2.out',immediateRender:false},T(k,f))
  const hide = (s: string, k: number, f = 0) => tl.to(q(s),{opacity:0,duration:D(k,.13)},T(k,f))
  const move = (s: string, x: number, y: number, k: number, f = .15) => tl.to(q(s),{x,y,duration:D(k,.22),ease:'power2.inOut'},T(k,f))
  const draw = (s: string, k: number, f = .1) => {
    const paths=q(`${s} .df5-shaft`);gsap.set(paths,{drawSVG:'0%'})
    tl.to(paths,{drawSVG:'100%',duration:D(k,.2),ease:'power2.inOut'},T(k,f))
    const heads=q(`${s} .df5-head`);gsap.set(heads,{opacity:0});tl.to(heads,{opacity:1,duration:.1},T(k,f)+D(k,.2))
  }
  return {tl,q,T,D,hideAtStart,show,hide,move,draw}
}
