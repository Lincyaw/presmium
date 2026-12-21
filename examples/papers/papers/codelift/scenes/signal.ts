import { accent, at, box, gold, ink, mid, move, muted, scene, show, tint, txt } from './paper.ts'
import { attempts, penaltyRatio, signal } from './data/evaluation.json'
import { curriculum } from './curriculum.ts'

function bars(values:number[], names:string[], unit:string, max:number, t:string) {
  return values.map((v,i)=>{
    const color = i===0?muted:i===values.length-1?accent:gold
    const width = v/max*194
    return at(0,69+45*i,txt(0,7,names[i]!,21,ink,600)
      +box(156,-9,194,18,tint,4)
      +`<rect x="156" y="-9" height="18" rx="4" fill="${color}" style="width:calc(${width}px * ${t})"/>`
      +txt(464,8,v.toFixed(2)+unit,23,color,730,'end'))
  }).join('')
}

export default scene(['penalty','density','adapt'],()=>{
  const first = show('var(--penalty)',txt(0,22,'Regression penalty per unit of progress',23,ink,720)
    +bars(penaltyRatio,['Pass rate','CodeLift'],'×',4,'var(--penalty)')
    +txt(0,163,'Across patches that changed code,',20.5,muted)
    +txt(0,192,'losses and gains are closer to parity.',20.5,muted))
  const second = show('var(--density)',txt(0,22,'Sets with nonzero training credit',24,ink,720)
    +bars(signal,['Binary','Balancing','CodeLift'],'%',100,'var(--density)')
    +txt(0,207,'Each set contains '+attempts+' attempts at one issue.',20,muted))
  return move('0px','85px * (1 - var(--adapt))',
    move('264px * (1 - var(--density))','0px',first)
      + `<g style="transform:translateX(calc(530px + 264px * (1 - var(--density)))) scale(calc(.435 + .565 * var(--density)))">${second}</g>`)
    +curriculum('var(--adapt)')
})
