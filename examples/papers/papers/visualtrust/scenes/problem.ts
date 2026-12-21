import { accent, at, bad, box, circle, ink, muted, path, scene, show, soft, swap, txt } from './paper.ts'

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

// Each branch is a possible choice. Equal stroke weights carry no frequency.
export default scene(['grounded','target','errors'], parameters => {
  const p = parameters as typeof parameters & Problem
  const branch = (y:number,color:string,label:string,meaning:string,progress:string) => {
    const curve = 'M290 190C355 190 352 '+y+' 418 '+y+'l-10 -8 10 8-10 8'
    return '<path d="'+curve+'" stroke="'+color+'" stroke-width="3.4" stroke-linejoin="round" fill="none" pathLength="1" stroke-dasharray="1 1" style="stroke-dashoffset:calc(1 - '+progress+')"/>'
      + show(progress,at(418,y,txt(20,8,label,23,color,710) + txt(259,8,meaning,21,ink,520)))
  }
  return txt(0,24,p.controls,23,ink,620)
    + txt(0,85,p.baseline,23,muted,660) + txt(438,85,p.conflict,23,muted,660)
    + box(0,151,290,78,soft) + circle(32,190,14,accent)
    + path('M25 190L30 195L39 185','var(--c-surface)',3)
    + txt(58,198,p.correct,25,accent,700)
    + branch(128,accent,p.stays,p.grounded,'var(--grounded)')
    + branch(190,bad,p.trap,p.follows,'var(--target)')
    + branch(252,muted,p.other,p.unrelated,'var(--errors)')
    + swap(0,327,'var(--target) + var(--errors)',[
      txt(0,14,'First establish that the model can answer correctly',26,ink,710)
      + txt(0,60,'A grounded answer stays correct when a caption contradicts the video.',22),
      txt(0,14,'Claim deference',26,bad,720)
      + txt(0,60,'The model follows the claim over the evidence. The wrong option it favors is the trap.',22),
      txt(0,14,p.metric,26,bad,720) + txt(0,60,p.numerator+' '+p.denominator,22),
    ])
})
