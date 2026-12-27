import { BRAND, MARK } from './brand.ts'
import { escape, frame as drawFrame, TYPE } from '@lincyaw/addon-motion/paper/frame'
export * from '@lincyaw/addon-motion/paper/frame'

const BRAND_CSS = `
  .brand { position: absolute; left: 2.4cqw; top: 2.4cqh; display: flex; align-items: center; gap: 0.7cqw; font-size: ${TYPE.small}cqw;
    color: var(--pm-color-muted); white-space: nowrap; }
  .brand b { color: var(--pm-color-ink); font-weight: 700; }
  .brand__m { width: 2.6cqw; height: 2.6cqw; border-radius: 0.6cqw; overflow: hidden; box-shadow: 0 0 0 0.1cqw var(--c-line-strong); }
  .brand__m svg { width: 100%; height: 100%; display: block; }
`

export function frame(root: HTMLElement, css: string, html: string): HTMLElement {
  return drawFrame(root, BRAND_CSS + css, html)
}

/** The film's docked mark, top left: the series' mark and name, and the paper's short name. */
export function brand(paper: string): string {
  return `<div class="brand"><span class="brand__m">${MARK}</span><span>${BRAND.name}</span><b>${escape(paper)}</b></div>`
}
