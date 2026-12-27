import { gsapScene } from '../../scene.ts'
import type { Tone } from '../atoms.ts'
import { clock, escape, frame, TYPE } from '../frame.ts'
import { PART_CSS } from '../parts.ts'

interface Heading {
  title: string
  context?: string
  tone?: Tone
}

type Context = Parameters<Parameters<typeof gsapScene>[0]>[0]
type Timeline = ReturnType<Context['gsap']['timeline']>

// Each call registers a single transition anchored to a click. No sub-beats or stagger.
export function clicks(tl: Timeline, at: Context['at'], durations: Context['durations']) {
  const { T, D } = clock(at, durations)
  return (step: 0 | 1, selector: string, from: Record<string, number | string>) => {
    tl.from(selector, {
      ...from, duration: Math.min(0.5, D(step)), ease: 'power2.inOut', immediateRender: true,
    }, T(step))
  }
}

type Tools = {
  beat: ReturnType<typeof clicks>
  tone: Tone
  draw: (css: string, body: string) => void
}

/** Two beats per template. Each page supplies its own labels and state durations. */
export function stage<P>(build: (p: P & Heading, tools: Tools) => void) {
  return gsapScene(({ root, gsap, at, durations, parameters }) => {
    // The definition in the catalogue validates each block before it is rendered.
    const p = parameters as unknown as P & Heading
    const tone = p.tone ?? 'accent'
    const tl = gsap.timeline()
    function draw(css: string, body: string) {
      frame(root, `${PART_CSS}
        .stage { position: absolute; inset: 0; font-variant-numeric: tabular-nums; }
        .stage-title { position: absolute; top: 9cqh; left: 6cqw; right: 6cqw; font-size: ${p.title.length > 36 ? TYPE.title : 4.2}cqw;
          font-family: var(--pm-font-site); font-weight: 780; line-height: 1.15; letter-spacing: -0.025em; }
        .stage-context { position: absolute; top: 18cqh; left: 6cqw; right: 6cqw; color: var(--c-muted); font-size: ${TYPE.body}cqw; line-height: 1.3; }
        .stage-body { position: absolute; inset: ${p.context ? 28 : 23}cqh 6cqw auto; height: ${p.context ? 41 : 49}cqh; }
        ${css}
      `, `
        <div class="stage atom-tone-${escape(tone)}">
          <div class="stage-title" data-fit-line>${escape(p.title)}</div>
          ${p.context ? `<div class="stage-context" data-fit-line>${escape(p.context)}</div>` : ''}
          <div class="stage-body">${body}</div>
        </div>`)
    }
    build(p, { beat: clicks(tl, at, durations), tone, draw })
    return tl
  })
}
