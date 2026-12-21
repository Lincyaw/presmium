import { gsapScene, matchMathTerms } from '@lincyaw/addon-motion/scene'

// LaTeX derivation & matching-term morph: renders each step with `math()` (KaTeX) and moves
// `\htmlData{term=...}{...}` terms cleanly into their new positions via `matchMathTerms()`.
// Pass `parameters.equations` (an array of LaTeX strings) and optional `parameters.accentTerm`
// to reuse this scene for any formula derivation.
const DEFAULT_EQUATIONS = [
  '\\htmlData{term=a}{a}\\htmlData{term=x}{x} \\htmlData{term=plus}{+} \\htmlData{term=b}{b} \\htmlData{term=eq}{=} \\htmlData{term=c}{c}',
  '\\htmlData{term=a}{a}\\htmlData{term=x}{x} \\htmlData{term=eq}{=} \\htmlData{term=c}{c} \\htmlData{term=minus}{-} \\htmlData{term=b}{b}',
  '\\htmlData{term=x}{x} \\htmlData{term=eq}{=} \\frac{\\htmlData{term=c}{c} \\htmlData{term=minus}{-} \\htmlData{term=b}{b}}{\\htmlData{term=a}{a}}',
]

export default gsapScene(({ root, gsap, at, durations, color, math, parameters }) => {
  const equations = Array.isArray(parameters.equations) && parameters.equations.length >= 2
    ? parameters.equations.map(String)
    : DEFAULT_EQUATIONS
  const accentTerm = typeof parameters.accentTerm === 'string' ? parameters.accentTerm : 'x'

  root.innerHTML = `
    <style>
      @scope {
        :scope {
          position: relative;
          width: 100%;
          height: 100%;
          display: grid;
          place-items: center;
          color: var(--pm-color-ink);
          font-family: var(--pm-font-sans);
        }
        .mm-stage {
          position: relative;
          width: 88%;
          height: 60%;
        }
        .mm-eq {
          position: absolute;
          inset: 0;
          display: grid;
          place-items: center;
          font-size: 6.2cqw;
          line-height: 1.2;
          pointer-events: none;
        }
        .mm-eq .katex-display {
          margin: 0;
        }
      }
    </style>
    <div class="mm-stage">
      ${equations.map((tex, i) => `<div class="mm-eq" data-eq="${i}">${math(tex, { display: true })}</div>`).join('')}
    </div>`

  const layers = [...root.querySelectorAll<HTMLElement>('.mm-eq')]
  const accent = color('accent')
  for (const el of root.querySelectorAll<HTMLElement>(`[data-term="${accentTerm}"]`)) {
    el.style.color = accent
  }

  const T = (k: number, f: number) => (at(k) + f * (durations[k] ?? 1000)) / 1000
  const D = (k: number, f: number) => (f * (durations[k] ?? 1000)) / 1000

  layers.forEach((layer, i) => gsap.set(layer, { opacity: i === 0 ? 1 : 0 }))

  const tl = gsap.timeline()
  // Step 0: clean entrance of the initial equation.
  tl.from(layers[0]!, { opacity: 0, y: 12, duration: D(0, 0.55), ease: 'power2.out' }, T(0, 0))

  // Steps 1..N-1: match tagged terms between consecutive equations and glide them into place.
  for (let i = 1; i < layers.length; i++) {
    const prev = layers[i - 1]!
    const next = layers[i]!
    const { matched, leaving } = matchMathTerms(prev, next)
    const matchedTargets = matched.map(m => m.to)
    const start = T(i, 0)
    const moveDur = D(i, 0.72)

    if (matchedTargets.length) gsap.set(matchedTargets, { opacity: 0 })

    // Leaving terms fade out cleanly as the morph begins.
    if (leaving.length) {
      tl.to(leaving, { opacity: 0, scale: 0.84, duration: moveDur * 0.45, ease: 'power2.in' }, start)
    }

    // Matching terms fly directly onto their exact glyph boxes in the next equation.
    for (const m of matched) {
      tl.to(m.from, {
        x: m.dx,
        y: m.dy,
        scaleX: m.scaleX,
        scaleY: m.scaleY,
        duration: moveDur,
        ease: 'power2.inOut',
      }, start)
    }

    // Reveal the target equation's new structure (e.g. minus sign, fraction bar) while terms arrive.
    tl.to(next, { opacity: 1, duration: moveDur * 0.55, ease: 'power1.out' }, start + moveDur * 0.4)

    // Atomic handoff at landing so the resting frame is the crisp native KaTeX layout.
    const land = start + moveDur
    tl.set(prev, { opacity: 0 }, land)
    if (matchedTargets.length) tl.set(matchedTargets, { opacity: 1 }, land)
  }

  return tl
})
