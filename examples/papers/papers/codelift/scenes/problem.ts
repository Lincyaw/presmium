import { accent, arrow, at, bad, bg, box, circle, gold, ink, mark, mid, move, muted, path, scene, show, txt } from './paper.ts'

// Keep the task visible while the presenter separates success at evaluation
// from the feedback needed during training. All wording belongs to index.pmd.
interface Problem {
  goal: string
  stages: string[]
  criterion: string
  passed: string
  failed: string
  feedback: string
  patchCredit: string
  editCredit: string
}

const symbols = [
  path('M-40 -22H-13L-5 -13H29V21H-40ZM-40 -6H29', ink, 3.6)
    + circle(27, 13, 19, bg) + circle(27, 13, 16, gold)
    + path('M27 5V14M27 21V21.3', bg, 3.8),
  path('M-38 17H-14Q0 17 0 3V-4Q0 -17 15 -17H38', ink, 3.6)
    + ([[-38,17],[0,0],[38,-17]] as const).map(([x,y])=>circle(x,y,10,accent)+circle(x,y,5,bg)).join(''),
  path('M-25 -31H9L25 -15V31H-25ZM9 -31V-15H25', ink, 3.6)
    + path('M-14 -6H-4M5 -6H14', bad, 3.5) + path('M-14 13H-4M-9 8V18M5 13H14', accent, 3.5),
  path('M-27 -25H27V30H-27Z', ink, 3.5) + box(-13,-31,26,12,ink,3)
    + path('M-14 -5L-10 -1L-3 -10M-14 11L-10 15L-3 6',accent,3.5)
    + path('M5 -5H15M5 11H15',ink,3.5),
]

export default scene(['task','success','credit'], parameters => {
  const p = parameters as typeof parameters & Problem
  const centers = [112, 371, 629, 888]
  const process = centers.map((x,i)=>at(x,102,symbols[i]!)
    + mid(x,166,p.stages[i]!,24,ink,655)
    + (i===3 ? '' : arrow(x+79,102,x+179,muted))).join('')
  const outcome = (y:number, pass:boolean, label:string) =>
    at(0,y,mark(19,0,pass,33)+txt(51,8,label,23,ink,540)
      +arrow(287,0,335,muted)+mid(370,9,pass?1:0,30,pass?accent:bad,740))
  const rule = txt(2,263,p.criterion,27,ink,730)
    +outcome(309,true,p.passed)+outcome(365,false,p.failed)
  // The feedback path ends at the edits. No independent motion or renderer clock.
  const feedback = `<path d="M888 182V195Q888 211 872 211H387Q371 211 371 195V182L362 193L371 182L380 193"
      fill="none" stroke="${accent}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" pathLength="1"
      stroke-dasharray="1" style="stroke-dashoffset:calc(1 - var(--credit))"/>`
    +show('var(--credit)', txt(470,263,p.feedback,27,accent,730)
      +txt(470,317,p.patchCredit,23,ink,540)+txt(470,373,p.editCredit,23,ink,540))
  const task = txt(0,24,p.goal,25,ink,555)+show('var(--task)',process)
  return move('0px','78px * (1 - var(--success))',task)
    +show('var(--success)',rule)+feedback
})
