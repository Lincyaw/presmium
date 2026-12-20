import { escape } from '../frame.ts'
import { node, type NodeLabel } from '../parts.ts'
import { stage } from './stage.ts'

interface Branch { label: string, output: string }
interface Contrast { input: NodeLabel, before: Branch, after: Branch }

// baseline → alternative. One fixed input, two independently labelled paths.
export default stage<Contrast>(({ input, before, after }, { draw, a, T }) => {
  const branch = (b: Branch, cls: string) => `<div class="branch ${cls}"><span>${escape(b.label)}</span><b>${escape(b.output)}</b></div>`
  draw(`
    .fork { display: grid; height: 100%; grid-template-columns: 26% 19% 55%; align-items: center; }
    .fork svg.routes { width: 100%; height: 100%; overflow: visible; }
    .base { color: var(--c-muted); }
    .alt { color: var(--atom-tone); }
    .branch { display: flex; flex-direction: column; padding: 1.3cqh 2.1cqw; border-left: 0.35cqw solid currentColor;
      font-size: 1.7cqw; gap: 0.5cqh; }
    .branch b { font-size: 2.5cqw; }
    .branch.base b { color: var(--c-ink); }
    .branch.alt { background: var(--atom-tone-soft); }
    .outputs { display: grid; height: 100%; grid-template-rows: 1fr 1fr; align-items: center; }
  `, `<div class="fork">${node(input, 'ink')}
    <svg class="routes" viewBox="0 0 100 100" preserveAspectRatio="none" stroke="currentColor" stroke-width="1.6" fill="none">
      <path class="base" d="M0 50 C45 50 40 25 92 25 M86 21 L92 25 86 29"/>
      <path class="alt" d="M0 50 C45 50 40 75 92 75 M86 71 L92 75 86 79"/>
    </svg><div class="outputs">${branch(before, 'base')}${branch(after, 'alt')}</div></div>`)
  a.enter('.part-node', T(0, 0.02))
  for (const [i, cls] of ['base', 'alt'].entries()) {
    a.draw(`.routes .${cls}`, T(i, i ? 0.02 : 0.17))
    a.enter(`.branch.${cls}`, T(i, i ? 0.22 : 0.37), { from: 'left' })
  }
})
