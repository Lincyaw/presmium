import { gsapScene } from '@lincyaw/addon-motion/scene'
import { arrow, box, frame, lines, text, timing, TYPE, ROLE } from './kit.ts'

const WORDS = {
  actors: ['Customer', 'Librarian', 'Catalogue'],
  request: ['member card +', 'book request'], membership: 'membership OK',
  lookup: 'book request', available: 'book available', borrowed: 'book borrowed', time: 'time',
}
const X = [22, 76, 130]
export default gsapScene(({ root, gsap, at, durations, color }) => {
  const lifelines = X.map((x, i) => `${box(x - 18, 1, 36, 9, WORDS.actors[i]!)}<path class="sq-life" d="M${x} 10V68"/>`).join('')
  const first = `<g class="sq-message sq-m0">${arrow(23.5, 22, 74.5, 22)}${lines(28, 14, WORDS.request, 'sq-label', TYPE.small, 4.1)}</g>`
  const self = `<g class="sq-message sq-m1"><path class="rm-edge" d="M77.5 28H91V36H77.5"/><path class="rm-head" d="M77.5 36l2.1 -1.1v2.2Z"/>${text(95,33,WORDS.membership,'sq-label',TYPE.small)}</g>`
  const later = [
    { from:77.5, to:128.5, y:43, label:WORDS.lookup, x:84 },
    { from:128.5, to:77.5, y:53, label:WORDS.available, x:84 },
    { from:74.5, to:23.5, y:63, label:WORDS.borrowed, x:29 },
  ].map((m,i)=>`<g class="sq-message sq-m${i+2}">${arrow(m.from,m.y,m.to,m.y)}${text(m.x,m.y-2,m.label,'sq-label',TYPE.small)}</g>`).join('')
  root.innerHTML = frame('rm-sequence', `${lifelines}
    <rect class="sq-activation sq-customer" x="20.5" y="22" width="3" height="41"/>
    <rect class="sq-activation sq-librarian" x="74.5" y="22" width="3" height="41"/>
    <rect class="sq-activation sq-catalogue" x="128.5" y="43" width="3" height="10"/>
    ${first}${self}${later}<g class="sq-clock">${arrow(156,15,156,66)}${text(153,12,WORDS.time,'muted',TYPE.small,'end')}</g>`, 'pp.45–46,52', `
    .rm-sequence .sq-life{fill:none;stroke:${ROLE.line};stroke-width:.3;stroke-dasharray:1 1}
    .rm-sequence .sq-activation{fill:${ROLE.accentSoft};stroke:${ROLE.accent};stroke-width:.35}
  `)
  const q=(s:string)=>[...root.querySelectorAll<SVGElement>(s)]
  const {T,D}=timing(at,durations),tl=gsap.timeline()
  gsap.set(q('.sq-message,.sq-catalogue'),{opacity:0})
  gsap.set(q('.sq-message .rm-edge'),{drawSVG:'0%'})
  gsap.set(q('.sq-message .rm-head,.sq-label'),{opacity:0})
  for(let k=0;k<5;k++){
    const group=`.sq-m${k}`
    tl.set(q(group),{opacity:1},T(k,.05))
    tl.to(q(`${group} .rm-edge`),{drawSVG:'100%',duration:D(k,.1),ease:'power2.inOut'},T(k,.06))
    tl.to(q(`${group} .rm-head`),{opacity:1,duration:D(k,.04)},T(k,.17))
    tl.to(q(`${group} .sq-label`),{opacity:1,duration:D(k,.06)},T(k,.23))
    tl.to(q(`${group} .rm-edge`),{stroke:color('accent'),duration:D(k,.05)},T(k,.3))
    if(k>0)tl.to(q(`.sq-m${k-1} .rm-edge`),{stroke:color('line-strong'),duration:D(k,.05)},T(k,.02))
    if(k===2)tl.to(q('.sq-catalogue'),{opacity:1,duration:D(k,.06)},T(k,.18))
  }
  return tl
})
