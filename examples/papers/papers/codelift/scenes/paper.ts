import { RESULT_PATHS, diagram, accent, box, path, soft } from '@lincyaw/addon-motion/paper/diagram'
import { paperHeader } from '@lincyaw/addon-motion/paper/paper-header'

export { accent, arrow, at, bg, box, circle, fade, focus, ink, mid, move, muted, path, show, soft, swap, tint, txt } from '@lincyaw/addon-motion/paper/diagram'
export const header = paperHeader('ICLR 2027')
export const scene = diagram(header, palette)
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

export function mark(x:number,y:number,pass:boolean,size=32) {
  return `<g transform="translate(${x} ${y}) scale(${size/32})">
    ${box(-16,-16,32,32,pass?soft:paleBad,6)}
    ${path(pass?RESULT_PATHS.pass:RESULT_PATHS.fail,pass?accent:bad,3.4)}
  </g>`
}
