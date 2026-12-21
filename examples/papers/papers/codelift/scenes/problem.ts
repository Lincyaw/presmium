import { accent, arrow, at, bad, bg, box, circle, fade, focus, gold, ink, mark, mid, move, muted, path, scene, show, txt, warm } from './paper.ts'
import { binary, fraction, requirement, suite } from './pandas.ts'

interface Problem {
  goal: string
  stages: string[]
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

export default scene<Problem>(['task','credit','rate','regression'],p=>{
  const centers=[112,371,629,888]
  const process=centers.map((x,i)=>at(x,87,symbols[i]!)
    +mid(x,144,p.stages[i]!,23,ink,655)
    +(i===3?'':arrow(x+79,87,x+179,muted))).join('')
  const feedback=`<path d="M888 161V174Q888 190 872 190H387Q371 190 371 174V161L362 171L371 161L380 171"
    fill="none" stroke="${accent}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" pathLength="1"
    stroke-dasharray="1" style="stroke-dashoffset:calc(1 - var(--credit))"/>`
  const training=fade('var(--credit) - var(--regression)',txt(0,246,p.feedback,24,accent,720)
    +txt(0,298,p.patchCredit,23)+txt(0,354,p.editCredit,23))
  const before=fade('var(--regression)',
    txt(0,246,'Before either patch',24,ink,720)
    +requirement(2,21,300)+txt(56,308,'Build blocks',23,ink,650)+mark(261,300,true,32))
  const selection=show('var(--regression)',
    `<g style="--atom-tone:${gold};--atom-tone-soft:${warm}">${focus(440,263,554,48)}</g>`)
  const scores=show('var(--credit)',selection+txt(455,246,'pandas',22,ink,680)
    +mid(642,246,'Binary',22,ink,680)
    +show('var(--rate)',mid(766,246,'Pass rate',22,ink,680))
    +show('var(--regression)',mid(914,246,suite[2]!.label,22,ink,680))
    +(['a','b'] as const).map((key,i)=>at(0,295+56*i,
      txt(455,0,'Patch '+key.toUpperCase(),22,ink,640)+mid(642,0,binary(key),24,muted)
      +show('var(--rate)',mid(766,0,fraction(key),26,i?ink:accent,710))
      +show('var(--regression)',mark(914,-8,suite[2]![key],32)))).join(''))
  return move('0px','25px + 81px * (1 - var(--credit))',
    txt(0,21,p.goal,26,ink,655)+process+feedback+training+before+scores)
})
