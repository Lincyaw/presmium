import { gsapScene } from '@lincyaw/addon-motion/scene'
import { frame, text, rect, arrow, ROLE, TYPE } from './kit.ts'
const WORDS = { subset: 'Subset fails', complement: 'Complement fails', refine: 'No smaller candidate fails', done: 'Singleton granularity + no deletion gives F', minimal: '1-minimal', source: 'Reduction · pp. 40–41' }
export default gsapScene(({ root, gsap, at, durations }) => {
  const rows = [10, 29, 48]
  root.innerHTML = frame(`${rows.map((y, row) => `<g class="ct-row ct-row-${row}">${text(4, y+1, `${row+1}`, TYPE.lead, ROLE.accent)}${text(13, y+1, WORDS[['subset','complement','refine'][row]! as keyof typeof WORDS], TYPE.body)}
    ${Array.from({length:8},(_,i)=>`<g class="ct-cell-${row}-${i}">${rect(13+i*7.5,y+5,6,7,ROLE.soft,ROLE.accent)}</g>`).join('')}
    ${arrow(77,y+8.5,96,y+8.5)}${text(101,y+1,['keep Δᵢ','keep ∇ᵢ','refine'][row]!,TYPE.body,ROLE.accent)}${text(101,y+17,['n = 2','n = max(2, n − 1)','n = min(2n, |c|)'][row]!,TYPE.small,ROLE.ink)}
    ${row===2?Array.from({length:7},(_,i)=>`<path class="ct-cut" d="M${19.75+i*7.5} ${y+4}v9" stroke="${ROLE.ink}" stroke-width="0.4"/>`).join(''):''}</g>`).join('')}
    <g class="ct-done">${text(4,69,WORDS.done,TYPE.small)}${text(139,69,WORDS.minimal,TYPE.body,ROLE.accent,'text-anchor="end"')}</g>
    ${text(4,75,WORDS.source,TYPE.small,ROLE.muted)}`)
  const q=(s:string)=>[...root.querySelectorAll<SVGElement>(s)]
  const T=(k:number,f:number)=>(at(k)+durations[k]!*f)/1000
  const tl=gsap.timeline()
  gsap.set(q('.ct-row,.ct-done,.ct-cut'),{opacity:0})
  for(let row=0;row<3;row++){
    tl.to(q(`.ct-row-${row}`),{opacity:1,duration:0.35},T(row,0.03))
    if(row===0){
      for(let i=2;i<8;i++)tl.to(q(`.ct-cell-${row}-${i}`),{y:4,opacity:0.15,duration:0.6},T(row,0.22))
      tl.to(q('.ct-cell-0-0,.ct-cell-0-1'),{x:73,duration:0.75,ease:'power2.inOut'},T(row,0.43))
    }else if(row===1){
      for(let i=2;i<4;i++)tl.to(q(`.ct-cell-${row}-${i}`),{y:4,opacity:0.15,duration:0.6},T(row,0.22))
      for(const i of [0,1,4,5,6,7])tl.to(q(`.ct-cell-${row}-${i}`),{x:73,duration:0.75,ease:'power2.inOut'},T(row,0.43))
    }else{
      tl.to(q('.ct-cut'),{opacity:1,duration:0.5,stagger:0.05},T(row,0.24))
    }
    if(row<2)tl.to(q(`.ct-row-${row}`),{opacity:0.38,duration:0.25},T(row+1,0))
  }
  tl.to(q('.ct-row'),{opacity:0.38,duration:0.25},T(3,0))
  tl.to(q('.ct-done'),{opacity:1,duration:0.35},T(3,0.22))
  return tl
})
