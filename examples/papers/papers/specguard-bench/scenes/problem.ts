import { accent, arrow, box, good, icon, ink, mono, muted, path, sample, scene, show, soft, swap, txt } from './paper.ts'

interface Problem {
  rule: string
  repository: string
  reference: string
  agent: string
  output: string
  scenarios: string
  checks: string
  criterion: string
}

// The same two symbols return inside the submitted harness.
export default scene(['brief','inputs','checks'], parameters => {
  const p = parameters as typeof parameters & Problem
  const branch = (index:number, key:'input'|'check', label:string, detail:string, example:string) => {
    const y = index ? 249 : 126
    const color = index ? accent : sample
    const amount = index ? 'var(--checks)' : 'var(--inputs)'
    const route = 'M354 187H385Q399 187 399 '+(index?201:173)+'V'+y+'H440'
    return path(route,'var(--c-line-strong)',2.5)
      + '<path d="'+route+'" stroke="'+color+'" fill="none" stroke-width="3.5" pathLength="1" stroke-dasharray="1 1" style="stroke-dashoffset:calc(1 - '+amount+')"/>'
      + icon(key,479,y,50,color) + txt(522,y-10,label,25,ink,710)
      + txt(522,y+27,detail,21,muted)
      + show(amount,box(808,y-41,185,70,index?soft:'var(--c-sunk)')
        + mono(900,y+2,example,22,index?good:sample,'middle'))
  }
  return icon('rule',24,29,46) + txt(64,37,p.rule,24,ink,660)
    + icon('repo',30,135,51,muted) + txt(73,141,p.repository,23,ink,660)
    + icon('code',30,224,44,muted) + txt(73,221,p.reference,23,ink,660)
    + txt(73,253,'Correctness unknown',20,muted)
    + icon('agent',319,187,60) + arrow(214,187,277,muted)
    + branch(0,'input',p.scenarios,'Exercise different paths','validate(0)')
    + branch(1,'check',p.checks,'Judge each outcome','TypeError')
    + swap(0,327,'var(--inputs) + var(--checks)',[
      txt(0,18,p.agent,26,accent,720)+txt(0,60,p.output,23),
      txt(0,18,'A scenario specifies one call',26,sample,720)+txt(0,60,'Trying a number reaches behavior the existing tests missed.',23),
      txt(0,18,'A check turns the written rule into a decision',26,accent,720)+txt(0,60,p.criterion,23),
    ])
})
