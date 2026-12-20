import { symbol } from './symbols.ts'
import { teach } from './teach.ts'

const ink = 'var(--c-ink)'
const muted = 'var(--c-muted)'
const accent = 'var(--c-accent)'
const soft = 'var(--c-accent-soft)'
const paper = 'var(--c-surface)'
const rule = 'var(--c-line-strong)'

export default teach((p, { txt, line, arrow, box, beat }) => {
  const label = (x: number, y: number, text: string, size = 23, color = ink, weight = 530) =>
    txt(x,y,text,size,color,weight,'start')
  switch (p.variant) {
    case 'guide-motivation': {
      beat(0, '.icon-review', { opacity: 0, x: -18 })
      beat(1, '.repeat', { opacity: 0, x: -22 })
      beat(2, '.recipe', { opacity: 0, y: 13 })
      const thumbnail = (x: number, y: number) =>
        box(x,y,170,96,paper,5,rule) + line(x+14,y+16,x+97,y+16,ink,5) +
        symbol('brief',x+45,y+56,48,accent) + line(x+89,y+36,x+89,y+78,accent,3) +
        [0,1,2].map(i => line(x+101,y+40+i*16,x+151-i*6,y+40+i*16,muted,4)).join('')
      return `${symbol('agent',32,32,58,accent)}
        ${label(77,41,'“Make slides that explain this paper.”',29,ink,720)}
        ${symbol('skill',692,32,52,accent)}${label(732,40,'Design skill supplied',24,muted)}
        ${box(4,95,210,118,paper,5,rule)}${symbol('brief',109,154,113,accent)}
        <g class="icon-review">
          ${label(238,123,'Oversized icon',25,ink,735)}
          ${label(238,161,'Which details',23)}
          ${label(238,191,'should I keep?',23)}
        </g>
        <g class="repeat">
          ${thumbnail(483,90)}
          ${thumbnail(528,136)}
          ${label(723,115,'Same split and fade',25,ink,735)}
          ${label(723,153,'A bar beside the text',23)}
          ${label(723,183,'adds no meaning.',23)}
        </g>
        ${line(5,260,995,260,'var(--c-line)',2)}
        <g class="recipe">
          ${label(6,301,'Story, layout, figures and motion',27,ink,730)}
          ${symbol('skill',30,357,55,accent)}${label(73,365,'State the rule',23,ink,640)}
          ${arrow(265,357,326,357)}${symbol('slide',383,357,57,accent)}
          ${label(430,365,'Show the edit',23,ink,640)}
          ${arrow(609,357,670,357)}${symbol('check',729,357,56,accent)}
          ${label(773,365,'Verify the result',23,ink,640)}
        </g>`
    }
    case 'reader-questions': {
      // Keep the source and the reading order visible as the focus passes from problem to evidence.
      const rows = [
        ['Background', 'What is the task?', 'Translate a sentence.'],
        ['Prior work', 'Where is the bottleneck?', 'Recurrent steps run in order.'],
        ['Method', 'What changes?', 'Self-attention links positions directly.'],
        ['Test', 'Which result supports it?', '28.4 BLEU on WMT14 English–German.'],
        ['Scope', 'What remains open?', 'Will this hold for a new domain?'],
      ] as const
      // A single sliding highlight reveals the matching part of the answer column.
      const stages = ['gap','method','test','scope']
      stages.forEach((name,i)=>beat(i,'.questions',{['--'+name]:0}))
      const vars = stages.map(name=>'--'+name+':1').join(';')
      const advance = stages.map(name=>'var(--'+name+')').join(' + ')
      return `<g class="questions" style="${vars}">
          <g style="transform:translateY(calc((${advance}) * 69px))">${box(3,52,994,62,soft,6)}</g>` +
        label(21,35,'Story',23,muted,690)+label(216,35,'Reader’s question',23,muted,690)+
        label(555,35,'Attention Is All You Need',25,ink,720)+
        rows.map(([name,q,detail],i)=>{
          const y=91+69*i
          return label(21,y,name,23,accent,700)+label(216,y,q,23,ink,580)+`<g style="opacity:${i ? 'var(--'+stages[i-1]+')' : '1'}">${label(555,y,detail,22,ink,480)}</g>` +
            line(4,y-41,994,y-41,'var(--c-line)',1.5)
        }).join('') + '</g>'
    }
    default: throw new Error('Unknown story lesson')
  }
})
