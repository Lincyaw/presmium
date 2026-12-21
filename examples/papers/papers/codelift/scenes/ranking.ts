import { accent, at, bad, bg, focus, gold, ink, mid, move, muted, path, scene, show, swap, tint, txt, warm } from './paper.ts'
import { count, requirement, reward, suite } from './pandas.ts'

// Geometry stays in the nine original test slots until the final weighting operation.
const slot=78, left=144, span=slot*9
const names=['Warnings','Names','Blocks','Shared']
export default scene(['raw','bundle','rank'],()=>{
  let start=left, finish=left
  const strips=suite.map(({a,b,count:n,weight},i)=>{
    const w=n*slot, next=weight*span
    const x=start+w/2, target=finish+next/2
    const offset=(gap:number)=>gap+'px * var(--rank)'
    start+=w
    finish+=next
    const fold=i===0||i===3?'var(--bundle)':'0'
    const row=(ok:boolean,y:number)=>{
      const tone=ok?accent:tint
      const symbol=ok?path('M-9 0L-3 7 10 -8',bg,4):path('M-6 -6L6 6M-6 6L6 -6',bad,3.5)
      const grow=offset(next-w)
      const band=`<rect rx="7" height="62" y="-31" fill="${tone}"
        style="x:calc(${-w/2+3}px - 0.5 * ${grow});width:calc(${w-6}px + ${grow})"/>`
      const ticks=Array.from({length:n},(_,k)=>{
        const dx=(k-(n-1)/2)*slot
        return show(k===0?'1':'1 - '+fold,move(`${dx}px * (1 - ${fold})`,'0px',symbol))
      }).join('')
      const seams=Array.from({length:n-1},(_,k)=>at(-w/2+slot*(k+1),0,path('M0 -31V31',bg,6))).join('')
      return at(0,y,band+show('1 - '+fold,seams)+ticks)
    }
    const label=swap(0,82,'var(--bundle)',[
      mid(0,0,names[i]!,20,ink,620),
      mid(0,0,weight.toFixed(3),23,weight?gold:muted,700)])
    const part=swap(0,29,'var(--rank)',[
      requirement(i,0,0), mid(0,8,['Warnings','Namespace','Construction'][i]??'Shared',23,ink,670)
    ])+label+row(a,156)+row(b,252)
    return at(x,0,i===3?show('1 - var(--bundle)',part):
      move(offset(target-x),'0px',part))
  }).join('')
  const totals=(['a','b'] as const).map((key,i)=>{
    const y=156+i*96
    return txt(0,y+9,'Patch '+key.toUpperCase(),26,ink,680)
      +swap(929,y+11,'var(--bundle) + var(--rank)',[
        mid(0,0,count(key)+' / 9',32,i?ink:accent,720),'',mid(0,0,reward(key).toFixed(3),33,i?accent:ink,740)])
  }).join('')
  const notes=[
    'A wins the raw count because each warning earns a separate pass.',
    'The warnings always agree. The shared tests pass on every attempt.',
    'B earns more for two distinct behaviors. Both patches still fail at least one test.',
  ]
  const origin=show('var(--bundle)',txt(2,34,'Weights from',20,muted,600)
    +txt(2,63,'8 patches',23,gold,730))
  const warnings=show('1 - var(--rank)',
    `<g style="--atom-tone:${gold};--atom-tone-soft:${warm}">${focus(left-5,0,slot*3+10,294)}</g>`)
  return warnings+origin+strips+totals+swap(920,82,'var(--bundle) + var(--rank)',
    [mid(0,0,'Passes',23), '',mid(0,0,'Reward',23)])
    +swap(690,200,'var(--bundle) + var(--rank)',['',mid(0,0,'Zero weight',26,muted),''])
    +swap(500,332,'var(--bundle) + var(--rank)',[
      '',mid(0,0,'One weight per distinct pattern of test outcomes across the eight attempts.',22,accent,660),
      mid(0,0,'A test group earns more weight when more distinct patch groups fail it.',22,accent,670)])
    +swap(500,387,'var(--bundle) + var(--rank)',notes.map(s=>mid(0,0,s,22,ink,600)))
})
