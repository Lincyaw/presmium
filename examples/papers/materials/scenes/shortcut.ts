import { defineScene } from '@lincyaw/addon-motion/scene'
import { clusterPreview, errorTrace } from './gallery.ts'
import { data } from './resnet.ts'
import { teach } from './teach.ts'

const ink = 'var(--c-ink)', muted = 'var(--c-muted)', blue = 'var(--c-accent)'
const soft = 'var(--c-accent-soft)', rule = 'var(--c-line-strong)', paper = 'var(--c-surface)'

const workshop = teach((_p, { beat, txt, arrow, box }) => {
  const dot = (x:number,y:number,r:number,color=blue) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`
  const path = (d:string,color=blue,width=5) =>
    `<path d="${d}" stroke="${color}" stroke-width="${width}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
  const label = (x:number,y:number,text:string,size=23,color=ink,weight=600) =>
    txt(x,y,text,size,color,weight,'start')

  // Reduce the gallery to a working key. The example names and their drawings travel together.
  const drop = (data[0]!.second - data[1]!.second).toFixed(2)
  const examples = [
    ['GSAP','draw-svg','Trace the input path',
      path('M-96 20H92',rule,4)+path('M-96 20V-44H92V20')+
      dot(-96,20,18,blue)+txt(-96,28,'x',24,paper,690)+dot(92,20,18,blue)+txt(92,29,'+',28,paper,690)+
      box(-42,-6,84,52,soft,8)+txt(0,28,'F(x)',23,ink,690)],
    ['D3','line-draw','Does depth help?',errorTrace({txt}),'trace',`Down ${drop} percentage points.`],
    ['Three.js','clusters','Find the third group','<g class="cloud"></g>','turn','Depth separates A and B.'],
  ] as const
  const gallery = examples.map(([library,demo,task,icon,phase,answer],i)=>{
    const x=161+339*i
    const caption = phase && answer
      ? `<svg x="-163" y="134" width="326" height="49" overflow="hidden">
          <g style="transform:translateY(calc(-49px * var(--${phase})));opacity:calc(.5 + .5 * cos(var(--${phase}) * 1turn))">
            ${txt(163,29,task,23,ink,580)}${txt(163,78,answer,21,blue,620)}
          </g>
        </svg>`
      : txt(0,163,task,23,ink,580)
    return `<g transform="translate(${x} 224)">
      <g style="transform:translateY(calc(-111px * var(--pick)));
        opacity:calc(1 - ${i ? .35 : 0} * var(--pick))">
        <g style="transform:translateX(calc(-103px * var(--pick))) scale(calc(1 - .65 * var(--pick)))">${icon}</g>
        <g style="transform:translate(calc(37px * var(--pick)),calc(116px * var(--pick)))">
          ${txt(0,-118,library,28,ink,720)}</g>
        <g style="transform:translate(calc(37px * var(--pick)),calc(-92px * var(--pick)))" font-family="var(--pm-font-mono)">
          ${txt(0,122,demo,22,muted,540)}</g>
        <g style="transform:translateY(calc(-105px * var(--pick)));opacity:calc(1 - var(--pick))">${caption}</g>
      </g>
    </g>`
  }).join('')

  // Adapt the gallery's gsap/draw-svg edge trace to the identity branch in He et al., Fig. 2.
  beat(0,'.library',{opacity:0,y:15})
  beat(1,'.workshop',{'--trace':0})
  beat(2,'.workshop',{'--turn':0})
  beat(3,'.workshop',{'--pick':0})
  beat(4,'.identity',{drawSVG:0})
  beat(5,'.check',{opacity:0,y:18})
  const steps = ['Browse examples','Choose by story','Draw the path','Check the result']
  const route = steps.map((s,i)=>label(8+i*257,33,s,23,ink,680) +
    (i<3 ? arrow(217+i*257,25,248+i*257,25) : '')).join('')
  return `<g class="workshop" style="--pick:1;--trace:1;--turn:1">
    ${route}
    <g style="opacity:var(--pick)">${box(5,72,304,90,soft,9)}</g>
    <g class="library">${gallery}</g>
    <g transform="translate(500 406)">
      <g style="transform:scale(calc(.1 + .9 * var(--pick)));opacity:var(--pick)">
        <g transform="translate(-500 -406)">
        ${label(7,213,'How can the input x',25,ink,710)}
        ${label(7,243,'bypass the layers F(x)?',25,ink,710)}
        ${label(7,283,'Trace x to the sum in GSAP.',22,muted,520)}
        ${label(7,311,'Keep both endpoints fixed.',22,muted,520)}
        ${dot(393,275,27,soft)}${txt(393,284,'x',28,blue,680)}
        ${arrow(422,275,507,275,muted)}${box(520,242,127,66,paper,6,rule)}${txt(584,284,'F(x)',27,ink,680)}
        ${arrow(651,275,726,275,muted)}${dot(759,275,28,ink)}${dot(759,275,25,paper)}${txt(759,285,'+',32,ink,700)}
        <path class="identity" d="M393 247V218Q393 202 409 202H743Q759 202 759 218V247"
          stroke="${blue}" stroke-width="6" fill="none" stroke-linecap="round"/>
        <g class="check">
          ${arrow(791,275,840,275,muted)}${txt(919,284,'F(x) + x',27,ink,690)}
          ${label(7,366,'If the layers learn F(x) = 0, the sum preserves x.',24,blue,690)}
          ${label(7,401,'Check Fig. 2, then rewind. Does the path reach the plus sign in 440 ms?',22,ink,560)}
        </g>
        </g>
      </g>
    </g>
  </g>`
})

export default defineScene(async ctx => {
  const scene = await workshop.create(ctx)
  const stage = ctx.root.querySelector<SVGGElement>('.workshop')!
  const orbit = clusterPreview(stage.querySelector<SVGGElement>('.cloud')!)
  return {
    seek(ms) {
      scene.seek(ms)
      orbit(Number(stage.style.getPropertyValue('--turn')))
    },
    dispose() { scene.dispose?.() },
  }
})
