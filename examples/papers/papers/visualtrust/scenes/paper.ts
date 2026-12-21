import { gsapScene } from '@lincyaw/addon-motion/scene'
import { escape, frame, isDark } from '../../../kit/frame.ts'
import { focusFrame } from '../../../kit/focus.ts'
import data from './data/results.json'

export const D = data
export const ink = 'var(--c-ink)', muted = 'var(--c-muted)', accent = 'var(--c-accent)'
export const soft = 'var(--c-accent-soft)', bg = 'var(--c-surface)', tint = 'var(--c-sunk)'
export const bad = 'var(--vt-claim)', yellow = 'var(--vt-wheel)'
export const paleBad = 'var(--vt-claim-soft)'
export const pct = (value:number) => value.toFixed(1) + '%'

// The experimental figures pair a green-blue signal with a red-violet claim.
// A yellow body on the cover anticipates the first video.
export function palette(dark: boolean) {
  return `
    --c-ink:color-mix(in srgb, var(--pm-color-ink) 90%, var(--pm-color-category-7));
    --c-surface:color-mix(in srgb, var(--pm-color-surface) 96%, var(--pm-color-category-7-soft));
    --c-accent:color-mix(in srgb, var(--pm-color-ok) ${dark ? 58 : 49}%, var(--pm-color-category-7));
    --c-accent-soft:color-mix(in srgb, var(--c-accent) 11%, var(--c-surface));
    --c-sunk:color-mix(in srgb, var(--c-ink) 6%, var(--c-surface));
    --vt-claim:color-mix(in srgb, var(--pm-color-category-3) 46%, var(--pm-color-category-6));
    --vt-claim-soft:color-mix(in srgb, var(--vt-claim) 11%, var(--c-surface));
    --vt-wheel:color-mix(in srgb, var(--c-held) 78%, var(--pm-color-category-8-soft));
    color:var(--c-ink); background:var(--c-surface);`
}
export const txt = (x: number, y: number, label: string | number, size = 22, fill = ink,
  weight = 550, anchor = 'start') =>
  `<text x="${x}" y="${y}" fill="${fill}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}">${escape(String(label))}</text>`
export const mid = (x: number, y: number, label: string | number, size = 22, fill = ink, weight = 600) =>
  txt(x, y, label, size, fill, weight, 'middle')
export const box = (x: number, y: number, w: number, h: number, fill = tint, r = 12) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`
export const path = (d: string, color = muted, width = 3) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`
export const arrow = (x: number, y: number, end: number, color = accent) =>
  path(`M${x} ${y}H${end}m-10 -8 10 8-10 8`, color, 3.5)
export const show = (progress: string, content: string) => `<g style="opacity:calc(${progress})">${content}</g>`
export const at = (x: number, y: number, content: string) => `<g transform="translate(${x} ${y})">${content}</g>`
export const focus = (x: number, y: number, w: number, h: number) => focusFrame({x,y,width:w,height:h})

export const photo = (src:string,x:number,y:number,w:number) =>
  `<image href="${src}" x="${x}" y="${y}" width="${w}" height="${w*9/16}" />`
export const circle = (x:number,y:number,r:number,fill=accent) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`

// One continuous easing curve per press. Keep text anchored to its own slot,
// and let the shared object carry the motion between the two readings.
export const fade = (amount: string, content: string) =>
  show(`max(0, 2 * (${amount}) - 1)`,content)

export const swap = (x:number, y:number, progress:string, frames:string[]) =>
  at(x,y,frames.map((content,i) =>
    fade(`max(0, 1 - max(${i} - (${progress}), (${progress}) - ${i}))`,content)
  ).join(''))

interface Slide { title: string, intro: string, alt: string, align: 'left'|'center'|'split' }

// One seekable GSAP tween per step. All dependent marks read the same scalar.
// Each stop has a separate custom property so a reverse seek also undoes later steps.
export function scene(stops: string[], draw: (p: Slide) => string) {
  return gsapScene(({root, parameters, gsap, color, durations, at: start}) => {
    const p = parameters as unknown as Slide
    if (stops.length !== durations.length) throw new Error(`Unexpected state count for ${p.title}`)
    frame(root, `
      .vt { position:absolute; inset:0; ${palette(isDark(color))} }
      .stage { position:absolute; inset:0 5.55cqw 12cqh; }
      .heading { position:absolute; top:4.4cqh; width:100%; }
      .heading strong { display:block; font:780 3.8cqw/1.06 var(--pm-font-site);
        letter-spacing:-.032em; text-wrap:balance; }
      .heading span { display:block; margin-top:1.45cqh; font:475 1.94cqw/1.2 var(--pm-font-sans);
        color:var(--c-muted); text-wrap:pretty; }
      .center .heading { text-align:center; }
      .split .heading { display:grid; grid-template-columns:1fr 1.06fr; gap:4cqw; align-items:center; top:3cqh; height:15cqh; }
      .split .heading strong { font-size:3.31cqw; }
      .split .heading span { font-size:1.82cqw; margin:0; }
      .diagram { position:absolute; width:100%; height:66cqh; top:20cqh;
        font-variant-numeric:tabular-nums; overflow:visible; }
    `, `<div class="vt"><div class="stage ${p.align}">
        <div class="heading"><strong>${escape(p.title)}</strong><span>${escape(p.intro)}</span></div>
        <svg class="diagram" viewBox="0 0 1000 410" role="img" aria-label="${escape(p.alt)}">
          <g class="operation" style="${stops.map(s=>'--'+s+':1').join(';')}">${draw(p)}</g>
        </svg>
      </div></div>`)
    const timeline = gsap.timeline()
    stops.forEach((key,i) => {
      const prop = '--' + key
      timeline.fromTo('.operation', {[prop]:0}, {
        [prop]:1, ease:'power2.inOut', duration:durations[i]! / 1000, immediateRender:true,
      }, start(i) / 1000)
    })
    return timeline
  })
}
