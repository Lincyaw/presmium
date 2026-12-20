import { gsapScene } from '@lincyaw/addon-motion/scene'
import { escape, frame } from '../../kit/frame.ts'
import { clicks } from '../../kit/templates/stage.ts'
import { museum, type MuseumKind } from './museum.ts'

export default gsapScene(({ root, parameters: p, at, gsap, durations }) => {
  const cover = p.variant === 'cover'
  const words = (p.labels as string[]).map(escape)
  const ink = 'var(--c-ink)', accent = 'var(--c-accent)'
  const objects: MuseumKind[] = ['question', 'passage', 'gate', 'answer']
  const drawing = `<svg viewBox="0 0 480 450" class="drawing" fill="none" aria-hidden="true">
    <g stroke="var(--c-line-strong)" stroke-width="2">
      <path d="M120 75H331L399 143V409H120Z" fill="var(--c-sunk)"/>
      <path d="M94 50H305L373 118V384H94Z" fill="var(--c-surface)"/>
      <path d="M305 50V118H373" fill="var(--c-sunk)"/>
    </g>
    <path d="M126 92H240M126 116H195" stroke="${ink}" stroke-width="10"/>
    <path d="M126 151H330M126 171H277M126 325H209M126 345H242" stroke="var(--c-line-strong)" stroke-width="6"/>
    <path d="M42 243H436" stroke="${accent}" stroke-dasharray="5 8" stroke-width="3"/>
    <g class="sequence">${objects.map((name, i) => {
      const x = 57 + 119 * i
      return `<circle cx="${x}" cy="243" r="47" fill="var(--c-surface)" stroke="${accent}" stroke-width="3"/>` +
        museum(name, x, 243, 49, accent)
    }).join('')}</g></svg>`
  frame(root, `
    .headline { position: absolute; left: 6cqw; top: 14cqh; font: 810 7.35cqw/0.99 var(--pm-font-site);
      letter-spacing: -0.052em; }
    .headline div:last-child { color: var(--c-accent); }
    .deck { position: absolute; top: 60cqh; left: 6.3cqw; font: 560 2.55cqw/1.28 var(--pm-font-sans); }
    .drawing { position: absolute; width: 43cqw; right: 3.5cqw; top: 7cqh; }
    .contents { position: absolute; inset: 6cqh 6cqw 14cqh; }
    .contents b { font: 790 4.2cqw/1.15 var(--pm-font-site); letter-spacing: -0.035em; }
    .contents p { margin: 1.6cqh 0 4.5cqh; font-size: 2cqw; color: var(--c-muted); }
    .stops { display: grid; grid-template-rows: repeat(4, 1fr); grid-auto-flow: column; grid-template-columns: 1fr 1fr; column-gap: 5cqw; }
    .stop { display: flex; gap: 1.7cqw; align-items: center; border-top: 0.11cqw solid var(--c-line-strong);
      height: 13.3cqh; font: 690 2.35cqw var(--pm-font-site); letter-spacing: -0.015em; }
    .stop span { color: var(--c-accent); font: 550 1.7cqw var(--pm-font-mono); }
    .stop:last-child { color: var(--c-accent); }
  `, cover ? `<div class="headline">${words.map(w => `<div>${w}</div>`).join('')}</div>
      <div class="deck">${escape(String(p.intro))}</div>${drawing}`
    : `<div class="contents"><b>${escape(String(p.title))}</b><p>${escape(String(p.intro))}</p>
      <div class="stops">${words.map((w,i) => `<div class="stop"><span>${i === 7 ? 'A ' : '0'+(i+1)}</span>${w}</div>`).join('')}</div></div>`)
  const tl = gsap.timeline()
  clicks(tl, at, durations)(0, cover ? '.sequence' : '.stops', cover ? { x: -42, opacity: 0.1 } : { opacity: 0.35, yPercent: 5 })
  return tl
})
