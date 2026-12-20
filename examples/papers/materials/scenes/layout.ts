import { museum, type MuseumKind } from './museum.ts'
import { teach } from './teach.ts'

const ink = 'var(--c-ink)', accent = 'var(--c-accent)', soft = 'var(--c-accent-soft)'
const muted = 'var(--c-muted)', edge = 'var(--c-line-strong)', surface = 'var(--c-surface)'

export default teach(({ variant }, { beat, txt, line, box, arrow }) => {
  const tag = (x: number, y: number, label: string) => txt(x, y, label, 22, muted, 500)
  const group = (cls: string, content: string) => `<g class="${cls}">${content}</g>`
  const path = (x: number, y: number, w: number) =>
    (['question','gate','answer'] as MuseumKind[]).map((kind,i) =>
      museum(kind, x + w*i/2,y, w/6, i ? accent : ink) +
      (i < 2 ? arrow(x + w*i/2 + w*.13,y,x+w*i/2+w*.37,y) : '')).join('')

  if (variant === 'canvas') {
    beat(0,'.margin',{opacity:0})
    beat(1,'.strip',{y:23,opacity:0})
    return box(40,12,544,306,surface,0,edge) +
      group('margin', `<g stroke-dasharray="6 5">${line(73,12,73,281,accent,2)}${line(551,12,551,281,accent,2)}</g>` +
        txt(90,64,'Why did the guide get Sunday wrong?',24,ink,720,'start') + path(138,164,350) +
        txt(674,75,'16:9',42,ink,750) + txt(780,71,'Canvas',25,ink,550,'start') +
        txt(674,150,'6%',42,ink,750) + txt(780,146,'Side margins',25,ink,550,'start')) +
      group('strip',box(41,281,542,36,soft,0) + txt(313,307,'Captions',21,accent) +
        txt(674,225,'88%',42,ink,750) + txt(780,221,'Content',25,ink,550,'start') +
        txt(674,300,'12%',42,accent,750) + txt(780,296,'Captions',25,accent,600,'start'))
  }
  if (variant === 'alignment') {
    beat(0,'.guide',{opacity:0})
    beat(1,'.align',{x:48})
    const row = (i: number, label: string, detail: string) => {
      const y=62+i*106
      return group(i===1?'align':'aligned',museum((['question','gate','answer'] as const)[i]!,120,y,65,i===1?accent:ink)+
        txt(220,y+8,label,30,ink,700,'start')+txt(505,y+8,detail,24,muted,500,'start'))
    }
    return group('guide',`<g stroke-dasharray="5 6">${[78,201,485].map(x=>line(x,5,x,333,accent,2)).join('')}</g>`) +
      row(0,'Question','Which day?') + row(1,'Day filter','Keep the Sunday passage.') + row(2,'Answer','The museum closes at 16:00.')
  }
  if (variant === 'priority') {
    beat(0,'.schedule',{opacity:0.15})
    beat(1,'.chosen',{y:-98,opacity:0.2})
    return museum('question',140,112,89) + txt(140,211,'Sunday?',39,ink,740) +
      group('chosen',box(349,174,593,98,soft,9)) +
      group('schedule',txt(390,138,'Weekdays',31,muted,500,'start')+txt(889,138,'18:00',34,muted,500,'end') +
        txt(390,236,'Sunday',35,ink,700,'start') + txt(889,236,'16:00',42,accent,770,'end'))
  }
  if (variant === 'layouts') {
    const labels = ['Centered','Figure + text','Side by side']
    const uses = ['Name one idea','Interpret a figure','Compare like with like']
    const small = (x: number, n: number) => {
      const base = box(x-145,61,290,163,surface,4,edge)
      const contents = [
        museum('gate',x,141,90,accent),
        museum('passage',x-70,141,88,accent)+[113,140,167].map((y,i)=>line(x-4,y,x+111-i*12,y,i?edge:ink,9)).join(''),
        line(x,75,x,210,edge,2)+museum('passage',x-71,143,76,muted)+museum('passage',x+71,143,76,accent),
      ][n]!
      return base + txt(x,38,labels[n]!,26,ink,720) + group('view',contents) + group('uses',tag(x,278,uses[n]!))
    }
    beat(0,'.view',{opacity:0.2,y:10})
    beat(1,'.uses',{opacity:0,y:-14})
    return [165,500,835].map(small).join('')
  }
  if (variant === 'sequences') {
    beat(0,'.paths',{x:-32,opacity:0.2})
    beat(1,'.detail',{scale:0.35,transformOrigin:'left center',opacity:0})
    const labels = (y: number, name: string, reason: string) =>
      txt(285,y-7,name,29,ink,720,'start') + txt(285,y+29,reason,23,muted,500,'start')
    return group('paths',path(20,65,218) + labels(65,'Sequence','Follow a path') +
      [0,1,2].map(i=>box(44,166+36*i,176,28,i===1?accent:soft,3)).join('') +
      labels(213,'Layers','Show dependencies')) +
      line(0,138,570,138,edge,1.5) + line(0,288,570,288,edge,1.5) +
      museum('passage',62,361,107) + box(27,359,66,30,'none',1,accent) +
      group('detail',line(94,372,150,361,accent,2) + box(150,319,96,85,soft,5) +
        line(169,351,225,351,accent,7) + line(169,375,202,375,accent,7)) +
      labels(360,'Overview + detail','Inspect one part')
  }
  if (variant === 'density') {
    beat(0,'.hub',{scale:0.35,transformOrigin:'center'})
    beat(1,'.explain',{opacity:0,x:-44})
    return group('hub',museum('gate',254,143,176,accent)+txt(254,279,'Day filter',32,ink,750))+
      group('explain',txt(489,112,'Why this step matters',34,ink,750,'start')+
        txt(489,173,'Both passages mention hours.',26,muted,500,'start')+
        txt(489,220,'Only one matches Sunday.',26,ink,600,'start'))
  }
  if (variant === 'rhythm') {
    const xs = [286,563,840]
    const slide = (x: number, y: number, figure: string) =>
      box(x-119,y-67,238,134,surface,5,edge)+figure
    const draft = xs.map(x=>slide(x,76,museum('gate',x-61,75,63,muted) +
      [55,76,97].map((y,i)=>line(x-3,y,x+84-8*i,y,edge,9)).join(''))).join('')
    const order = ['Motivation','Method','Test']
    const strip = xs.map((x,i)=>slide(x,244,[
      line(x-87,246,x+87,246,muted) + line(x-36,227,x-36,265,accent,5) +
        line(x+45,227,x+45,265,ink,5) + line(x-36,218,x+45,218,accent,3),
      path(x-92,244,184),
      box(x-85,211,111,24,muted,2) + box(x-85,253,148,24,accent,2),
    ][i]!) + txt(x,339,order[i]!,22,ink,620)).join('')
    beat(0,'.repeated',{opacity:0.15})
    beat(1,'.replace',{y:-168,opacity:0})
    return txt(8,86,'Avoid',28,'var(--pm-color-danger)',680,'start') + group('repeated',draft) +
      group('replace',txt(8,254,'Use',28,accent,680,'start')+strip)
  }
  if (variant === 'progressive') {
    beat(0,'.sources',{x:-20,opacity:0.15})
    beat(1,'.check',{opacity:0,x:-65})
    beat(2,'.result',{opacity:0,x:-100})
    return group('sources',museum('question',95,162,84)+tag(95,257,'Sunday?')+
      arrow(160,162,232,162)+museum('passage',304,90,65,muted)+tag(304,153,'Weekdays')+
      museum('passage',304,224,65,accent)+tag(304,285,'Sunday'))+
      group('check',arrow(391,100,514,147,muted)+arrow(391,220,514,178)+
        museum('gate',597,162,97,accent)+tag(597,257,'Day filter'))+
      group('result',arrow(682,162,778,162)+museum('answer',866,162,85,accent)+txt(866,259,'16:00',31,accent))
  }
  throw new Error('Unknown layout lesson')
})
