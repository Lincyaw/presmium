import { gsapScene } from '@lincyaw/addon-motion/scene'
import { frame, text, box, timing, TYPE, ROLE } from './kit.ts'

const COPY={person:'Person',company:'Company',relation:'works for',roles:['employee','employer'],city:'City',country:'Country',capital:'is capital of',polygon:'Polygon',point:'Point',navigation:['Person knows Company','Company knows Person','Both know each other']}
const openHead=(x:number,y:number,left=false)=>`<path class="rmas-open" d="M${x+(left?2:-2)} ${y-1.4}L${x} ${y}l${left?2:-2} 1.4"/>`

export default gsapScene(({root,gsap,at,durations})=>{
  const plain=(y:number,left:string,right:string,key:string)=>`<g class="rmas-pair rmas-${key}">${box(4,y,36,12,left)}${box(120,y,36,12,right)}<path class="rmas-line" d="M40 ${y+6}H120"/></g>`
  root.innerHTML=frame('rmas',`
    <g class="rmas-roles">${plain(23,COPY.person,COPY.company,'roles-pair')}${text(80,26,COPY.relation,'',TYPE.body,'middle')}${text(43,42,COPY.roles[0]!,'muted',TYPE.small)}${text(117,42,COPY.roles[1]!,'muted',TYPE.small,'end')}</g>
    <g class="rmas-multiplicity">${plain(14,COPY.city,COPY.country,'capital')}${text(44,17,'1','bold',TYPE.body)}${text(116,17,'0..1','bold',TYPE.body,'end')}${text(80,33,COPY.capital,'muted',TYPE.body,'middle')}${plain(45,COPY.polygon,COPY.point,'polygon')}${text(116,48,'3..*','bold',TYPE.body,'end')}</g>
    <g class="rmas-navigation">${COPY.navigation.map((s,i)=>{const y=3+i*22;return `<g class="rmas-nav rmas-nav-${i}">${plain(y,COPY.person,COPY.company,`nav-${i}`)}${i!==1?openHead(120,y+6):''}${i!==0?openHead(40,y+6,true):''}${text(80,y+19,s,'muted',TYPE.body,'middle')}</g>`}).join('')}</g>`,'pp.37–39',`
      .rmas .rmas-line,.rmas .rmas-open{fill:none;stroke:${ROLE.line};stroke-width:.45;stroke-linejoin:round}
    `)
  const q=(s:string)=>[...root.querySelectorAll<SVGElement>(s)],{T,D}=timing(at,durations),tl=gsap.timeline()
  gsap.set(q('.rmas-roles,.rmas-multiplicity,.rmas-navigation,.rmas-nav'),{opacity:0})
  gsap.set(q('.rmas-line'),{drawSVG:'0%'})
  gsap.set(q('.rmas-open'),{opacity:0})
  tl.to(q('.rmas-roles'),{opacity:1,duration:D(0,.1)},T(0,.06))
  tl.to(q('.rmas-roles .rmas-line'),{drawSVG:'100%',duration:D(0,.14)},T(0,.28))
  tl.to(q('.rmas-roles'),{opacity:0,duration:D(1,.08)},T(1,0))
  tl.to(q('.rmas-multiplicity'),{opacity:1,duration:D(1,.1)},T(1,.16))
  tl.to(q('.rmas-capital .rmas-line'),{drawSVG:'100%',duration:D(1,.12)},T(1,.3))
  tl.to(q('.rmas-polygon .rmas-line'),{drawSVG:'100%',duration:D(1,.12)},T(1,.54))
  tl.to(q('.rmas-multiplicity'),{opacity:0,duration:D(2,.08)},T(2,0))
  tl.set(q('.rmas-navigation'),{opacity:1},T(2,.13))
  COPY.navigation.forEach((_,i)=>{
    const f=.15+i*.22
    tl.to(q(`.rmas-nav-${i}`),{opacity:1,duration:D(2,.08)},T(2,f))
    tl.to(q(`.rmas-nav-${i} .rmas-line`),{drawSVG:'100%',duration:D(2,.12)},T(2,f+.04))
    tl.to(q(`.rmas-nav-${i} .rmas-open`),{opacity:1,duration:D(2,.04)},T(2,f+.17))
  })
  return tl
})
