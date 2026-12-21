import { gsapScene } from '@lincyaw/addon-motion/scene'
import { escape, frame, isDark } from '../../../kit/frame.ts'
import { PAPER_HEADER_CSS, paperHeader, type PaperHeading } from '../../../kit/paper-header.ts'
import { focusFrame } from '../../../kit/focus.ts'

export const header = paperHeader('ICLR 2027')
export const ink = 'var(--c-ink)', muted = 'var(--c-muted)', accent = 'var(--c-accent)'
export const soft = 'var(--c-accent-soft)', bg = 'var(--c-surface)', tint = 'var(--c-sunk)'
export const bad = 'var(--cl-fail)', paleBad = 'var(--cl-error)', gold = 'var(--pm-color-warn)'
export const warm = 'var(--pm-color-warn-soft)'

// The paper's pass/fail pair is also the grammar of the matrix, timeline and benchmark plots.
export function palette(dark:boolean) {
  return `
    --c-ink:color-mix(in srgb, var(--pm-color-ink) 89%, var(--pm-color-ok));
    --c-surface:color-mix(in srgb, var(--pm-color-surface) 92%, var(--pm-color-warn-soft));
    --c-accent:color-mix(in srgb, var(--pm-color-ok) ${dark ? 91 : 84}%, var(--pm-color-ink));
    --c-accent-soft:color-mix(in srgb, var(--c-accent) 12%, var(--c-surface));
    --cl-fail:color-mix(in srgb, var(--pm-color-danger) 85%, var(--pm-color-category-2));
    --cl-error:color-mix(in srgb, var(--cl-fail) 10%, var(--c-surface));
    --c-sunk:color-mix(in srgb, var(--c-ink) 6%, var(--c-surface));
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


export function mark(x:number,y:number,pass:boolean,size=32) {
  return `<g transform="translate(${x} ${y}) scale(${size/32})">
    ${box(-16,-16,32,32,pass?soft:paleBad,6)}
    ${path(pass?'M-8 0L-2 6 9 -7':'M-6 -6L6 6M-6 6L6 -6',pass?accent:bad,3.4)}
  </g>`
}
export const move = (x:string,y:string,content:string) =>
  `<g style="transform:translate(calc(${x}),calc(${y}))">${content}</g>`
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

interface Slide extends PaperHeading { alt: string }

// One seekable GSAP tween per step. All dependent marks read the same scalar.
// Each stop has a separate custom property so a reverse seek also undoes later steps.
export function scene<P = object>(stops: string[], draw: (p: Slide & P) => string) {
  return gsapScene(({root, parameters, gsap, color, durations, at: start}) => {
    const p = parameters as unknown as Slide & P
    if (stops.length !== durations.length) throw new Error(`Unexpected state count for ${p.title}`)
    frame(root, `
      .cl { position:absolute; inset:0; ${palette(isDark(color))} }
      .stage { position:absolute; inset:0 5.55cqw 12cqh; }
      ${PAPER_HEADER_CSS}
      .diagram { position:absolute; width:100%; height:66cqh; top:${p.intro ? 20 : 17.5}cqh;
        font-variant-numeric:tabular-nums; overflow:visible; }
    `, `<div class="cl operation" style="${stops.map(s=>'--'+s+':1').join(';')}">${header(p,stops)}<div class="stage">
        <svg class="diagram" viewBox="0 0 1000 410" role="img" aria-label="${escape(p.alt)}">
          ${draw(p)}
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
