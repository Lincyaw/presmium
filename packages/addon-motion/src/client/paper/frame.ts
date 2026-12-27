// The same 16:9 frame is used in the reading column, on a slide and in video.
// Its SVG layer is 160 × 90, with square units. Keep the lower 12% clear for captions.
export const TYPE = { tiny: 1.25, small: 1.5, label: 1.75, body: 2.0, lead: 2.6, title: 3.6, hero: 5.2 }

/** Reuse the paper’s colour roles in charts and text across light and dark themes. */
export const PALETTE = `
  --c-ink: var(--pm-color-ink); --c-muted: var(--pm-color-muted); --c-line: var(--pm-color-line); --c-line-strong: var(--pm-color-line-strong);
  --c-surface: var(--pm-color-surface); --c-sunk: var(--pm-color-sunk); --c-accent: var(--pm-color-accent); --c-accent-soft: var(--pm-color-accent-soft);
  --c-ours: var(--pm-color-category-6); --c-ours-soft: var(--pm-color-category-6-soft);
  --c-held: var(--pm-color-warn); --c-held-soft: var(--pm-color-warn-soft);
  --c-base: var(--pm-color-ink);
  --c-fit: color-mix(in srgb, var(--pm-color-ink) 62%, var(--pm-color-surface));
`

const ROOT = `.fx { position: absolute; inset: 0; container-type: size; overflow: hidden; font-family: var(--pm-font-sans);
  color: var(--pm-color-ink); line-height: 1.35; ${PALETTE} }`
const BASE = `
  * { box-sizing: border-box; }
  [data-fit-line] { white-space: nowrap; }
  .abs { position: absolute; }
  .muted { color: var(--pm-color-muted); }
  .mono { font-family: var(--pm-font-mono); }
  .num { font-variant-numeric: tabular-nums; }
  .note { font-size: ${TYPE.tiny}cqw; color: var(--pm-color-muted); white-space: nowrap; }
  .kw { position: absolute; white-space: nowrap; font-size: ${TYPE.lead}cqw; font-weight: 700; }
  .chip { display: inline-flex; align-items: center; gap: 0.5cqw; padding: 0.35cqw 1cqw; border-radius: 99cqw; white-space: nowrap;
    font-size: ${TYPE.small}cqw; font-weight: 650; }
  .card { position: absolute; border-radius: 1cqw; background: var(--pm-color-surface); border: 0.15cqw solid var(--pm-color-line-strong); }
  svg.layer { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; }
  svg.layer text { font-family: var(--pm-font-sans); fill: currentColor; }
`

/** Draw the scene's HTML into a 16:9 frame; `css` is scoped to it. */
export function frame(root: HTMLElement, css: string, html: string): HTMLElement {
  root.innerHTML = `<div class="fx"><style>${ROOT}@scope {${BASE}${css}}</style>${html}</div>`
  const canvas = root.firstElementChild as HTMLElement
  // Fit the actual glyphs to each fixed heading slot. The same character count can fill very different widths.
  for (const line of canvas.querySelectorAll<HTMLElement>('[data-fit-line]')) {
    const width = line.clientWidth
    if (!width || line.scrollWidth <= width) continue
    const size = parseFloat(getComputedStyle(line).fontSize) * 100 / canvas.clientWidth
    line.style.fontSize = `${size * (width - 1) / line.scrollWidth}cqw`
  }
  return canvas
}

export function escape(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')
}

/** Frame coordinates (x in cqw, y in cqh) to the units of the SVG layer, whose viewBox is "0 0 160 90". */
export const vx = (cqw: number) => cqw * 1.6
export const vy = (cqh: number) => cqh * 0.9
export const LAYER = 'viewBox="0 0 160 90"'

/**
 * Times inside a scene. `at(k)` is where state k starts; a beat is placed at a fraction of its state's length, so that
 * when a lecture gives each state the length of its step's voiceover, every beat moves with its sentence.
 */
export function clock(at: (k: number) => number, durations: readonly number[]) {
  const S = (k: number) => at(k) / 1000
  const D = (k: number) => (durations[k] ?? 0) / 1000
  /** The time, in seconds, `f` of the way through state k (f in [0, 1]). */
  const T = (k: number, f = 0) => S(k) + f * D(k)
  return { S, D, T }
}

/** A seeded generator (mulberry32), so every random choice is the same on every render. */
export function rng(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Is the page drawn dark? Decided from the surface colour the page shows. */
export function isDark(color: (name: string) => string): boolean {
  const [r = 255, g = 255, b = 255] = (color('surface').match(/[\d.]+/g) ?? []).map(Number)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 128
}

/** Superscript digits, for powers of ten written as text (10²³). */
export function sup(n: number | string): string {
  const map: Record<string, string> = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' }
  return String(n).split('').map(c => map[c] ?? c).join('')
}
