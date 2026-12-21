import { accent, at, bad, box, focus, gold, ink, mark, mid, move, muted, path, show, swap, tint, txt, warm } from './paper.ts'

// The same nine tests and their weights drive the two readings of this repair.
export const suite = [
  { label: 'Warn on access', count: 3, a: true, b: false, weight: .375 },
  { label: 'Hide internal names', count: 1, a: false, b: true, weight: .375 },
  { label: 'Keep make_block working', count: 1, a: false, b: true, weight: .25 },
  { label: 'Pass the shared checks', count: 4, a: true, b: true, weight: 0 },
]

export function requirement(i:number, x:number, y:number) {
  const icon = [
    path('M0 -17L18 14H-18ZM0 -6V2M0 8V8.5',gold,3.1),
    path('M-18 -10H-3L2 -5H18V14H-18ZM-17 0H16',ink,2.8),
    path('M0 -17L16 -8V9L0 18L-16 9V-8ZM-16 -8L0 1L16 -8M0 1V18',ink,2.7),
    path('M-13 -3H-5V-11H-13ZM5 14L10 18L19 6M-13 13H-5V5H-13ZM5 -3H13V-11H5Z',muted,3),
  ][i]!
  return at(x,y,icon)
}

export const count = (key:'a'|'b') => suite.reduce((n,r)=>n+(r[key]?r.count:0),0)
export const reward = (key:'a'|'b') => suite.reduce((n,r)=>n+(r[key]?r.weight:0),0)

export function comparison(){
  const row = (i:number) => 94 + 68*i
  const frame = show('var(--patches)',move('0px','-136px * var(--repeat)',
    `<g style="--atom-tone:${gold};--atom-tone-soft:${warm}">${focus(0,201,690,58)}</g>`))
  const bodies = suite.map(({label,count:n,a,b},i)=>{
    const marks = (x:number,pass:boolean) => Array.from({length:n},(_,j)=>mark(x+(j-(n-1)/2)*40,row(i),pass,34)).join('')
    return requirement(i,29,row(i))+txt(63,row(i)+8,label,22,ink,590)
      +marks(407,a)+show('var(--patches)',move('40px * (1 - var(--patches))','0px',marks(590,b)))
  }).join('')
  const summary = (['a','b'] as const).map((key,i)=>{
    const y = 135+i*105
    return txt(743,y,key.toUpperCase(),26,ink,720)
      +swap(976,y,'var(--count)',[txt(0,0,'0',31,muted,710,'end'),txt(0,0,count(key)+' / 9',31,i?ink:accent,725,'end')])
      +box(743,y+18,232,14,tint,6)
      +`<rect x="743" y="${y+18}" height="14" rx="6" fill="${i?muted:accent}" style="width:calc(${232*count(key)/9}px * var(--count))"/>`
  }).join('')
  const reason = [
    'Patch A adds the warnings but breaks an existing function.',
    'Patch B keeps that function working but misses the warnings.',
    'A binary reward gives both patches zero because each fails at least one test.',
    'Counting passes gives A the lead even though it breaks block construction.',
    'Three classes trigger three tests for the same warning behavior.',
  ]
  return txt(9,31,'pandas requirements',24,ink,720)+mid(407,31,'Patch A',24,ink,710)
    +show('var(--patches)',mid(590,31,'Patch B',24,ink,710))+frame+bodies
    +show('1 - var(--binary)',at(853,164,requirement(2,0,0)
      +mid(0,64,'Block construction',23,ink,640)
      +swap(0,107,'var(--patches)',[mid(0,0,'A breaks it',27,bad,700),mid(0,0,'B preserves it',27,accent,700)])))
    +show('var(--binary)',swap(858,31,'var(--count)',[mid(0,0,'Binary reward',24),mid(0,0,'Tests passed',24)])+summary)
    +swap(500,387,'var(--patches) + var(--binary) + var(--count) + var(--repeat)',reason.map(s=>mid(0,0,s,23,accent,630)))
}
