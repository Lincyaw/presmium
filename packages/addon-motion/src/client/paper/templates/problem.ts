import { check, given, operation, pending } from '../argument.ts'
import { accent, at, diagram, ink, label, muted, show } from '../diagram.ts'

const stops = ['given', 'task', 'criterion', 'challenge'] as const
type Problem = Record<typeof stops[number], string>

// The final return path ties the unresolved question to the same input.
export default diagram()<Problem>(stops, p => {
  const arcs = ['', 'M158 49Q271 60 254 163', 'M253 242Q246 345 137 347', 'M68 318Q-7 198 71 76']
  const points = [[114, 49], [254, 201], [101, 346], [42, 201]] as const
  const marks = [given, operation, check, pending]
  return stops.map((key, i) => {
    const progress = `var(--${key})`
    const [x, y] = points[i]!
    const color = i === 3 ? accent : ink
    const arc = i ? `<path d="${arcs[i]}" fill="none" stroke="${muted}" stroke-width="3.5"
      stroke-linecap="round" pathLength="1" stroke-dasharray="1" style="stroke-dashoffset:calc(1 - ${progress})"/>` : ''
    return at(16, 53 + 98 * i, show(progress,
      label(0, 9, 570, p[key], 27, color, i === 3 ? 720 : 550, 3, 'start')))
      + at(680, 5, arc + at(x, y, show(progress,
        `<g style="transform:scale(calc(.68 + .09 * ${progress}))">${marks[i]}</g>`)))
  }).join('')
})
