import { D, at, bad, accent, sample, box, good, icon, ink, mid, mono, muted, path, swap, scene, show, soft, txt } from './paper.ts'

// The illustrated observations are 1, 2 and 3. Keep each integer and the target
// boundaries stationary while the returned inner edges travel one tenth of a bin.
function bins() {
  const unit = 168
  const edge = (i:number) => 100 + unit*i
  const inputs = [1,2,3].map(n=>{
    const x = edge(n-.5)
    return at(x,109,`<g style="transform:translateY(calc(-32px * (1 - var(--bins))));opacity:var(--bins)">
      <circle r="22" fill="${sample}"/>${mid(0,8,n,24,'var(--c-surface)',680)}</g>`)
  }).join('')
  const boundaries = [0,1,2,3].map(i=>{
    const x = edge(i), target = i + .5, inside = i===1 || i===2
    const required = mid(x,38,target,23,accent,650) +
      `<path d="M${x} 49V166" stroke="${accent}" stroke-dasharray="5 5" stroke-width="2"/>`
    const boundary = `M${x} 55V163`
    if (!inside) {
      return required + path(boundary,accent,3) + mid(x,193,target,23,ink,650) +
        show('var(--shift)',icon('pass',x+33,185,26,good))
    }
    const offset = unit * .1
    const discrepancy = `<rect x="${x}" y="55" width="${offset}" fill="${bad}"
      fill-opacity=".23" style="height:calc(108px * var(--all))"/>`
    const returned = `<g style="transform:translateX(calc(${offset}px * var(--shift)))">
      ${path(boundary,accent,3)}${show('var(--shift)',path(boundary,bad,4))}
      ${swap(x-21,167,'var(--shift)',[
        mid(21,26,target,23,ink,650), mid(21,26,target+.1,23,bad,700),
      ])}
    </g>`
    return discrepancy + required + returned + show('var(--all)',icon('fail',x+51,185,26,bad))
  }).join('')
  return txt(0,37,'Target',18,accent,640) + txt(0,192,'Actual',18,muted,640) +
    box(edge(0),55,unit*3,108,soft,0) + boundaries + inputs +
    txt(684,38,'Seaborn Histogram',25,ink,720) + mono(684,75,'discrete=True',21,accent) +
    txt(684,118,'Place bin edges half a unit',21) + txt(684,147,'from each integer.',21) +
    show('var(--shift)',txt(684,193,'Inner edges shift by +0.1',21,bad,680))
}

const kinds = [
  ['Return value',143], ['Input validation',52], ['Calls and data sources',32],
  ['Declared interface',23], ['State after the call',18], ['State kept intact or apart',14],
  ['Relations across runs',5], ['Call order',2], ['Other',2],
] as const

function distribution() {
  const largest = kinds[0][1]
  const rows = kinds.map(([type,n],i)=>{
    const color = i === 0 ? accent : muted
    return at(i%3*350, 268 + Math.floor(i/3)*54,
      txt(0,0,type,19.5,i===0?accent:ink,600) + txt(298,0,n,20,color,680,'end') +
      `<rect y="10" height="7" rx="2" fill="${color}" style="width:calc(${298*n/largest}px * var(--types))"/>`)
  }).join('')
  return txt(0,229,`Eight types and two unclassified tasks`,23,ink,690) +
    txt(998,229,`${largest} of ${D.summary.tasks} check the return value.`,21,accent,660,'end') + rows
}

export default scene(['bins','shift','all','types'], () => {
  const checks = txt(0,270,'Range and bin count',25,ink,700) +
    txt(0,312,'3 bins from 0.5 to 3.5',23,muted) +
    show('var(--shift)',icon('pass',17,364,32,good) + txt(46,372,'Passes despite the shift',23,ink,660)) +
    txt(524,270,'Every bin edge',25,ink,700) +
    mono(524,312,'[0.5, 1.5, 2.5, 3.5]',22,accent) +
    show('var(--all)',icon('fail',541,364,32,bad) + txt(570,372,'Catches both misplaced edges',23,ink,660))
  return bins() + swap(0,0,'var(--types)',[checks,distribution()])
})
