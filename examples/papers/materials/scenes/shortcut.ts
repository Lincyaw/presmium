import { teach } from './teach.ts'

const ink = 'var(--c-ink)', muted = 'var(--c-muted)', blue = 'var(--c-accent)'
const soft = 'var(--c-accent-soft)', rule = 'var(--c-line-strong)', paper = 'var(--c-surface)'

export default teach((_p, { beat, txt, arrow, box, line }) => {
  const dot = (x:number,y:number,r:number,color=blue) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`
  const path = (d:string,color=blue,width=5) =>
    `<path d="${d}" stroke="${color}" stroke-width="${width}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
  const label = (x:number,y:number,text:string,size=23,color=ink,weight=600) =>
    txt(x,y,text,size,color,weight,'start')

  // Reduce the gallery to a working key. The example names and their drawings travel together.
  const examples = [
    ['GSAP','draw-svg','Trace a connection',
      path('M-77 41L0 -40L77 41',rule,4)+path('M0 -40L77 41')+
      dot(-77,41,11,muted)+dot(0,-40,12)+dot(77,41,12)],
    ['D3','line-draw','Plot a trend',
      path('M-89 -52V54H92',rule,4)+path('M-80 32L-25 -15L24 10L78 -44')+
      dot(-80,32,7)+dot(-25,-15,7)+dot(24,10,7)+dot(78,-44,7)],
    ['Three.js','clusters','Explore points in 3D',
      [[-59,20],[6,-30],[61,28]].map(([x,y],i)=>[[-19,-8],[5,-14],[23,3],[-6,14],[8,5]].map(([dx,dy],j)=>
        dot(x!+dx!,y!+dy!,7+j,[blue,muted,rule][i])).join('')).join('')],
  ] as const
  const gallery = examples.map(([library,demo,task,icon],i)=>{
    const x=161+339*i
    return `<g transform="translate(${x} 224)">
      <g style="transform:translateY(calc(-111px * var(--pick)));
        opacity:calc(1 - ${i ? .35 : 0} * var(--pick))">
        <g style="transform:translateX(calc(-103px * var(--pick))) scale(calc(1 - .62 * var(--pick)))">${icon}</g>
        <g style="transform:translate(calc(37px * var(--pick)),calc(84px * var(--pick)))">
          ${txt(0,-86,library,28,i?ink:blue,720)}</g>
        <g style="transform:translate(calc(37px * var(--pick)),calc(-70px * var(--pick)))" font-family="var(--pm-font-mono)">
          ${txt(0,100,demo,22,muted,540)}</g>
        <g style="transform:translateY(calc(-105px * var(--pick)));opacity:calc(1 - var(--pick))">${txt(0,145,task,23,ink,580)}</g>
      </g>
    </g>`
  }).join('')

  // Adapt the gallery's gsap/draw-svg edge trace to the identity branch in He et al., Fig. 2.
  beat(0,'.library',{opacity:0,y:15})
  beat(1,'.workshop',{'--pick':0})
  beat(2,'.identity',{drawSVG:0})
  beat(3,'.check',{opacity:0,y:18})
  const steps = ['Browse the gallery','Choose by story','Draw the path','Check the result']
  const route = steps.map((s,i)=>label(8+i*257,33,s,23,ink,680) +
    (i<3 ? arrow(217+i*257,25,248+i*257,25) : '')).join('')
  return `<g class="workshop" style="--pick:1">
    ${route}${line(5,60,995,60,rule,1.5)}
    <g style="opacity:var(--pick)">${box(5,72,304,90,soft,9)}</g>
    <g class="library">${gallery}</g>
    <g transform="translate(500 406)">
      <g style="transform:scale(calc(.1 + .9 * var(--pick)));opacity:var(--pick)">
        <g transform="translate(-500 -406)">
        ${label(7,213,'Which path carries x',25,ink,710)}
        ${label(7,243,'unchanged to the sum?',25,ink,710)}
        ${label(7,283,'Trace the shortcut in GSAP.',22,muted,520)}
        ${label(7,311,'Keep both endpoints fixed.',22,muted,520)}
        ${dot(393,275,27,soft)}${txt(393,284,'x',28,blue,680)}
        ${arrow(422,275,507,275,muted)}${box(520,242,127,66,paper,6,rule)}${txt(584,284,'F(x)',27,ink,680)}
        ${arrow(651,275,726,275,muted)}${dot(759,275,28,ink)}${dot(759,275,25,paper)}${txt(759,285,'+',32,ink,700)}
        <path class="identity" d="M393 247V218Q393 202 409 202H743Q759 202 759 218V247"
          stroke="${blue}" stroke-width="6" fill="none" stroke-linecap="round"/>
        <g class="check">
          ${arrow(791,275,840,275,muted)}${txt(919,284,'F(x) + x',27,ink,690)}
          ${line(6,339,991,339,rule,1.5)}
          ${label(7,386,'Fig. 2',22,blue,690)}${label(82,386,'Add x before the ReLU activation.',22)}
          ${label(513,386,'Replay',22,blue,690)}${label(605,386,'Rewind. Trace x to + in 440 ms.',22)}
        </g>
        </g>
      </g>
    </g>
  </g>`
})
