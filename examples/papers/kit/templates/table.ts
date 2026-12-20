import { evidenceTable, FOCUS_CSS, focusNotes } from '../focus.ts'
import { stage } from './stage.ts'

interface Table {
  columns: string[]
  rows: string[][]
  from: number
  to: number
  before: string
  after: string
}

export default stage<Table>(({ columns, rows, from, to, before, after }, { draw, beat }) => {
  draw(`${FOCUS_CSS}
    .focus-stage { grid-template-columns: 61% 34%; grid-template-rows: minmax(0, 1fr); gap: 5%; }
    .focus-notes > div { font-size: 2.1cqw; }
  `, `<div class="focus-stage">
    <svg viewBox="0 0 444 173">${evidenceTable(columns, rows, from, to)}</svg>
    ${focusNotes(before, after, [rows[from]![0]!, rows[to]![0]!])}
  </div>`)
  beat(0, '.focus-stage', { opacity: 0 })
  beat(1, '.focus-stage', { '--remaining': 1 })
})
