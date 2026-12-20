import { escape } from '../frame.ts'
import { stage } from './stage.ts'

// expression → terms. Text notation keeps every term individually addressable.
interface Expression { terms: { symbol: string, label: string, operator?: string }[] }

export default stage<Expression>(({ terms }, { draw, beat }) => {
  draw(`
    .expression { display: flex; justify-content: center; }
    .term { display: grid; justify-items: center; text-align: center; width: ${72 / terms.length}cqw; }
    .symbol, .operator { font-size: 4.4cqw; font-weight: 650; line-height: 1.25; text-align: center; }
    .symbol { font-family: var(--pm-font-mono); }
    .operator { width: 5cqw; color: var(--c-muted); }
    .annotation { width: 100%; display: grid; justify-items: center; }
    .brace { width: 78%; height: 3cqh; overflow: visible; color: var(--atom-tone); }
    .explain { color: var(--atom-tone); font-size: 1.95cqw; font-weight: 650; padding-top: 2cqh; }
  `, `<div class="expression">${terms.map((t, i) => `
    ${i ? `<span class="operator">${escape(t.operator ?? '')}</span>` : ''}
    <div class="term"><div class="symbol">${escape(t.symbol)}</div>
      <div class="annotation"><svg viewBox="0 0 100 12" class="brace" preserveAspectRatio="none" fill="none" stroke="currentColor" stroke-width="1.7">
        <path d="M1 0 Q1 6 8 6 H43 Q50 6 50 12 Q50 6 57 6 H92 Q99 6 99 0"/></svg>
      <span class="explain">${escape(t.label)}</span></div></div>`).join('')}</div>`)
  beat(0, '.expression', { autoAlpha: 0, yPercent: 8 })
  beat(1, '.annotation', { autoAlpha: 0, yPercent: -25 })
})
