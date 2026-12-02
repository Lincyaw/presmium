import { gsapScene } from '@lincyaw/addon-motion/scene'
import { frame, text, timing, TYPE } from './kit.ts'
import { COSTS } from './data.ts'

const COPY={phases:['Requirements / design','Implementation','Testing'],overview:'Overview in source',axis:'Phase costs (%)',overviewValues:[40,20,40],percent:'100%'}
const BAR={x:52,w:106,h:7}

export default gsapScene(({root,gsap,at,durations,color})=>{
  const bar=(values:readonly number[],y:number,key:string,x=BAR.x,w=BAR.w,h=BAR.h)=>{
    let sum=0
    return values.map((v,i)=>{
      const left=x+sum*w/100;sum+=v
      return `<g class="rmc-segment rmc-segment-${key}-${i}"><rect class="rmc-bar rmc-phase-${i}" x="${left}" y="${y}" width="${v*w/100}" height="${h}"/><g class="rmc-value">${text(left+v*w/200,y+h/2+1.1,String(v),'bold',TYPE.small,'middle')}</g></g>`
    }).join('')
  }
  root.innerHTML=frame('rmc',`
    ${COPY.phases.map((s,i)=>`<g class="rmc-legend"><rect class="rmc-phase-${i}" x="${2+i*54}" y="2" width="3" height="3"/>${text(7+i*54,5,s,'',TYPE.small)}</g>`).join('')}
    <g class="rmc-overview">${text(80,22,COPY.overview,'muted',TYPE.body,'middle')}${bar(COPY.overviewValues,30,'overview',9,142,16)}</g>
    <g class="rmc-rows">${COSTS.map((row,i)=>`<g class="rmc-row rmc-row-${i}">${text(1,22+i*9,row.name,'',TYPE.small)}${bar(row.values,17+i*9,String(i))}</g>`).join('')}${text(52,68,COPY.axis,'muted',TYPE.small)}${text(158,68,COPY.percent,'muted',TYPE.small,'end')}</g>`,'p.22',`
      .rmc .rmc-phase-0{fill:var(--pm-color-category-1-soft);stroke:var(--pm-color-category-1);stroke-width:.3}
      .rmc .rmc-phase-1{fill:var(--pm-color-category-2-soft);stroke:var(--pm-color-category-2);stroke-width:.3}
      .rmc .rmc-phase-2{fill:var(--pm-color-category-3-soft);stroke:var(--pm-color-category-3);stroke-width:.3}
    `)
  const q=(s:string)=>[...root.querySelectorAll<SVGElement>(s)],{T,D}=timing(at,durations),tl=gsap.timeline()
  gsap.set(q('.rmc-overview,.rmc-legend,.rmc-rows,.rmc-row,.rmc-value'),{opacity:0})
  const widths=q('.rmc-bar').map(e=>Number(e.getAttribute('width')))
  gsap.set(q('.rmc-bar'),{attr:{width:0}})
  tl.to(q('.rmc-legend'),{opacity:1,duration:D(0,.1),stagger:D(0,.05)},T(0,.03))
  tl.to(q('.rmc-overview'),{opacity:1,duration:D(0,.08)},T(0,.2))
  q('.rmc-overview .rmc-bar').forEach((e,i)=>tl.to(e,{attr:{width:widths[i]},duration:D(0,.12),ease:'power2.inOut'},T(0,.3+i*.16)))
  tl.to(q('.rmc-overview .rmc-value'),{opacity:1,duration:D(0,.08)},T(0,.8))
  tl.to(q('.rmc-overview'),{opacity:0,duration:D(1,.1)},T(1,0))
  tl.set(q('.rmc-rows'),{opacity:1},T(1,.13))
  COSTS.forEach((_,r)=>{
    const f=.15+r*.13
    tl.to(q(`.rmc-row-${r}`),{opacity:1,duration:D(1,.05)},T(1,f))
    q(`.rmc-row-${r} .rmc-bar`).forEach((e,i)=>tl.to(e,{attr:{width:widths[3+r*3+i]},duration:D(1,.1),ease:'power2.inOut'},T(1,f+i*.03)))
    tl.to(q(`.rmc-row-${r} .rmc-value`),{opacity:1,duration:D(1,.04)},T(1,f+.11))
  })
  tl.to(q('.rmc-rows .rmc-phase-2'),{stroke:color('accent'),strokeWidth:.8,autoRound:false,duration:D(2,.12)},T(2,.06))
  return tl
})
