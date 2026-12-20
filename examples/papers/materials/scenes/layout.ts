import { symbol, type SymbolKind } from './symbols.ts'
import { teach } from './teach.ts'

const ink = 'var(--c-ink)', accent = 'var(--c-accent)', soft = 'var(--c-accent-soft)'
const muted = 'var(--c-muted)', edge = 'var(--c-line-strong)', surface = 'var(--c-surface)'

export default teach(({ variant }, { beat, txt, line, box, arrow }) => {
  const group = (cls: string, content: string) => `<g class="${cls}">${content}</g>`
  const path = (x: number, y: number, w: number) =>
    (['agent','slide','check'] as SymbolKind[]).map((kind,i) =>
      symbol(kind, x + w*i/2,y, w/6, i ? accent : ink) +
      (i < 2 ? arrow(x + w*i/2 + w*.13,y,x+w*i/2+w*.37,y) : '')).join('')

  const copy = (x: number, y: number, s: string, size=22, color=muted, weight=500) =>
    txt(x,y,s,size,color,weight,'start')
  if (variant === 'canvas') {
    const guide = (x: number) => `<g stroke-dasharray="6 6">${line(x,23,x,335,accent,1.6)}</g>`
    const row = (y: number, name: string, duration: string) =>
      symbol('slide',255,y,44) + copy(309,y+9,name,25,ink,620) + txt(556,y+9,duration,27,ink,710,'end')
    const notes = [
      ['01','Start with the edges','Try 6% side margins.','Align the title and the figure.'],
      ['02','Give each column a job','Left-align the labels.','Right-align durations.'],
      ['03','Leave room for captions','Use the upper 88% for content.','Keep the bottom 12% clear.']
    ]
    beat(0,'.guides',{opacity:0})
    beat(1,'.align',{x:36,opacity:0})
    beat(2,'.band',{'--shift':0})
    beat(3,'.caption',{opacity:0,y:18})
    return box(6,22,640,360,surface,3,edge) +
      copy(47,83,'Does each click finish within 500 ms?',30,ink,730) +
      symbol('check',113,176,73,accent) + txt(113,251,'Timing',26,ink,670) +
      `<g class="band" style="--shift:1">
        <g style="transform:translateY(calc(-82px + 82px * var(--shift)))">${box(220,214,365,63,soft,6)}</g>
        <g style="opacity:var(--shift)">${txt(326,316,'Remove the 200 ms delay.',22,accent,620)}</g>
      </g>` +
      row(163,'Draft','640 ms') + group('align',row(245,'Revision','440 ms')) +
      group('guides',guide(45)+guide(607)) +
      group('caption',box(7,339,638,42,soft,0)+txt(326,367,'Caption area',21,accent,580)) +
      notes.map(([n,title,a,b],i)=>{
        const y=61+i*126
        return group(['guides','align','caption'][i]!,copy(684,y,n!,21,accent,680)+copy(725,y,title!,23,ink,700)+
          copy(684,y+38,a!,21)+copy(684,y+67,b!,21))
      }).join('')
  }
  if (variant === 'layouts') {
    const choices = [
      ['One idea','Name a new object','What does the agent do?'],
      ['Figure and text','Explain a detail','Which step is delayed?'],
      ['Comparison','Match two cases','Which draft is clearer?'],
      ['Sequence','Trace a process','Who checks the draft?'],
      ['Layers','Show dependencies','What guides the agent?'],
      ['Overview and detail','Inspect a small region','How large is the gain?'],
    ]
    // Make room for the next pair without losing the previous examples.
    beat(0,'.choices',{opacity:0,y:16})
    beat(1,'.choices',{'--second':0})
    beat(2,'.choices',{'--third':0})
    const offset = 'calc((2 - var(--second) - var(--third)) * 171px)'
    return `<g class="choices" style="--second:1;--third:1">
      <g style="transform:translateX(${offset})">` + choices.map(([name,why,q],i)=>{
      const x=157+342*(i%3), y=i<3?85:296
      const thumbnail = [
        symbol('agent',x,y,61,accent),
        symbol('slide',x-44,y,58,accent)+[y-15,y,y+15].map((v,j)=>line(x+3,v,x+69-j*8,v,j?edge:ink,6)).join(''),
        symbol('slide',x-45,y,55,muted)+symbol('slide',x+45,y,55,accent),
        path(x-81,y,162),
        [0,1,2].map(j=>box(x-72,y-37+26*j,144,21,j===1?accent:soft,2)).join(''),
        symbol('slide',x-47,y,74) + box(x-71,y,45,21,'none',1,accent)+
          line(x-26,y+10,x+9,y,accent,2)+box(x+9,y-31,74,62,soft,4)+txt(x+46,y+7,'+2',19,accent),
      ][i]!
      const opacity = ['1','var(--second)','var(--third)'][i%3]
      return `<g style="opacity:${opacity}">` + txt(x,y-57,name!,24,ink,720) + box(x-101,y-46,202,92,'var(--c-sunk)',8) +
        thumbnail + txt(x,y+77,why!,22,ink) + txt(x,y+106,q!,21,muted,500) + '</g>'
    }).join('')+'</g></g>'
  }
  if (variant === 'rhythm') {
    const xs=[278,561,844]
    const names=['Problem','Method','Check']
    const verbs=['Measure the delay','Follow the draft','Compare durations']
    const panel=(x:number,y:number)=>box(x-117,y-66,234,132,'var(--c-sunk)',8)
    const draft=xs.map((x,i)=>panel(x,103)+txt(x,24,names[i]!,23,ink,700)+
      symbol('agent',x-61,103,59,muted)+[83,103,123].map((y,j)=>line(x-3,y,x+84-j*9,y,edge,9)).join('')).join('')
    const revised=xs.map((x,i)=>`<g class="edit${i}" style="--done:1">` + panel(x,276)+
      [line(x-89,280,x+89,280,muted)+line(x-55,266,x-55,295,accent,4)+line(x+53,266,x+53,295,ink,4)+
        txt(x-55,324,'440',20)+txt(x+53,324,'640',20)+`<g style="opacity:var(--done)">${line(x-55,255,x+53,255,accent,4)}</g>`+txt(x,244,'200 ms',20,accent),
        path(x-90,253,180) + `<g style="transform:translateX(calc((var(--done) - 1) * 123px))">${box(x+16,292,90,32,soft,5)+txt(x+61,315,'Draft',20,accent)}</g>`,
        box(x-88,240,99,24,accent,2)+txt(x+43,259,'440',21)+`<g style="transform-box:fill-box;transform-origin:center;transform:scaleY(var(--done))">${box(x-88,290,144,24,muted,2)}</g>`+txt(x+85,310,'640',21,accent)
      ][i]!+txt(x,386,verbs[i]!,22,ink,600)+'</g>').join('')
    beat(0,'.repeated',{opacity:0.2})
    xs.forEach((_,i)=>beat(i+1,'.edit'+i,{'--done':0,opacity:0}))
    return copy(4,88,'Avoid',25,'var(--pm-color-danger)',710)+copy(4,122,'Same fade',21)+
      group('repeated',draft) +
      group('edit0',copy(4,271,'Use',25,accent,710)+copy(4,305,'A new task',21))+revised
  }
  throw new Error('Unknown layout lesson')
})
