import { link, node, type NodeLabel } from '../parts.ts'
import { stage } from './stage.ts'

// input → process. Anchor the input and extend the chain to its right.
export default stage<{ nodes: NodeLabel[] }>(({ nodes }, { draw, tone, beat }) => {
  draw(`
    .flow { height: 100%; display: grid; grid-template-columns: repeat(${nodes.length}, 1fr); align-items: start; padding-top: 4cqh; }
    .hop { position: relative; }
    .part-link { position: absolute; width: 26%; left: -13%; top: 5.6cqh; }
  `, `<div class="flow">${nodes.map((n, i) => `<div class="hop">
    ${i ? link(tone) : ''}${node(n, i === 0 ? 'ink' : tone)}</div>`).join('')}</div>`)
  beat(0, '.hop:first-child', { autoAlpha: 0, yPercent: 8 })
  beat(1, '.hop + .hop', { autoAlpha: 0, xPercent: -24 })
})
