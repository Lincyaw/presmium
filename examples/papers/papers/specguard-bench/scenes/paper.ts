import { diagram, accent, path, show } from '@lincyaw/addon-motion/paper/diagram'
import { paperHeader } from '@lincyaw/addon-motion/paper/paper-header'
import data from './data/results.json'

export { accent, arrow, at, bg, box, focus, ink, mid, mono, muted, path, show, soft, swap, tint, txt } from '@lincyaw/addon-motion/paper/diagram'
export const header = paperHeader('ICLR 2027')
export const D = data
export const scene = diagram(header, palette)
export const good = 'var(--sg-pass)', bad = 'var(--sg-fail)', sample = 'var(--sg-input)'
export const paleGood = 'var(--sg-pass-soft)', paleBad = 'var(--sg-fail-soft)'

// Adapt the rule, witness and verdict marks from the construction figure.
// Keep focusFrame and the ECharts layers on the same local palette.
export function palette(dark: boolean) {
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
