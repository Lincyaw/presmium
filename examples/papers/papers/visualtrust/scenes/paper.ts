import { diagram } from '@lincyaw/addon-motion/paper/diagram'
import { paperHeader } from '@lincyaw/addon-motion/paper/paper-header'
import { escape } from '@lincyaw/addon-motion/paper/frame'
import data from './data/results.json'

export { accent, arrow, at, bg, box, circle, fade, focus, ink, mid, muted, path, show, soft, swap, tint, txt } from '@lincyaw/addon-motion/paper/diagram'
export const header = paperHeader('ICLR 2027')
export const D = data
export const scene = diagram(header, palette)
export const bad = 'var(--vt-claim)', yellow = 'var(--vt-wheel)'
export const paleBad = 'var(--vt-claim-soft)'
export const pct = (value:number) => value.toFixed(1) + '%'

// The experimental figures pair a green-blue signal with a red-violet claim.
// A yellow body on the cover anticipates the first video.
export function palette(dark: boolean) {
  return `
    --c-ink:color-mix(in srgb, var(--pm-color-ink) 90%, var(--pm-color-category-7));
    --c-surface:color-mix(in srgb, var(--pm-color-surface) 96%, var(--pm-color-category-7-soft));
    --c-accent:color-mix(in srgb, var(--pm-color-ok) ${dark ? 58 : 49}%, var(--pm-color-category-7));
    --c-accent-soft:color-mix(in srgb, var(--c-accent) 11%, var(--c-surface));
    --c-sunk:color-mix(in srgb, var(--c-ink) 6%, var(--c-surface));
    --vt-claim:color-mix(in srgb, var(--pm-color-category-3) 46%, var(--pm-color-category-6));
    --vt-claim-soft:color-mix(in srgb, var(--vt-claim) 11%, var(--c-surface));
    --vt-wheel:color-mix(in srgb, var(--c-held) 78%, var(--pm-color-category-8-soft));
    color:var(--c-ink); background:var(--c-surface);`
}

export const photo = (src:string,x:number,y:number,w:number) =>
  `<image href="${escape(src)}" x="${x}" y="${y}" width="${w}" height="${w*9/16}" />`
