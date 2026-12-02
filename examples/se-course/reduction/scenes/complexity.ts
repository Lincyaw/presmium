import { gsapScene } from '@lincyaw/addon-motion/scene'
import { frame, text, rect, arrow, ROLE, TYPE } from './kit.ts'
const WORDS={single:'Single-trigger failure',worst:'Worst-case reduction',global:'Global minimum',log:'log N',quadratic:'O(N²)',exponential:'Potentially exponential',source:'Reduction · pp. 36, 38, 42'}
export default gsapScene(({root,gsap,at,durations})=>{
  root.innerHTML=frame(`
    <g class="cx-single">${text(5,9,WORDS.single,TYPE.lead)}${text(121,9,WORDS.log,TYPE.lead,ROLE.accent)}
      ${rect(5,21,128,12,ROLE.soft,ROLE.accent,'class="cx-bar"')}${text(5,45,'Illustrative sizes',TYPE.small,ROLE.muted)}
      ${[16,8,4,2,1].map((n,i)=>`<g class="cx-size-${i}">${text(8+i*30,58,String(n),TYPE.lead,ROLE.accent)}${i<4?arrow(18+i*30,56,31+i*30,56):''}</g>`).join('')}</g>
    <g class="cx-worst">${text(5,9,WORDS.worst,TYPE.lead)}${text(119,9,WORDS.quadratic,TYPE.lead,ROLE.accent)}
      ${[0,1,2,3,4].map(i=>`<g class="cx-stair-${i}">${Array.from({length:5-i},(_,j)=>rect(8+j*10,19+i*8,8,5,ROLE.soft,ROLE.accent)).join('')}${text(72,23+i*8,i===4?'…':i===0?'N':`N − ${i}`,TYPE.body)}</g>`).join('')}
      ${text(102,39,'N + (N − 1)',TYPE.body)}${text(102,47,'+ (N − 2) + …',TYPE.body)}</g>
    <g class="cx-global">${text(5,9,WORDS.global,TYPE.lead)}
      ${Array.from({length:16},(_,i)=>`<g class="cx-subset-${i}">${rect(7+(i%8)*17.5,23+Math.floor(i/8)*12,14,8,ROLE.soft,ROLE.accent)}${text(14+(i%8)*17.5,28.5+Math.floor(i/8)*12,i.toString(2).padStart(4,'0'),TYPE.small,ROLE.ink,'text-anchor="middle"')}</g>`).join('')}
      ${text(6,55,'All subsets: 2ᴺ',TYPE.lead,ROLE.accent)}${text(6,65,WORDS.exponential,TYPE.body)}</g>
    ${text(5,75,WORDS.source,TYPE.small,ROLE.muted)}`)
  const q=(s:string)=>[...root.querySelectorAll<SVGElement>(s)]
  const T=(k:number,f:number)=>(at(k)+f*durations[k]!)/1000
  const tl=gsap.timeline()
  gsap.set(q('.cx-worst,.cx-global,[class^="cx-size-"],[class^="cx-stair-"],[class^="cx-subset-"]'),{opacity:0})
  for(let i=0;i<5;i++){
    if(i>0)tl.to(q('.cx-bar'),{attr:{width:128/2**i},duration:0.4,ease:'power2.inOut'},T(0,0.08+i*0.14))
    tl.to(q(`.cx-size-${i}`),{opacity:1,duration:0.2},T(0,0.1+i*0.14))
  }
  tl.to(q('.cx-single'),{opacity:0,duration:0.2},T(1,0))
  tl.to(q('.cx-worst'),{opacity:1,duration:0.25},T(1,0.1))
  for(let i=0;i<5;i++)tl.fromTo(q(`.cx-stair-${i}`),{opacity:0,y:-4},{opacity:1,y:0,duration:0.4,immediateRender:false},T(1,0.15+i*0.1))
  tl.to(q('.cx-worst'),{opacity:0,duration:0.2},T(2,0))
  tl.to(q('.cx-global'),{opacity:1,duration:0.25},T(2,0.1))
  for(let i=0;i<16;i++)tl.to(q(`.cx-subset-${i}`),{opacity:1,duration:0.2},T(2,0.14+i*0.03))
  return tl
})
