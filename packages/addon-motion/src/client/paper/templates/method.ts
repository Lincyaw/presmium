import { check, given, operation } from '../argument.ts'
import { accent, arrow, at, box, diagram, ink, label, move, muted, show } from '../diagram.ts'

interface Method { stages: { label: string, detail: string }[] }
const stops = ['input', 'operation', 'output']

// One marker follows the input. The previous stages remain in place when the result arrives.
export default diagram()<Method>(stops, ({ stages }) => {
  const marks = [given, operation, check]
  const process = stages.map((stage, i) => {
    const progress = `var(--${stops[i]})`
    return at(154 + 346 * i, 122, show(progress,
      (i ? arrow(-240, 0, -110, muted) : '')
      + marks[i]!
      + label(0, 117, 306, stage.label, 27, ink, 740, 2)
      + label(0, 201, 306, stage.detail, 22, muted, 540, 4)))
  }).join('')
  return process + show('var(--input)', move('154px + 346px * (var(--operation) + var(--output))', '25px', box(-39, 0, 78, 7, accent, 3)))
})
