import { TYPE } from '../../kit/frame.ts'
import { teach } from './teach.ts'

const ink = 'var(--c-ink)', muted = 'var(--c-muted)', blue = 'var(--c-accent)'
const soft = 'var(--c-accent-soft)', rule = 'var(--c-line-strong)'
const face = (name: string, content: string) => `<g font-family="var(--pm-font-${name})">${content}</g>`

export default teach((_p, { txt, box, line, beat }) => {
  const label = (x:number,y:number,s:string,size=22,color=ink,weight=540) =>
    txt(x,y,s,size,color,weight,'start')
  const roles = [
    ['site','Title','Hanken Grotesk',TYPE.title],
    ['sans','Body','IBM Plex Sans',TYPE.body],
    ['mono','Code','IBM Plex Mono',TYPE.label],
    ['serif','Quote','Source Serif 4',TYPE.lead],
  ] as const
  beat(0,'.claim',{scale:0.65,transformOrigin:'left center'})
  beat(1,'.code',{opacity:0,x:-19})
  beat(2,'.quote',{y:14,opacity:0})
  beat(3,'.rule',{y:-15,opacity:0})
  return box(4,8,530,298,'var(--c-surface)',4,rule) +
    `<g class="claim">${face('site',label(37,69,'One action per click',41,ink,790))}</g>` +
    label(38,119,'Move the selected object once.',24,ink,470) +
    '<g class="code">' + box(36,148,453,50,'var(--c-sunk)',4) + box(188,148,69,50,soft,3) +
    face('mono',label(53,182,'duration = 0.44  # seconds',22,ink,530)) + '</g>' +
    '<g class="quote">' + face('serif',label(38,256,'“Hold until the next click.”',29,blue,610)) + '</g>' +
    label(583,36,'Role',22,muted)+label(695,36,'Typeface',22,muted)+txt(982,36,'Width',22,muted,560,'end') +
    roles.map(([font,role,name,size],i)=>{
      const y=94+i*61
      return `<g class="${role.toLowerCase()}">` + line(582,y-39,986,y-39,rule,1.5)+label(583,y,role,22,ink,660) +
        `${face(font,label(695,y,name,22,ink,510))}${txt(982,y,size+'%',22,blue,640,'end')}</g>`
    }).join('') +
    `<g class="rule">${line(5,331,984,331,rule,1.5)}
      ${label(8,378,'Color marks the focus.',23,blue,680)}
      ${label(292,378,'Use direct labels. Never add a vertical bar beside prose.',23,ink)}</g>`
})
