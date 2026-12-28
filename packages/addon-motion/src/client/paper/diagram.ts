export { RESEARCH_PATHS, RESULT_PATHS } from '@lincyaw/kernel'
import { gsapScene } from '../scene.ts'
import { clock, escape, frame, isDark } from './frame.ts'
import { PAPER_HEADER_CSS, paperHeader, type PaperHeading } from './paper-header.ts'
import { focusFrame } from './focus.ts'

export const ink = 'var(--c-ink)', muted = 'var(--c-muted)', accent = 'var(--c-accent)'
export const soft = 'var(--c-accent-soft)', bg = 'var(--c-surface)', tint = 'var(--c-sunk)'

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

export const mono = (x: number, y: number, label: string | number, size = 21, fill = ink, anchor = 'start') =>
  `<g style="font-family:var(--pm-font-mono)">${txt(x, y, label, size, fill, 580, anchor)}</g>`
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

export interface Theme { venue?: string, tone?: 'accent' | 'ok' | 'warn' | 'danger', alt?: string }
export type Palette = (dark: boolean) => string

export function paperTheme({ tone }: Theme) {
  const key = tone === 'ok' || tone === 'warn' || tone === 'danger' ? tone : 'accent'
  return `--c-accent:var(--pm-color-${key}); --c-accent-soft:var(--pm-color-${key}-soft);
    color:var(--c-ink); background:var(--c-surface);`
}

/** Preserve word boundaries in Latin labels and allow breaks between CJK characters. */
export function lines(text: string, count: number) {
  const words = text.trim().match(/\s+|[\u0021-\u007e]+|./gu) ?? []
  const rows = ['']
  let remaining = text.trim().length
  for (const word of words) {
    const last = rows.length - 1, row = rows[last]!
    const target = remaining / (count - last)
    if (row.trim() && rows.length < count && word.trim() && row.length + word.length / 2 > target) {
      remaining -= row.length
      rows[last] = row.trimEnd()
      rows.push(word)
    } else rows[last] += word
  }
  return rows
}

export function label(x: number, y: number, width: number, text: string, size = 24, color = ink, weight = 600, maxLines = 3, anchor = 'middle') {
  const units = Array.from(text).reduce((total, char) => total + (char.charCodeAt(0) < 128 ? 0.56 : 1), 0)
  const rows = lines(text, Math.min(maxLines, Math.max(1, Math.ceil(units * size / width))))
  return `<g data-width="${width}">${rows.map((row, i) => txt(x, y + (i - (rows.length - 1) / 2) * size * 1.23, row, size, color, weight, anchor)).join('')}</g>`
}

/** A single clock per click. Each scalar is restored independently on a backward seek. */
export function diagram(header?: ReturnType<typeof paperHeader>, palette?: Palette) {
  return function scene<P = object>(stops: readonly string[], draw: (p: PaperHeading & Theme & P) => string) {
    return gsapScene(({ root, parameters, gsap, color, durations, at: start }) => {
      const p = parameters as unknown as PaperHeading & Theme & P
      if (stops.length !== durations.length) throw new Error(`Unexpected state count for ${p.title}`)
      const heading = header ? header(p, stops) : paperHeader(p.venue ?? '')({ title: p.title, sectionCue: p.sectionCue })
      const el = frame(root, `
        .operation { position:absolute; inset:0; ${palette ? palette(isDark(color)) : paperTheme(p)} }
        .stage { position:absolute; inset:0 5.55cqw 12cqh; }
        ${PAPER_HEADER_CSS}
        ${header ? '' : '.paper-header strong { min-width:0; display:block; overflow-wrap:anywhere; }'}
        .diagram { position:absolute; width:100%; height:66cqh; top:${p.intro ? 20 : 17.5}cqh;
          font-variant-numeric:tabular-nums; overflow:visible; }
      `, `<div class="operation" style="${stops.map(s => '--' + s + ':1').join(';')}">${heading}<div class="stage">
          <svg class="diagram" viewBox="0 0 1000 410" role="img" aria-label="${escape(p.alt ?? p.title)}">
            ${draw(p)}
          </svg>
        </div></div>`)
      if (!header) {
        const title = el.querySelector<HTMLElement>('.paper-header strong')!
        // Prefer a single line, then let long titles wrap within the space above the drawing.
        for (let size = 3.2; size >= 1.2; size -= 0.15) {
          const height = el.clientWidth * (size > 2.8 ? 0.045 : 0.062)
          if (title.offsetHeight <= height) break
          title.style.fontSize = size + 'cqw'
        }
      }
      for (const t of el.querySelectorAll<SVGTextElement>('[data-width] > text')) {
        const width = Number(t.parentElement!.dataset.width)
        if (t.getComputedTextLength() <= width) continue
        t.setAttribute('textLength', String(width))
        t.setAttribute('lengthAdjust', 'spacingAndGlyphs')
      }
      const timeline = gsap.timeline()
      const { S, D } = clock(start, durations)
      stops.forEach((key, i) => {
        const prop = '--' + key
        timeline.fromTo('.operation', { [prop]: 0 }, {
          [prop]: 1, ease: 'power2.inOut', duration: Math.min(0.5, D(i)), immediateRender: true,
        }, S(i))
      })
      return timeline
    })
  }
}
