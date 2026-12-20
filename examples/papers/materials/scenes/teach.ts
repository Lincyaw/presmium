import { gsapScene } from '@lincyaw/addon-motion/scene'
import { escape, frame } from '../../kit/frame.ts'

export interface Lesson {
  variant: string
  arrangement: 'chapter' | 'figure' | 'instruction' | 'result' | 'center' | 'aside' | 'portrait' | 'rule' | 'demonstration'
  chapter?: string
  title: string
  intro?: string
  cue?: string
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

// A single timeline owns every state. Build the SVG before resolving its scoped targets.
export function teach(build: (p: Lesson, tools: Tools) => string) {
  return gsapScene(({ root, gsap, at, durations, parameters }) => {
    const p = parameters as unknown as Lesson
    const moves: Move[] = []
    const drawing = build(p, { txt, box, line, arrow, beat: (...move) => { moves.push(move) } })
    const title = `<div class="title">${escape(p.title)}</div>`
    const intro = `<div class="intro">${escape(p.intro ?? '')}</div>`
    const cue = `<div class="cue">${escape(p.cue ?? '')}</div>`
    const viewBox = p.arrangement === 'portrait' ? '0 0 580 430' : '0 0 1000 340'
    const picture = `<svg class="picture" viewBox="${viewBox}" role="img"><title>${escape(p.alt)}</title>${drawing}</svg>`
    const arrangements = {
      chapter: `<div class="chapter-name">${escape(p.chapter ?? '')}</div>${title}${intro}${picture}`,
      demonstration: `${title}${intro}${picture}`,
      figure: `${title}${picture}${cue}`,
      instruction: `<div class="pair">${title}${intro}</div>${picture}`,
      result: `${picture}<div class="pair">${title}${cue}</div>`,
      center: `${title}${picture}${cue}`,
      aside: `${title}${picture}<div class="reason">${intro}${cue}</div>`,
      portrait: `${picture}<div class="reason">${title}${intro}${cue}</div>`,
      rule: `${title}${intro}${picture}${cue}`,
    }
    frame(root, `
      .lesson-page { position: absolute; inset: 0 5.6cqw 12cqh; }
      .title { font: 790 ${p.title.length > 36 ? 3.85 : 4.24}cqw/1.08 var(--pm-font-site);
        letter-spacing: -0.034em; text-wrap: balance; }
      .intro, .cue { font: 470 2.05cqw/1.27 var(--pm-font-sans); text-wrap: pretty; }
      .intro { color: var(--c-muted); }
      .picture { position: absolute; left: 0; width: 100%; height: 53.6cqh;
        font-family: var(--pm-font-sans); font-variant-numeric: tabular-nums; overflow: visible; }
      .lesson-page > .title { position: absolute; top: 6.2cqh; }
      .lesson-page > .intro { position: absolute; top: 17.1cqh; }
      .lesson-page > .cue { position: absolute; bottom: 3cqh; width: 100%; }
      .chapter .title { font-size: ${p.title.length > 29 ? 4.32 : 4.9}cqw; }
      .chapter-name { position: absolute; top: 8.8cqh; right: 0; color: var(--c-accent);
        font: 590 1.72cqw/1.1 var(--pm-font-mono); }
      .chapter .intro { top: 18cqh; }
      .chapter .picture, .demonstration .picture { top: 29cqh; }
      .figure .picture, .center .picture { top: 20.4cqh; }
      .center { text-align: center; }
      .center > .title { width: 100%; }
      .center > .cue { font: 660 2.22cqw/1.18 var(--pm-font-site); }
      .pair { position: absolute; left: 0; right: 0; display: grid;
        grid-template-columns: 1.04fr 1fr; gap: 4cqw; align-items: center; height: 22cqh; }
      .pair .title { font-size: ${p.title.length > 34 ? 3.58 : 3.92}cqw; }
      .pair .intro, .pair .cue { font-size: 2.08cqw; }
      .instruction .pair { top: 3.9cqh; }
      .instruction .picture { top: 30.5cqh; }
      .result .pair { bottom: 1.5cqh; }
      .result .picture { top: 6.2cqh; }
      .reason { position: absolute; display: flex; flex-direction: column; justify-content: center; gap: 3.8cqh; }
      .reason .cue { font-weight: 590; }
      .aside .picture { top: 20cqh; width: 64.8cqw; height: 60cqh; }
      .aside .reason { inset: 20cqh 0 8cqh 67.6cqw; }
      .aside .reason > div { font-size: 1.88cqw; }
      .portrait .picture { left: auto; right: 0; width: 53.5cqw; top: 8.5cqh; height: 72cqh; }
      .portrait .reason { inset: 4cqh 57cqw 1cqh 0; }
      .portrait .title { font-size: 4.22cqw; }
      .portrait .reason .cue { color: var(--c-accent); font-size: 1.96cqw; }
      .aside[data-scene="choose-audience"] .picture { width: 66cqw; }
      .rule .picture { top: 25cqh; height: 49cqh; }
      .rule .intro { color: var(--c-ink); font-weight: 580; }
    `, `<div class="lesson-page ${p.arrangement}" data-scene="${escape(p.variant)}">${arrangements[p.arrangement]}</div>`)
    const tl = gsap.timeline()
    for (const [step, selector, from] of moves) {
      tl.from(selector, { ...from, duration: Math.min(500, durations[step]!) / 1000,
        immediateRender: true, ease: 'power2.inOut' }, at(step) / 1000)
    }
    return tl
  })
}
