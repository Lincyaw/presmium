import { escape } from '../frame.ts'
import { node, type NodeLabel } from '../parts.ts'
import { stage } from './stage.ts'

interface Branch { label: string, output: string }
interface Contrast { input: NodeLabel, before: Branch, after: Branch }

// baseline → alternative. One fixed input, two independently labelled paths.
export default stage<Contrast>(({ input, before, after }, { draw, beat }) => {
  const branch = (b: Branch, cls: string) => `<div class="branch ${cls}"><span>${escape(b.label)}</span><b>${escape(b.output)}</b></div>`
  draw(`
    .fork { --upper: 1; --lower: 1; display: grid; height: 100%; grid-template-columns: 26% 19% 55%; align-items: center; }
    .fork svg.routes { width: 100%; height: 100%; overflow: visible; }
    .base { --branch: var(--upper); color: var(--c-muted); }
    .routes path { stroke-dasharray: 1; stroke-dashoffset: calc(1 - var(--branch)); }
    .alt { --branch: var(--lower); color: var(--atom-tone); }
    .branch { opacity: var(--branch); transform: translateX(calc((var(--branch) - 1) * 9%));
      display: flex; flex-direction: column; padding: 1.3cqh 2.1cqw; border-left: 0.35cqw solid currentColor;
      font-size: 1.7cqw; gap: 0.5cqh; }
    .branch b { font-size: 2.5cqw; }
    .branch.base b { color: var(--c-ink); }
    .branch.alt { background: var(--atom-tone-soft); }
    .outputs { display: grid; height: 100%; grid-template-rows: 1fr 1fr; align-items: center; }
  `, `<div class="fork">${node(input, 'ink')}
    <svg class="routes" viewBox="0 0 100 100" preserveAspectRatio="none" stroke="currentColor" stroke-width="1.6" fill="none">
      <path pathLength="1" class="base" d="M0 50 C45 50 40 25 92 25 L86 21 L92 25 86 29"/>
      <path pathLength="1" class="alt" d="M0 50 C45 50 40 75 92 75 L86 71 L92 75 86 79"/>
    </svg><div class="outputs">${branch(before, 'base')}${branch(after, 'alt')}</div></div>`)
  beat(0, '.fork', { '--upper': 0 })
  beat(1, '.fork', { '--lower': 0 })
})
