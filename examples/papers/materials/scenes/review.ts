import { symbol } from './symbols.ts'
import { teach } from './teach.ts'

const ink = 'var(--c-ink)', accent = 'var(--c-accent)'
const edge = 'var(--c-line-strong)'

export default teach(({ variant }, { txt, line, box, beat }) => {
  const label = (x:number,y:number,title:string,size=23,color=ink,weight=550) =>
    txt(x,y,title,size,color,weight,'start')
  if (variant === 'brief-review') {
    const items = [
      ['Source','Can I locate every reported value?'],
      ['Density','Can I read both rows beside the chart?'],
      ['Motion','Does each click change one thing?'],
      ['Playback','Can I rewind without a jump?'],
    ]
    beat(0,'.source',{opacity:0,y:15})
    beat(1,'.density',{y:14,opacity:0})
    beat(2,'.motion',{y:14,opacity:0})
    beat(3,'.playback',{scale:0.9,transformOrigin:'center',opacity:0})
    return symbol('agent',31,35,56,accent)+label(83,44,'What to give the agent',28,ink,720)+
      symbol('check',555,35,56,accent)+label(603,44,'How to review the draft',28,ink,720)+
      box(7,87,468,304,'var(--c-sunk)',8) +
      label(34,130,'Explain the 34-layer result.',25,ink,700) +
      label(34,178,'Use Table 2 from the ResNet paper.',22)+
      '<g class="density">' + label(34,216,'Keep both rows beside the chart.',22) +
      label(34,247,'Use the same scale for both models.',22) + '</g>' +
      '<g class="motion">' + label(34,286,'Add one bar per click. Show the gap',22)+
      label(34,317,'once both bars are visible.',22) + '</g>' +
      '<g class="playback">' + label(34,369,'Rewind and check the source row.',21,accent,650) + '</g>' +
      items.map(([name,question],i)=>{
        const y = 108+i*80
        return `<g class="${name!.toLowerCase()}">`+line(527,y-25,990,y-25,edge,1.3)+label(534,y+5,name!,22,accent,650)+
          label(534,y+38,question!,22,ink,520) +
          `<path d="M947 ${y-4}l9 9 17-19" fill="none"
            stroke="var(--pm-color-ok)" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></g>`
      }).join('')
  }
  throw new Error('Unknown review lesson')
})
