import { accent, arrow, at, box, diagram, ink, label, muted, show, soft } from '../diagram.ts'
import { comparison } from '../argument.ts'

interface Gate {
  example: string
  cases: { label: string, detail: string, decision: string }[]
  population: string
  rows: { label: string, value: number }[]
}

export default diagram()<Gate>(['cases', 'decisions', 'rates'], p => {
  const pitch = 320 / p.cases.length
  return show('var(--cases)', label(240, 41, 470, p.example, 27, ink, 700, 1)
    + p.cases.map((c, i) => at(0, 67 + (i + .5) * pitch,
      label(135, -5, 264, c.label, 23, ink, 700, 1)
      + label(135, 22, 264, c.detail, 20, muted, 500, 1)
      + show('var(--decisions)', arrow(281, 0, 318) + box(336, -25, 148, 50, soft, 10)
        + label(410, 8, 128, c.decision, 22, accent, 700, 1)))).join(''))
    + show('var(--rates)', label(776, 41, 425, p.population, 27, ink, 700, 1)
      + at(571, 163, comparison({ rows: p.rows, unit: '%' }, 407, 151)))
})
