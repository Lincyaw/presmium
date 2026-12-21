import { accent, arrow, at, bad, bg, box, circle, focus, gold, ink, mid, move, muted, path, scene, show, swap, txt, warm } from './paper.ts'
import { binary, fraction } from './pandas.ts'

interface Problem {
  goal: string
  stages: string[]
  feedback: string
  patchCredit: string
  editCredit: string
  notes: string[]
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
  const training=show('var(--credit)',txt(0,244,p.feedback,24,accent,720)
    +txt(0,289,p.patchCredit,22)+txt(0,333,p.editCredit,22))
  const selection=show('var(--regression)',
    `<g style="--atom-tone:${gold};--atom-tone-soft:${warm}">${focus(500,256,491,44)}</g>`)
  const scores=show('var(--credit)',selection+txt(522,241,'pandas',22,ink,680)
    +mid(724,241,'Binary',22,ink,680)+show('var(--rate)',mid(900,241,'Pass rate',22,ink,680))
    +(['a','b'] as const).map((key,i)=>at(0,286+47*i,
      txt(522,0,'Patch '+key.toUpperCase(),22,ink,640)+mid(724,0,binary(key),24,muted)
      +show('var(--rate)',mid(900,0,fraction(key),26,i?ink:accent,710)))).join(''))
  return move('0px','64px * (1 - var(--credit))',txt(0,21,p.goal,24,ink,610)+process+feedback)
    +training+scores
    +move('0px','-72px * (1 - var(--credit))',box(0,362,1000,45,'var(--c-accent-soft)',7)
    +swap(500,392,'var(--credit) + var(--rate) + var(--regression)',p.notes.map(s=>mid(0,0,s,21.5,accent,660))))
})
