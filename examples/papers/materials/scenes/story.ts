import { data } from './resnet.ts'
import { symbol } from './symbols.ts'
import { teach } from './teach.ts'

const ink = 'var(--c-ink)', muted = 'var(--c-muted)', accent = 'var(--c-accent)'
const soft = 'var(--c-accent-soft)', paper = 'var(--c-surface)'

export default teach((p, { txt, arrow, box, beat }) => {
  const label = (x: number, y: number, text: string, size = 23, color = ink, weight = 530) =>
    txt(x,y,text,size,color,weight,'start')
  if (p.variant === 'guide-motivation') {
    beat(0,'.draft',{opacity:0,y:12})
    beat(1,'.problem',{opacity:0,x:-28})
    beat(2,'.route',{opacity:0,y:18})
    // The first attempt is deliberately missing the reason for the shortcut.
    const network = (x:number,y:number,n:number, stride=12) =>
      Array.from({length:n},(_,i)=>box(x+i*stride,y,stride-2,28,i===n-1?accent:muted,2)).join('')
    return `${symbol('agent',29,29,54,accent)}
      ${label(74,39,'“Explain ResNet to a new lab member.”',29,ink,710)}
      ${symbol('skill',723,29,48,accent)}${label(760,37,'Skill attached',24,muted)}
      <g class="draft">
        ${box(3,79,416,181,'var(--c-sunk)',10)}
        ${label(25,114,'Agent draft',21,muted,650)}
        ${label(25,155,'ResNet adds shortcuts.',28,ink,720)}
        ${box(26,195,38,33,paper,7)}${txt(45,219,'x',22)}
        ${arrow(73,211,135,211,muted)}${network(146,197,6)}
        ${arrow(225,211,293,211,muted)}${txt(318,222,'+',32)}
        <path d="M45 193V179H318V195" stroke="${accent}" fill="none" stroke-width="4" stroke-linejoin="round"/>
        ${label(4,297,'What problem does that solve?',24,ink,660)}
      </g>
      <g class="problem">
        ${label(473,102,'Start with the puzzle',23,accent,710)}
        ${label(473,142,'Why did the deeper model do worse?',26,ink,710)}
        ${label(473,192,'18 layers',22)}${network(609,170,18,6)}${txt(984,193,data[0]!.first.toFixed(2)+'%',23,ink,660,'end')}
        ${label(473,238,'34 layers',22)}${network(609,216,34,6)}${txt(984,239,data[1]!.first.toFixed(2)+'%',23,ink,660,'end')}
        ${label(473,285,'Plain networks · ImageNet error · He et al., Table 2',21,muted)}
      </g>
      <g class="route">
        ${label(4,349,'Give the agent a worked example it can follow',26,ink,715)}
        ${label(4,397,'Plan the story',22,accent,650)}${arrow(168,389,211,389)}
        ${label(233,397,'Lay out the evidence',22)}${arrow(460,389,503,389)}
        ${label(527,397,'Animate the method',22)}${arrow(746,389,789,389)}
        ${label(814,397,'Check the draft',22)}
      </g>`
  }
  if (p.variant === 'reader-questions') {
    // The same obstacle has two entry points. The rest of the argument stays unchanged.
    const rows = [
      ['Problem','What needs to be faster?','Training a translation model.'],
      ['Prior work','What slows it down?','Recurrent models process words in order.'],
      ['Method','What can run in parallel?','Self-attention compares words at once.'],
      ['Evidence','How long did training take?','3.5 days on 8 P100 GPUs (big model).'],
      ['Limits','Does that prove a speedup?','No. We need a baseline on the same GPUs.'],
    ] as const
    const stages = ['prior','method','test','scope']
    stages.forEach((name,i)=>beat(i,'.questions',{['--'+name]:0}))
    const advance = stages.map(name=>'var(--'+name+')').join(' + ')
    return `<g class="questions" style="${stages.map(name=>'--'+name+':1').join(';')}">
      ${label(8,30,'For a newcomer',22,accent,710)}
      ${label(8,70,'Why wait for the previous word?',24,ink,620)}
      ${label(525,30,'For a specialist',22,accent,710)}
      ${label(525,70,'Can we parallelize across positions?',24,ink,620)}
      <g style="transform:translateY(calc((${advance}) * 57px))">${box(0,116,998,51,soft,6)}</g>
      ${rows.map(([name,question,detail],i)=>{
        const y=149+57*i
        return label(11,y,name,22,ink,710)+label(160,y,question,21,muted,530)+
          `<g style="opacity:${i?'var(--'+stages[i-1]+')':'1'}">${label(525,y,detail,21,ink,560)}</g>`
      }).join('')}
    </g>`
  }
  throw new Error('Unknown story lesson')
})
