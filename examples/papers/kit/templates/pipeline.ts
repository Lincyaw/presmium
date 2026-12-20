import { link, node, type NodeLabel } from '../parts.ts'
import { stage } from './stage.ts'

// input → process. Keep the input in place while the signal traverses each edge.
export default stage<{ nodes: NodeLabel[] }>(({ nodes }, { draw, tone, a, T, D }) => {
  draw(`
    .flow { height: 100%; display: grid; grid-template-columns: repeat(${nodes.length}, 1fr); align-items: start; padding-top: 4cqh; }
    .hop { position: relative; }
    .part-link { position: absolute; width: 26%; left: -13%; top: 5.6cqh; }
  `, `<div class="flow">${nodes.map((n, i) => `<div class="hop hop-${i}">
    ${i ? link(tone) : ''}${node(n, i === 0 ? 'ink' : tone)}</div>`).join('')}</div>`)
  a.enter('.hop-0 .part-node', T(0, 0.04))
  nodes.slice(1).forEach((_, i) => {
    const slot = 0.8 / (nodes.length - 1)
    const start = 0.02 + slot * i
    const hop = `.hop-${i + 1}`
    a.reveal(`${hop} .part-link`, T(1, start), { duration: D(1) * slot * 0.48 })
    a.enter(`${hop} .part-node`, T(1, start + slot * 0.42), { from: 'left', duration: D(1) * slot * 0.58 })
  })
})
