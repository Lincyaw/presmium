import { gsapScene } from '@lincyaw/addon-motion/scene'
import { escape, frame } from '../../kit/frame.ts'

export interface Lesson {
  variant: string
  arrangement: 'stack' | 'pair' | 'center' | 'chapter'
  chapter?: string
  title: string
  intro: string
  alt: string
}

const txt = (x: number, y: number, label: string | number, size = 24, fill = 'var(--c-ink)', weight = 600, anchor = 'middle') =>
  `<text x="${x}" y="${y}" fill="${fill}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}">${escape(String(label))}</text>`
const box = (x: number, y: number, w: number, h: number, fill = 'var(--c-sunk)', radius = 14, stroke = 'none') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`
const line = (x1: number, y1: number, x2: number, y2: number, color = 'var(--c-line-strong)', width = 3) =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`
function arrow(x1: number, y1: number, x2: number, y2: number, color = 'var(--c-accent)') {
  const angle = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI
  return line(x1, y1, x2, y2, color, 4) +
    `<path transform="translate(${x2} ${y2}) rotate(${angle})" d="M-12 -9L0 0L-12 9" stroke="${color}" fill="none" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>`
}

type Move = [step: number, selector: string, from: Record<string, number | string>]
export interface Tools {
  txt: typeof txt
  box: typeof box
  line: typeof line
  arrow: typeof arrow
  beat: (...move: Move) => void
}

export function lessonFrame(root: HTMLElement, p: Lesson, drawing: string) {
  const style = p.arrangement
  const paired = style === 'pair'
  const size = paired ? (p.title.length > 34 ? 3.12 : 3.55) : p.title.length > 36 ? 3.7 : 4.05
  return frame(root, `
    .lesson-page { position: absolute; inset: 0 5.6cqw 12cqh; }
    .heading { position: absolute; top: 3.8cqh; width: 100%; }
    .title { font: 780 ${size}cqw/1.06 var(--pm-font-site); letter-spacing: -0.033em; text-wrap: balance; }
    .intro { color: var(--c-muted); margin-top: 1.45cqh; font: 455 1.97cqw/1.23 var(--pm-font-sans); text-wrap: pretty; }
    .chapter-name { position: absolute; top: 2.2cqh; right: 0; color: var(--c-accent);
      font: 600 1.54cqw/1.1 var(--pm-font-mono); }
    .picture { position: absolute; left: 0; top: 21cqh; width: 100%; height: 64.7cqh;
      font-family: var(--pm-font-sans); font-variant-numeric: tabular-nums; overflow: visible; }
    .center .heading { text-align: center; }
    .pair .heading { display: grid; grid-template-columns: 1fr 1fr; column-gap: 4.2cqw; align-items: center;
      height: 15cqh; top: 3cqh; }
    .pair .intro { margin-top: 0; font-size: 1.93cqw; }
  `, `<div class="lesson-page ${style}">
    <div class="heading">
      <div class="title">${escape(p.title)}</div>
      <div class="intro">${escape(p.intro)}</div>
      ${style === 'chapter' ? `<div class="chapter-name">${escape(p.chapter ?? '')}</div>` : ''}
    </div>
    <svg class="picture" viewBox="0 0 1000 410" role="img"><title>${escape(p.alt)}</title>${drawing}</svg>
  </div>`)
}

// A single timeline owns every state. Build the SVG before resolving its scoped targets.
export function teach(build: (p: Lesson, tools: Tools) => string) {
  return gsapScene(({ root, gsap, at, durations, parameters }) => {
    const p = parameters as unknown as Lesson
    const moves: Move[] = []
    const drawing = build(p, { txt, box, line, arrow, beat: (...move) => { moves.push(move) } })
    lessonFrame(root, p, drawing)
    if (moves.length !== durations.length || moves.some(([step], i) => step !== i)) {
      throw new Error(`Expected one operation per step in ${p.variant}`)
    }
    const tl = gsap.timeline()
    for (const [step, selector, from] of moves) {
      const timing = { duration: Math.min(500, durations[step]!) / 1000, immediateRender: true, ease: 'power2.inOut' }
      const phase = Object.keys(from).find(key => key.startsWith('--'))
      // CSS variables on detached SVGs have no computed value. Give the clock both endpoints.
      if (phase) {
        const to = { [phase]: 1 - Number(from[phase]), ...('opacity' in from ? { opacity: 1 } : {}) }
        tl.fromTo(selector, from, { ...to, ...timing }, at(step) / 1000)
      } else {
        tl.from(selector, { ...from, ...timing }, at(step) / 1000)
      }
    }
    return tl
  })
}
