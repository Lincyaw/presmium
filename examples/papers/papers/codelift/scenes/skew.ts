import { accent, at, gold, ink, mid, muted, path, scene, show, tint, txt } from './paper.ts'

const studies = [
  {step:'family', amount:10.4, unit:'of parameterized families', lines:['have 10 to 2,624 tests','for a single kind of check']},
  {step:'existing', amount:79.3, unit:'of issues', lines:['have at least ten regression','tests per new behavior test']},
  {step:'easy', amount:84.5, unit:'of tests', lines:['pass on at least 90%','of sampled final patches']},
]

export default scene(['family','existing','easy','risk'],()=>{
  const readings = studies.map(({step,amount,unit,lines},i)=>{
    const p='var(--'+step+')', color=i===2?accent:gold
    const ring = `<circle cy="0" cx="0" r="63" stroke-width="12" fill="none"`
    return at(156+i*344,129,
      `${ring} stroke="${tint}"/>
      ${ring} transform="rotate(-90)" pathLength="100" stroke="${color}" stroke-linecap="round"
        stroke-dasharray="100 100" style="stroke-dashoffset:calc(100 - ${amount} * ${p})"/>`
      +mid(0,109,unit,25,ink,700)
      +show(p,mid(0,11,amount+'%',31,color,760)
        +mid(0,146,lines[0]!,21,muted,530)+mid(0,173,lines[1]!,21,muted,530)))
  }).join('')
  return txt(0,23,'R2E-Gym',25,ink,710)+readings
    +show('var(--risk)',at(14,377,path('M0 0H76M62 -10L76 0L62 10',gold,4)
      +`<text x="103" y="8" font-size="23" fill="${ink}" font-weight="570">On average, a regression costs <tspan fill="${gold}" font-size="27" font-weight="750">3.71×</tspan> as much as a fix earns under raw pass rate.</text>`))
})
