import { escape, TYPE } from '../frame.ts'
import { icon } from '../icons.ts'
import { delta } from '../parts.ts'
import { stage } from './stage.ts'

interface Ablation {
  fullLabel: string
  full: number
  metric: string
  unit?: string
  deltaUnit?: string
  decimals?: number
  modules: { label: string, without: number }[]
}

// full → remove. Each measurement removes exactly one module from the same reference.
export default stage<Ablation>((p, { draw, tone, a, T, D }) => {
  const { modules, decimals = 1, unit = '', deltaUnit = '' } = p
  const score = (value: number) => `<b>${value.toFixed(decimals)}<small>${escape(unit)}</small></b>`
  const checks = (removed: number) => modules.map((_, i) => i === removed
    ? '<span class="omitted">−</span>'
    : `<span class="kept">${icon('check')}</span>`).join('')

  draw(`
    .matrix { display: grid; height: 100%; grid-template-rows: repeat(${modules.length + 2}, 1fr); }
    .trial { display: grid; align-items: center; text-align: center; border-bottom: 0.09cqw solid var(--c-line);
      grid-template-columns: 20% repeat(${modules.length}, 1fr) 18% 22%; white-space: nowrap; font-size: ${TYPE.body}cqw; }
    .trial > :first-child { text-align: left; padding-left: 1.2cqw; font-size: ${TYPE.label}cqw; font-weight: 650; }
    .trial.labels { font-size: ${TYPE.label}cqw; color: var(--c-muted); font-weight: 600; }
    .trial.full { background: var(--atom-tone-soft); color: var(--atom-tone); }
    .trial .part-delta { justify-self: center; }
    .trial b small { font-size: 0.7em; margin-left: 0.15em; }
    .variant .kept { color: var(--c-muted); }
    .trial .ic { stroke-width: 4.5; }
    .omitted { justify-self: center; display: grid; place-items: center; width: 1.25em; height: 1.25em;
      border-radius: 50%; color: var(--atom-tone); background: var(--atom-tone-soft); font-weight: 800; line-height: 1; }
  `, `<div class="matrix">
    <div class="trial labels"><span></span>${modules.map(m => `<span>${escape(m.label)}</span>`).join('')}
      <span>${escape(p.metric)}</span><span>Δ</span></div>
    <div class="trial full"><span>${escape(p.fullLabel)}</span>${checks(-1)}${score(p.full)}<span>—</span></div>
    ${modules.map((m, i) => `<div class="trial variant variant-${i}">
      <span>− ${escape(m.label)}</span>${checks(i)}${score(m.without)}
      ${delta(p.full, m.without, deltaUnit, decimals, tone)}</div>`).join('')}
  </div>`)

  a.enter('.full .kept', T(0, 0.04), { from: 'scale' })
  a.enter('.full b', T(0, 0.25))
  const slot = 0.8 / modules.length
  modules.forEach((_, i) => {
    const row = `.variant-${i}`
    const start = 0.02 + slot * i
    const duration = D(1) * slot * 0.45
    a.enter(`${row} .kept`, T(1, start), { from: 'fade', stagger: 0, duration })
    a.enter(`${row} .omitted`, T(1, start), { from: 'scale', duration })
    a.enter(`${row} b`, T(1, start + slot * 0.32), { duration })
    a.enter(`${row} .part-delta`, T(1, start + slot * 0.55), { from: 'left', duration })
  })
})
