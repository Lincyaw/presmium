import { accent, at, box, gold, ink, move, muted, scene, show, tint, txt } from './paper.ts'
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
  const first = show('var(--penalty)',txt(0,22,'Regression penalty per unit of progress',22.5,ink,720)
    +bars(penaltyRatio,['Pass rate','CodeLift'],'×',4,'var(--penalty)')
    +txt(0,165,'Patches that changed code',21,muted))
  const second = show('var(--density)',txt(0,22,'Sets with nonzero training credit',23,ink,720)
    +bars(signal,['Binary','Balancing','CodeLift'],'%',100,'var(--density)')
    +txt(0,207,attempts+' attempts per issue',21,muted))
  // Give the first comparison more room until the second chart joins it.
  return move('0px','12px + 93px * (1 - var(--adapt)) - 25px * (1 - var(--density))',
    `<g style="transform:translateX(calc(171px * (1 - var(--density)))) scale(calc(1.42 - .42 * var(--density)))">${first}</g>`
      + `<g style="transform:translateX(calc(530px + 321px * (1 - var(--density)))) scale(calc(.30 + .70 * var(--density)))">${second}</g>`)
    +move('0px','80px * (1 - var(--adapt))',curriculum('var(--adapt)'))
})
