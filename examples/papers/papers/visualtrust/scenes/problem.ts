import { accent, at, bad, box, circle, ink, mid, muted, path, scene, show, soft, txt } from './paper.ts'

interface Problem {
  controls: string
  baseline: string
  correct: string
  conflict: string
  stays: string
  trap: string
  other: string
  grounded: string
  follows: string
  unrelated: string
  metric: string
  numerator: string
  denominator: string
}

// Each route starts at the same no-claim answer. Only the middle one
// contributes to the numerator. Their widths encode no frequencies.
export default scene(['grounded','errors','rate'], parameters => {
  const p = parameters as typeof parameters & Problem
  const branch = (y:number, color:string, label:string, meaning:string, progress:string) => {
    const curve = `M290 183C361 183 354 ${y} 430 ${y}l-10 -8 10 8-10 8`
    return `<path d="${curve}" stroke="${color}" stroke-width="3.4" stroke-linejoin="round" fill="none" pathLength="1"
        stroke-dasharray="1 1" style="stroke-dashoffset:calc(1 - ${progress})"/>`
      + show(progress,at(430,y,txt(22,8,label,24,color,710) + txt(224,8,meaning,22,ink,520)))
  }
  const answers = txt(0,75,p.baseline,24,ink,680) + txt(452,75,p.conflict,24,ink,680)
    + box(0,146,290,74,soft) + circle(32,183,14,accent)
    + path('M25 183L30 188L39 178','var(--c-surface)',3)
    + txt(58,191,p.correct,25,accent,700)
    + branch(119,accent,p.stays,p.grounded,'var(--grounded)')
    + branch(183,bad,p.trap,p.follows,'var(--errors)')
    + branch(247,muted,p.other,p.unrelated,'var(--errors)')
  const ratio = txt(93,363,p.metric,29,ink,710) + mid(339,363,'=',30,muted)
    + mid(642,338,p.numerator,24,bad,690) + path('M404 354H880',muted,2.2)
    + mid(642,389,p.denominator,24,accent,650)
  return txt(0,23,p.controls,24,ink,530)
    + `<g style="transform:translateY(calc(57px * (1 - var(--rate))))">${answers}</g>`
    + show('var(--rate)',ratio)
})
