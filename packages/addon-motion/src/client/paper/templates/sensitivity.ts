import { accent, at, circle, diagram, ink, label, mid, muted, show } from '../diagram.ts'

interface Sensitivity {
  metric: string
  firstLabel: string
  secondLabel: string
  rows: { label: string, first: number, second: number }[]
  unit?: string
  deltaUnit?: string
}

// A common slope scale makes opposite effects comparable without one line obscuring another.
export default diagram()<Sensitivity>(['baseline', 'change', 'delta'], p => {
  const extent = Math.max(...p.rows.map(r => Math.abs(r.second - r.first))) || 1
  const pitch = 335 / p.rows.length
  const change = 'var(--change)'
  const value = (v: number) => v + (p.unit ?? '')
  return show('var(--baseline)',
    label(130, 35, 245, p.metric, 23, muted, 620, 1)
    + label(374, 35, 215, p.firstLabel, 23, ink, 650, 1)
    + label(715, 35, 215, p.secondLabel, 23, ink, 650, 1)
    + show('var(--delta)', mid(921, 35, 'Δ', 26, muted))
    + p.rows.map(({ label: name, first, second }, i) => {
      const diff = second - first
      const y = pitch * .27 * diff / extent
      const tone = diff < 0 ? 'var(--pm-color-warn)' : diff ? accent : muted
      const delta = (diff > 0 ? '+' : '') + Number(diff.toFixed(4)) + (p.deltaUnit ?? p.unit ?? '')
      return at(0, 67 + (i + .5) * pitch,
        label(130, 8, 240, name, 23, ink, 650, 2)
        + label(344, y + 9, 145, value(first), 28, ink, 700, 1)
        + `<path d="M436 ${y}L624 ${-y}" stroke="${tone}" stroke-width="4" pathLength="1"
            stroke-dasharray="1" style="stroke-dashoffset:calc(1 - ${change})"/>`
        + circle(436, y, 8, ink)
        + show(change, circle(624, -y, 9, tone) + label(715, 9 - y, 146, value(second), 28, tone, 700, 1))
        + show('var(--delta)', label(910, 9, 175, delta, 25, tone, 720, 1)))
    }).join(''))
})
