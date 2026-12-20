import { escape, TYPE } from '../frame.ts'
import { icon } from '../icons.ts'
import type { NodeLabel } from '../parts.ts'
import { stage } from './stage.ts'

// lead → list. Establish the contribution names first, then reveal what each delivers.
export default stage<{ items: NodeLabel[] }>(({ items }, { draw, a, T, D }) => {
  draw(`
    .contributions { height: 100%; display: grid; grid-template-rows: repeat(${items.length}, 1fr); }
    .item { display: grid; grid-template-columns: 8% 8% 30% 54%; align-items: center;
      border-top: 0.1cqw solid var(--c-line); position: relative; }
    .item:last-child { border-bottom: 0.1cqw solid var(--c-line); }
    .item .index { font-size: ${TYPE.body}cqw; font-weight: 550; color: var(--c-muted); font-family: var(--pm-font-mono); }
    .item .ic { font-size: 3.3cqw; color: var(--atom-tone); }
    .item b { font-size: ${TYPE.lead}cqw; }
    .item .detail { font-size: ${TYPE.body}cqw; font-weight: 500; color: var(--c-muted); }
    .item .rule { position: absolute; left: 0; top: -0.1cqw; width: 5%; height: 0.25cqw; background: var(--atom-tone); }
  `, `<div class="contributions">${items.map((item, i) => `<div class="item item-${i}">
    <span class="index">${String(i + 1).padStart(2, '0')}</span>${icon(item.icon)}
    <b>${escape(item.label)}</b><span class="detail">${escape(item.detail ?? '')}</span><i class="rule"></i>
  </div>`).join('')}</div>`)

  const slot = 0.8 / (items.length - 1)
  items.forEach((_, i) => {
    const row = `.item-${i}`
    const step = i ? 1 : 0
    const start = i ? 0.02 + slot * (i - 1) : 0.08
    const beat = i ? slot : 0.55
    const duration = D(step) * beat
    a.reveal(`${row} .rule`, T(step, start), { duration: duration * 0.3 })
    a.enter(`${row} .ic`, T(step, start + beat * 0.15), { from: 'scale', duration: duration * 0.38 })
    a.enter(`${row} .detail`, T(step, start + beat * 0.35), { from: 'left', duration: duration * 0.55 })
  })
})
