import { focusFrame } from '../../../kit/focus.ts'
import { accent, at, bad, bg, gold, ink, mid, move, muted, path, scene, show, swap, tint, txt, warm } from './paper.ts'
import { binary, fraction, requirement, reward, suite } from './pandas.ts'

// Keep equal test slots, with room between behaviors for the focus outline.
const slot=72, left=147, seam=6, gap=24
const groupWidth=(count:number)=>count*slot-seam
const span=suite.reduce((sum,r)=>sum+groupWidth(r.count),0)+gap*(suite.length-1)
// Only the visible strips count towards the final proportions.
const weightedSpan=span-gap*(suite.filter(r=>r.weight>0).length-1)
const names=['Warnings','Names','Blocks','Shared']
export default scene(['raw','bundle','rank','compare'],()=>{
  let start=left, finish=left
  const strips=suite.map(({a,b,count:n,weight},i)=>{
    const w=groupWidth(n), next=weight*weightedSpan
    const x=start+w/2, target=finish+next/2
    const offset=(distance:number)=>distance+'px * var(--rank)'
    start+=w+gap
    if(weight) finish+=next+gap
    const fold=n>1?'var(--bundle)':'0'
    const row=(ok:boolean,y:number)=>{
      const tone=ok?accent:tint
      const symbol=ok?path('M-9 0L-3 7 10 -8',bg,4):path('M-6 -6L6 6M-6 6L6 -6',bad,3.5)
      const grow=offset(weight?next-w:0)
      const band=`<rect rx="7" height="62" y="-31" fill="${tone}"
        style="x:calc(${-w/2}px - 0.5 * ${grow});width:calc(${w}px + ${grow})"/>`
      const ticks=Array.from({length:n},(_,k)=>{
        const dx=(k-(n-1)/2)*slot
        return show(k===0?'1':'1 - '+fold,move(`${dx}px * (1 - ${fold})`,'0px',symbol))
      }).join('')
      const seams=Array.from({length:n-1},(_,k)=>at((k+1-n/2)*slot,0,path('M0 -31V31',bg,seam))).join('')
      return at(0,y,band+show('1 - '+fold,seams)+ticks)
    }
    const label=swap(0,82,'var(--bundle)',[
      mid(0,0,names[i]!,20,ink,620),
      mid(0,0,weight.toFixed(3),23,weight?gold:muted,700)])
    const part=swap(0,29,'var(--rank)',[
      requirement(i,0,0), mid(0,8,['Warnings','Namespace','Construction'][i]??'Shared',23,ink,670)
    ])+label+row(a,156)+row(b,252)
    return at(x,0,!weight?swap(0,0,'var(--bundle) + var(--rank)',[part,mid(0,200,'Zero weight',26,muted),'']):
      move(offset(target-x),'0px',part))
  }).join('')
  const totals=(['a','b'] as const).map((key,i)=>{
    const y=156+i*96
    return txt(0,y+9,'Patch '+key.toUpperCase(),26,ink,680)
      +swap(929,y+11,'var(--bundle) + var(--rank)',[
        mid(0,0,fraction(key),32,i?ink:accent,720),'',mid(0,0,reward(key).toFixed(3),33,i?accent:ink,740)])
  }).join('')
  const notes=[
    'A wins the raw count because each warning earns a separate pass.',
    'The warnings always agree. The shared tests pass on every attempt.',
    'B earns more for two distinct behaviors. Both patches still fail at least one test.',
  ]
  const origin=show('var(--bundle)',txt(2,34,'Weights from',20,muted,600)
    +txt(2,63,'8 patches',23,gold,730))
  const warning=suite[0]!
  const bounds=(width:number)=>({x:left-8,y:0,width:width+16,height:294})
  const outline=focusFrame(bounds(groupWidth(warning.count)),bounds(warning.weight*weightedSpan))
  const warnings=show('1 - var(--rank)',
    `<g style="--atom-tone:${gold};--atom-tone-soft:${warm};--progress:var(--rank)">${outline}</g>`)
  const rules=['Binary','Pass rate','CodeLift'].map((rule,i)=>{
    const scores=(['a','b'] as const).map((key,j)=>{
      const best=i===1&&j===0||i===2&&j===1
      const value=[binary(key),fraction(key),reward(key).toFixed(3)][i]!
      return mid(j?74:-74,39,key.toUpperCase()+'  '+value,22,best?accent:ink,best?740:560)
    }).join('')
    return at(160+i*340,338,mid(0,0,rule,22,muted,660)+scores+mid(0,39,['=','>','<'][i]!,22,muted,650))
  }).join('')
  return warnings+origin+strips+totals+swap(920,82,'var(--bundle) + var(--rank)',
    [mid(0,0,'Passes',23), '',mid(0,0,'Reward',23)])
    +swap(0,0,'var(--compare)',[swap(500,332,'var(--bundle) + var(--rank)',[
      '',mid(0,0,'One weight per distinct pattern of test outcomes across the eight attempts.',22,accent,660),
      mid(0,0,'A test group earns more weight when more distinct patch groups fail it.',22,accent,670)])
    +swap(500,387,'var(--bundle) + var(--rank)',notes.map(s=>mid(0,0,s,22,ink,600))),rules])
})
