import { comparison, type Comparison } from '../argument.ts'
import { at, diagram, ink, muted, show, txt } from '../diagram.ts'

interface Evidence extends Comparison { metric: string, condition?: string }

export default diagram()<Evidence>(['baseline', 'comparison'], p =>
  show('var(--baseline)',
    `<g data-width="392">${txt(16, 48, p.metric, 30, ink, 710)}</g>`
    + (p.condition ? `<g data-width="534">${txt(984, 48, p.condition, 23, muted, 550, 'end')}</g>` : ''))
  + at(16, 157, comparison(p, 968, 151)))
