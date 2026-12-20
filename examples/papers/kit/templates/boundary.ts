import { escape } from '../frame.ts'
import { icon } from '../icons.ts'
import { stage } from './stage.ts'

interface List { label: string, items: string[] }

// scope → limits. Retain the verified conditions while exposing the open questions.
export default stage<{ scope: List, limits: List }>(({ scope, limits }, { draw, a, T, D }) => {
  function column(group: List, key: 'scope' | 'limits') {
    const symbol = key === 'scope' ? 'check' : 'question'
    return `<div class="${key}">
      <div class="rule"></div>
      <b>${escape(group.label)}</b>
      ${group.items.map(item => `<div class="condition">${icon(symbol)}${escape(item)}</div>`).join('')}
    </div>`
  }
  draw(`
    .boundary { display: grid; grid-template-columns: 1fr 1fr; gap: 6cqw; color: var(--atom-tone); }
    .limits { color: var(--c-muted); }
    .rule { height: 0.32cqw; background: currentColor; }
    .limits .rule { background: none; border-top: 0.32cqw dashed currentColor; }
    .boundary b { display: block; margin: 1.5cqh 0 2cqh; font-size: 2.6cqw; }
    .condition { display: flex; align-items: center; gap: 1.2cqw; font-size: 2.1cqw; line-height: 1.85;
      color: var(--c-ink); }
    .condition .ic { font-size: 2.45cqw; color: var(--atom-tone); }
    .limits .ic { color: var(--c-muted); }
  `, `<div class="boundary">${column(scope, 'scope')}${column(limits, 'limits')}</div>`)
  for (const [i, key] of ['scope', 'limits'].entries()) {
    a.reveal(`.${key} .rule`, T(i, 0.02))
    a.enter(`.${key} b`, T(i, 0.08), { from: 'fade' })
    a.enter(`.${key} .condition`, T(i, 0.19), { from: 'left', stagger: D(i) * 0.12 })
  }
})
