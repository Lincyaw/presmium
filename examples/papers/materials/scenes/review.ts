import { focusFrame } from '../../kit/focus.ts'
import { data, gap } from './resnet.ts'
import { symbol } from './symbols.ts'
import { teach } from './teach.ts'

const ink = 'var(--c-ink)', muted = 'var(--c-muted)', accent = 'var(--c-accent)'

export default teach((_p, { txt, box, beat }) => {
  const label = (x:number,y:number,value:string,size=22,color=ink,weight=540) =>
    txt(x,y,value,size,color,weight,'start')
  const checks = [
    ['Can they name the puzzle?', `Error rises from ${data[0]!.first}% to ${data[1]!.first}%.`],
    ['What changes at 34 layers?', `Shortcuts bring the error down to ${data[1]!.second}%.`],
    ['How much do shortcuts help at 18 layers?', `The gap is just ${gap(0)} percentage points.`],
    ['Does the gap widen at 34 layers?', `${data[1]!.first} − ${data[1]!.second} = ${gap(1)} percentage points.`],
  ] as const
  const prompts = checks.map(([question,answer],i)=>{
    const y = 102 + 83*i
    beat(i,'.review',{['--stop'+i]:0})
    return `<g style="opacity:var(--stop${i});transform:translateY(calc(13px - 13px * var(--stop${i})))">
      ${label(546,y,question,22,ink,700)}
      ${label(546,y+33,answer,21,muted,510)}
    </g>`
  }).join('')
  // Start on the plain column, switch to a matched pair, then revisit the two depths.
  const table = [['Depth','Plain','ResNet'], ...data.map(r=>[r.label,r.first.toFixed(2),r.second.toFixed(2)])]
    .map((row,i)=>row.map((v,j)=>txt([25,298,471][j]!,245+56*i,v,22,i?ink:muted,615,j?'end':'start')).join('')).join('')
  return `<g class="review" style="--stop0:1;--stop1:1;--stop2:1;--stop3:1">
    ${symbol('agent',29,30,53,accent)}${label(77,40,'A brief for the agent',27,ink,720)}
    ${symbol('check',568,30,51,accent)}${label(614,40,'What the reader can check',26,ink,720)}
    ${box(4,66,498,100,'var(--c-sunk)',10)}
    ${label(24,104,'Show when extra layers hurt accuracy.',22,ink,620)}
    ${label(24,140,'Keep the table. Move the focus once per click.',21)}
    ${label(9,206,'ImageNet error (%) · He et al., Table 2',21,muted,610)}
    <g style="--progress:var(--stop1);opacity:var(--stop0);
      stroke-opacity:calc(.55 + .45 * cos((var(--stop1) + var(--stop2) + var(--stop3)) * 1turn));
      transform:translateY(calc(56px * (var(--stop3) - var(--stop2))))">
      ${focusFrame({x:199,y:261,width:124,height:112},{x:5,y:321,width:491,height:54})}
    </g>
    ${table}${prompts}
  </g>`
})
