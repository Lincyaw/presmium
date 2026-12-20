import { symbol } from './symbols.ts'
import { teach } from './teach.ts'

const ink = 'var(--c-ink)', muted = 'var(--c-muted)', accent = 'var(--c-accent)'
const edge = 'var(--c-line-strong)'

export default teach((p, { txt, line, box, arrow, beat }) => {
  const body = (x: number, y: number, value: string, size = 22, color = muted, weight = 500) =>
    txt(x,y,value,size,color,weight,'start')
  const group = (name: string, text: string) => `<g class="${name}">${text}</g>`
  if (p.variant === 'draw-icon') {
    // The source and silhouette stay in view when the small-size test appears.
    const lattice = Array.from({length:9}, (_,i) =>
      line(339+i*24,62,339+i*24,254,'var(--c-line-strong)',1) +
      line(339,62+i*24,531,62+i*24,'var(--c-line-strong)',1)).join('')
    const source = body(6,29,'1   Identify the object',25,ink,710) +
      box(6,60,267,195,'var(--c-sunk)',9) +
      body(25,104,'Source paper',25,ink,720) + line(25,123,249,123,edge,2) +
      box(24,143,63,18,accent,2) + line(25,185,241,185,muted,6) + line(25,208,185,208,muted,6) +
      group('source',body(7,297,'Keep the page silhouette.',22,ink,580) + body(7,327,'Omit the body text.'))
    const grid = body(326,29,'2   Draw on a 64-unit grid',25,ink,710) + lattice +
      `<g transform="translate(339 62) scale(3)" stroke="${ink}" stroke-width="3.7" fill="none" stroke-linejoin="round" stroke-linecap="round">
        <path d="M11 6H41L54 19V58H11Z M41 6V19H54"/>
        <g class="detail" stroke="${accent}"><path d="M20 18H30V25H20Z" stroke="none" fill="${accent}"/>
        <path d="M20 35H45M20 45H37"/></g></g>` +
      line(489,91,552,83,muted,2) + body(563,89,'Fold',21,ink,630) +
      group('detail',line(427,125,550,128,accent,2) + body(563,135,'Tab',21,accent,630) +
        line(475,167,552,192,accent,2)+body(563,200,'Text',21,accent,630)) +
      body(326,297,'A folded corner signals a page.',22,ink,580) +
      group('detail',body(326,327,'Two strokes stand in for text.'))
    const small =
      symbol('skill',718,104,50,muted) + body(763,112,'Design skill',23,ink,620) +
      line(686,148,989,148,'var(--c-line)',2) +
      symbol('brief',718,193,50,accent) + body(763,201,'Source paper',23,accent,620) +
      body(681,297,'Can you tell them apart?',22,ink,600) + body(681,327,'If lines merge, drop one.')
    beat(0,'.source',{opacity:0,y:15})
    beat(1,'.detail',{opacity:0,x:-10})
    beat(2,'.sample',{x:-24,opacity:0})
    return source + grid + arrow(283,158,319,158) +
      group('sample',body(681,29,'3   Test it in context',25,ink,710) + small + arrow(622,158,659,158) +
      line(6,357,992,357,'var(--c-line)',2) + body(6,396,'One stroke style across the set',22,ink,650) +
      (['agent','slide','check'] as const).map((kind,i)=>symbol(kind,434+i*189,385,43,accent) +
        body(470+i*189,393,['Agent','Draft','Review'][i]!,22,ink)).join(''))
  }
  throw new Error('Unknown symbol lesson')
})
