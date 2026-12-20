import { d3Scene } from '@lincyaw/addon-motion/scene'
import { ATOM_CSS, type Tone } from '../atoms.ts'
import { escape, frame, TYPE } from '../frame.ts'

type D3 = Parameters<Parameters<typeof d3Scene>[0]>[0]['d3']
interface Pair { label: string, first: number, second: number }
interface Comparison {
  title: string
  alt: string
  rows: Pair[]
  firstLabel: string
  secondLabel: string
  unit: string
  decimals: number
  tone?: Tone
  context?: string
  source?: string
}

const muted = 'var(--c-muted)'
const accent = 'var(--atom-tone, var(--c-accent))'
const reveal = 'style="opacity:var(--comparison, 1)"'

// A 480 × 226 fragment. The hollow reference remains visible even when both values coincide.
export function dumbbell(d3: D3, rows: Pair[], firstLabel: string, secondLabel: string, unit: string, decimals: number): string {
  const [lo, hi] = d3.extent(rows.flatMap(row => [row.first, row.second])) as [number, number]
  const pad = lo === hi ? 10 ** -decimals : 0
  const x = d3.scaleLinear([lo - pad, hi + pad], [124, 440]).nice(4)
  const y = d3.scaleBand(d3.range(rows.length), [43, 184])
  const tickText = x.tickFormat(4, '~f')
  const ticks = x.ticks(4)
  const longest = Math.max(...ticks.map(t => tickText(t).length + unit.length))
  const stride = Math.max(1, Math.ceil((longest * 10 + 8) * (ticks.length - 1) / 316))
  const text = (cx: number, cy: number, value: string, color: string, anchor = 'start', size = 20) =>
    `<text x="${cx}" y="${cy}" fill="${color}" font-weight="580" font-size="${size}" text-anchor="${anchor}">${escape(value)}</text>`
  const reference = (cx: number, cy: number) =>
    `<circle cx="${cx}" cy="${cy}" r="10" fill="var(--c-surface)" stroke="${muted}" stroke-width="3"/>`
  const comparison = (cx: number, cy: number) => `<circle cx="${cx}" cy="${cy}" r="6.5" fill="${accent}"/>`
  const grid = ticks.filter((_,i) => i % stride === 0).map(t => {
    const value = tickText(t) + unit
    const anchor = x(t) + value.length * 5 > 478 ? 'end' : 'middle'
    return `<path d="M${x(t)} 43V184" stroke="var(--c-line)" stroke-width="1.5"/>
      ${text(x(t), 214, value, muted, anchor, 18)}`
  }).join('')
  const marks = rows.map(({ label, first, second }, i) => {
    const cy = y(i)! + y.bandwidth() / 2
    return `${text(3, cy + 7, label, 'var(--c-ink)', 'start', label.length > 8 ? 17 : 20)}
      <path ${reveal} d="M${x(first)} ${cy}H${x(second)}" stroke="${accent}" stroke-width="4"/>
      ${reference(x(first), cy)}
      <g ${reveal}>${comparison(x(second), cy)}</g>`
  }).join('')
  return `${reference(15, 18)}${text(38, 25, firstLabel, muted)}
    <g ${reveal}>${comparison(252, 18)}${text(273, 25, secondLabel, accent)}</g>
    ${grid}${marks}`
}

export default d3Scene(({ root, d3, at, durations, parameters }) => {
  const p = parameters as unknown as Comparison
  const { rows, unit, decimals } = p
  const format = (n: number) => n.toFixed(decimals) + escape(unit)
  const gap = (row: Pair) => Math.abs(row.second - row.first)
  const sorted = d3.sort(rows, gap)
  const narrow = sorted[0]!, wide = sorted[sorted.length - 1]!
  const formatGap = (row: Pair) => {
    const amount = gap(row).toFixed(decimals)
    return amount + (unit === '%' ? Number(amount) === 1 ? ' percentage point' : ' percentage points' : escape(unit))
  }
  const describe = (row: Pair, heading: string) =>
    `<div><span>${heading} · ${escape(row.label)}</span>${formatGap(row)}</div>`
  const finding = gap(narrow).toFixed(decimals) === gap(wide).toFixed(decimals)
    ? `All pairs have an absolute gap of ${formatGap(narrow)}.`
    : describe(narrow, 'Smallest gap') + describe(wide, 'Largest gap')

  const el = frame(root, `${ATOM_CSS}
    .pairs { position:absolute; inset:6cqh 6cqw 13cqh; font-variant-numeric:tabular-nums; }
    .pairs-heading { margin:0; font:780 ${TYPE.title}cqw/1.1 var(--pm-font-site); letter-spacing:-.025em; }
    .pairs p { font-size:${TYPE.body}cqw; color:var(--c-muted); margin:1.4cqh 0 0; }
    .pairs-body { position:absolute; inset:18cqh 0 auto; display:grid; grid-template-columns:35cqw 1fr; gap:3cqw; align-items:center; }
    .pairs svg { width:100%; opacity:var(--reference); }
    .pairs-values { grid-column:1; grid-row:1; }
    .pair-row { display:grid; grid-template-columns:1.05fr 1fr 1fr; align-items:center; gap:.8cqw;
      padding:1.25cqh 0; border-bottom:.12cqw solid var(--c-line); font-size:${TYPE.body}cqw; }
    .pair-row span { text-align:right; }
    .pair-row span:last-child { color:var(--atom-tone); }
    .pair-row span { padding:.5cqh .35cqw; border-radius:.5cqw; }
    .pair-row span:nth-child(2) { background:var(--c-sunk); }
    .pair-row span:last-child { background:color-mix(in srgb,var(--c-accent-soft) calc(100% * var(--comparison)),transparent); }
    .pair-row:first-child { font-size:${TYPE.label}cqw; font-weight:660; }
    .pairs-gap { position:absolute; top:62cqh; width:100%; display:flex; justify-content:space-around;
      text-align:center; font-size:${TYPE.lead}cqw; line-height:1.12; font-weight:680; opacity:var(--comparison); }
    .pairs-gap span { display:block; color:var(--c-muted); font-size:${TYPE.label}cqw; font-weight:550; margin-bottom:.6cqh; }
    .pairs-source { position:absolute; bottom:0; color:var(--c-muted); font-size:${TYPE.small}cqw; }
  `, `<div class="pairs atom-tone-${p.tone ?? 'accent'}">
    <div class="pairs-heading">${escape(p.title)}</div>
    ${p.context ? `<p>${escape(p.context)}</p>` : ''}
    <div class="pairs-body">
      <svg viewBox="0 0 480 226" role="img"><title>${escape(p.alt)}</title>
        ${dumbbell(d3, rows, p.firstLabel, p.secondLabel, unit, decimals)}
      </svg>
      <div class="pairs-values">
        <div class="pair-row"><b></b><span>${escape(p.firstLabel)}</span><span>${escape(p.secondLabel)}</span></div>
        ${rows.map(r => `<div class="pair-row"><b>${escape(r.label)}</b><span>${format(r.first)}</span><span>${format(r.second)}</span></div>`).join('')}
      </div>
    </div>
    <div class="pairs-gap">${finding}</div>
    ${p.source ? `<div class="pairs-source">${escape(p.source)}</div>` : ''}
  </div>`)
  return (ms: number) => {
    const phase = (k: number) => d3.easeCubicInOut(Math.max(0, Math.min(1, (ms - at(k)) / Math.min(500, durations[k]!))))
    el.style.setProperty('--reference', String(phase(0)))
    el.style.setProperty('--comparison', String(phase(1)))
  }
})
