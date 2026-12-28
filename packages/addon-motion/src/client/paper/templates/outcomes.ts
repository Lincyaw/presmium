import { RESULT_PATHS, accent, at, box, diagram, ink, label, mid, muted, path, show, soft, tint } from '../diagram.ts'
import { scores, type Outcome } from '../outcomes.ts'

interface Outcomes {
  rows: Outcome[]
  firstLabel: string
  secondLabel: string
  rawLabel: string
  weightedLabel: string
}

export default diagram()<Outcomes>(['checks', 'counts', 'weighted'], p => {
  const { fraction, reward } = scores(p.rows)
  const raw = 'var(--counts)', weighted = 'var(--weighted)'
  const rowHeight = 225 / p.rows.length
  const names = [p.firstLabel, p.secondLabel]
  const grid = (['a', 'b'] as const).map((key, i) => at(480 + 330 * i, 0,
    label(0, 30, 295, names[i]!, 27, ink, 700, 1)
    + p.rows.map((row, j) => {
      const pass = row[key]
      return Array.from({ length: row.count }, (_, k) =>
        at((k - (row.count - 1) / 2) * 37, 57 + (j + .5) * rowHeight,
          box(-15, -15, 30, 30, pass ? soft : tint, 6)
          + (pass ? path(RESULT_PATHS.pass, accent, 3.5) : path(RESULT_PATHS.fail, muted)))).join('')
    }).join('')
    + show(raw, mid(0, 326, fraction(key), 30, ink, 720))
    + show(weighted, mid(0, 391, Number(reward(key).toFixed(4)), 33, accent, 740))
  )).join('')
  const rows = p.rows.map((r, i) => {
    const y = 57 + (i + .5) * rowHeight
    return label(143, y + 7, 260, r.label, 21, ink, 600, 1)
      + show(weighted, label(645, y + 7, 102, 'w = ' + r.weight, 19, accent, 600, 1))
  }).join('')
  return show('var(--checks)', rows + grid)
    + show(raw, label(143, 326, 263, p.rawLabel, 23, ink, 660, 1))
    + show(weighted, label(143, 391, 263, p.weightedLabel, 23, accent, 700, 1))
})
