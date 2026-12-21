import { gsapScene } from '@lincyaw/addon-motion/scene'
import { escape, frame, isDark } from '../../../kit/frame.ts'
import { focusFrame } from '../../../kit/focus.ts'
import data from './data/results.json'

export const D = data
export const ink = 'var(--c-ink)', muted = 'var(--c-muted)', accent = 'var(--c-accent)'
export const soft = 'var(--c-accent-soft)', bg = 'var(--c-surface)', tint = 'var(--c-sunk)'
export const good = 'var(--sg-pass)', bad = 'var(--sg-fail)', sample = 'var(--sg-input)'
export const paleGood = 'var(--sg-pass-soft)', paleBad = 'var(--sg-fail-soft)'

// Adapt the rule, witness and verdict marks from the construction figure.
// Keep focusFrame and the ECharts layers on the same local palette.
function palette(dark: boolean) {
  return `
    --c-ink:color-mix(in srgb, var(--pm-color-ink) 92%, var(--pm-color-syntax-key));
    --c-surface:color-mix(in srgb, var(--pm-color-surface) 89%, var(--pm-color-warn-soft));
    --c-accent:color-mix(in srgb, var(--pm-color-category-5) ${dark ? 55 : 78}%, var(--c-ink));
    --c-accent-soft:color-mix(in srgb, var(--c-accent) 10%, var(--c-surface));
    --c-sunk:color-mix(in srgb, var(--c-ink) 6%, var(--c-surface));
    --sg-input:color-mix(in srgb, var(--pm-color-warn) 88%, var(--c-ink));
    --sg-pass:color-mix(in srgb, var(--pm-color-ok) 65%, var(--pm-color-category-7));
    --sg-fail:color-mix(in srgb, var(--pm-color-danger) 75%, var(--pm-color-category-6));
    --sg-pass-soft:color-mix(in srgb, var(--sg-pass) 12%, var(--c-surface));
    --sg-fail-soft:color-mix(in srgb, var(--sg-fail) 11%, var(--c-surface));
    color:var(--c-ink); background:var(--c-surface);`
}
export const txt = (x: number, y: number, label: string | number, size = 22, fill = ink,
  weight = 550, anchor = 'start') =>
  `<text x="${x}" y="${y}" fill="${fill}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}">${escape(String(label))}</text>`
export const mid = (x: number, y: number, label: string | number, size = 22, fill = ink, weight = 600) =>
  txt(x, y, label, size, fill, weight, 'middle')
export const mono = (x: number, y: number, label: string | number, size = 21, fill = ink, anchor = 'start') =>
  `<g style="font-family:var(--pm-font-mono)">${txt(x, y, label, size, fill, 580, anchor)}</g>`
export const box = (x: number, y: number, w: number, h: number, fill = tint, r = 12) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`
export const path = (d: string, color = muted, width = 3) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`
export const arrow = (x: number, y: number, end: number, color = accent) =>
  path(`M${x} ${y}H${end}m-10 -8 10 8-10 8`, color, 3.5)
export const show = (progress: string, content: string) => `<g style="opacity:calc(${progress})">${content}</g>`
export const at = (x: number, y: number, content: string) => `<g transform="translate(${x} ${y})">${content}</g>`
export const focus = (x: number, y: number, w: number, h: number) => focusFrame({x,y,width:w,height:h})

// The same marks represent the input, the implementation, and the judge in every diagram.
const symbols = {
  rule: 'M13 5H38L51 18V59H13ZM38 5V18H51M22 26H40M22 39L29 46 42 33',
  code: 'M17 19L4 32 17 45M47 19L60 32 47 45M38 10L26 54',
  input: 'M21 11H10V53H21M43 11H54V53H43M32 19A9 13 0 1 0 32 45A9 13 0 1 0 32 19',
  check: 'M4 16L10 22 20 10M29 17H58M4 36L10 42 20 30M29 37H58M29 53H48',
  agent: 'M32 6V15M25 6H39M15 15H49Q56 15 56 22V46Q56 53 49 53H15Q8 53 8 46V22Q8 15 15 15ZM23 29V36M41 29V36M27 44H37M2 29V39M62 29V39',
  repo: 'M5 15Q5 10 10 10H25L32 18H55Q59 18 59 23V52H5ZM5 26H59M18 38H36',
  pass: 'M32 5a27 27 0 1 0 0 54a27 27 0 1 0 0-54M18 32L28 42 46 22',
  fail: 'M32 5a27 27 0 1 0 0 54a27 27 0 1 0 0-54M22 22L42 42M42 22L22 42',
}
export const icon = (name: keyof typeof symbols, x: number, y: number, size = 50, color = name === 'input' ? sample : accent) =>
  `<g transform="translate(${x-size/2} ${y-size/2}) scale(${size/64})">${path(symbols[name],color,4.5)}</g>`

// One continuous easing curve per press. Keep text anchored to its own slot,
// and let the shared object carry the motion between the two readings.
export const fade = (amount: string, content: string) =>
  show(`(${amount}) * (${amount}) * (${amount}) * (${amount})`,content)

export const swap = (x:number, y:number, progress:string, frames:string[]) =>
  at(x,y,frames.map((content,i) =>
    fade(`max(0, 1 - max(${i} - (${progress}), (${progress}) - ${i}))`,content)
  ).join(''))

interface Slide { title: string, intro: string, source: string, alt: string, align: 'left'|'center'|'split' }

// One seekable GSAP tween per step. All dependent marks read the same scalar.
// Each stop has a separate custom property so a reverse seek also undoes later steps.
export function scene(stops: string[], draw: (p: Slide) => string) {
  return gsapScene(({root, parameters, gsap, color, durations, at: start}) => {
    const p = parameters as unknown as Slide
    if (stops.length !== durations.length) throw new Error(`Unexpected state count for ${p.title}`)
    frame(root, `
      .sg { position:absolute; inset:0; ${palette(isDark(color))} }
      .stage { position:absolute; inset:0 5.55cqw 12cqh; }
      .heading { position:absolute; top:4.4cqh; width:100%; }
      .heading strong { display:block; font:780 3.8cqw/1.06 var(--pm-font-site);
        letter-spacing:-.032em; text-wrap:balance; }
      .heading span { display:block; margin-top:1.45cqh; font:475 1.94cqw/1.2 var(--pm-font-sans);
        color:var(--c-muted); text-wrap:pretty; }
      .center .heading { text-align:center; }
      .split .heading { display:grid; grid-template-columns:1.06fr 1fr; gap:4cqw; align-items:center; top:3cqh; height:15cqh; }
      .split .heading strong { font-size:3.31cqw; }
      .split .heading span { font-size:1.98cqw; margin:0; }
      .diagram { position:absolute; width:100%; height:64.75cqh; top:19.1cqh;
        font-variant-numeric:tabular-nums; overflow:visible; }
      .source { position:absolute; bottom:0.2cqh; font-size:1.31cqw; font-weight:485; color:var(--c-muted); }
    `, `<div class="sg"><div class="stage ${p.align}">
        <div class="heading"><strong>${escape(p.title)}</strong><span>${escape(p.intro)}</span></div>
        <svg class="diagram" viewBox="0 0 1000 410" role="img" aria-label="${escape(p.alt)}">
          <g class="operation" style="${stops.map(s=>'--'+s+':1').join(';')}">${draw(p)}</g>
        </svg>
        <div class="source">${escape(p.source)}</div>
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
