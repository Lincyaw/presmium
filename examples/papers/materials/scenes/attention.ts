import { teach } from './teach.ts'

const ink = 'var(--c-ink)', muted = 'var(--c-muted)', accent = 'var(--c-accent)'
const soft = 'var(--c-accent-soft)', rule = 'var(--c-line-strong)', paper = 'var(--c-surface)'

export default teach((_p, { txt, box, line, arrow, beat }) => {
  const tile = (x: number, y: number, name: string, focus = false) =>
    box(x-28,y-23,56,46,focus ? soft : paper,5,focus ? accent : rule) +
    txt(x,y+8,name,24,focus ? accent : ink,660)
  const scores = (x: number, y: number) =>
    Array.from({length:12}, (_,i) => box(x-50+i%4*26,y-37+Math.floor(i/4)*26,23,23,
      [soft,accent,rule,soft,paper,muted,accent][i%7],3)).join('')
  const stages = [
    ['Load a block',
      txt(-74,-52,'HBM',22,muted) + txt(84,-52,'SRAM',22,muted) +
      Array.from({length:3},(_,i)=>box(-126,-35+34*i,104,30,i===1?soft:paper,3,i===1?accent:rule)).join('') +
      txt(-74,21,'K, V',21,accent,680) + arrow(-10,14,28,14) + box(40,-35,88,98,'var(--c-sunk)',6) +
      txt(84,4,'K',23,accent,670) + txt(84,46,'V',23,accent,670)],
    ['Compute scores',
      tile(-98,-34,'Q') + tile(-98,35,'K',true) + line(-67,-34,-43,-34,muted) +
      line(-67,35,-43,35,muted) + line(-43,-34,-43,35,muted) + arrow(-43,0,-2,0) +
      scores(62,-10) + txt(62,65,'QKᵀ',23,ink,650)],
    ['Update the output',
      `<g transform="translate(-89 -36) scale(.71)">${scores(0,0)}</g>` + tile(-89,35,'V',true) +
      line(-48,-35,-24,-35,muted) + line(-59,35,-24,35,muted) + line(-24,-35,-24,35,muted) +
      arrow(-24,0,27,0) + tile(74,0,'O',true) + txt(74,64,'Output',22,ink,610)],
  ] as const

  // Each click changes one scalar. A new focus borrows the same width from both neighbors.
  // The diagrams never change identity, even when seeking backwards across the full sequence.
  const stops = ['overview','load','compute','update','return']
  stops.forEach((key,i)=>beat(i,'.pathway',{['--'+key]:0}))
  const focus = ['var(--first)','var(--second)','var(--third)']
  const offsets = ['var(--first) * 1.5 - var(--active) * 0.5','var(--first) - var(--third)',
    'var(--active) * 0.5 - var(--third) * 1.5']
  const drawings = stages.map(([name,graphic],i) => `
    <g transform="translate(${(i+.5)*1000/3} 0)">
      <g style="transform:translateX(calc((${offsets[i]}) * 76px));opacity:calc(1 - .55 * (var(--active) - ${focus[i]}))">
        ${txt(0,33,name,26,ink,710)}
        <g transform="translate(0 160)">
          <g style="transform-origin:0 0;transform:scale(calc(1 + .68 * ${focus[i]} - .23 * var(--active)))">${graphic}</g>
        </g>
      </g>
    </g>`).join('')
  const notes = [
    ['What moves between the two memories?',
      'Follow a block of keys and values from main memory to the output.'],
    ['Copy only the keys and values you need.',
      'A small block fits in fast on-chip memory (SRAM). The rest stays in main memory (HBM).'],
    ['Compare the queries with this block of keys.',
      'The query block Q and key block K produce a small tile of scores in SRAM.'],
    ['Combine the scores with the values.',
      'Update the running output and its normalization as each new block arrives.'],
    ['Why does tiling save memory traffic?',
      'Each score tile stays on chip. The full score matrix never travels to main memory.'],
  ] as const
  return `<g class="pathway" style="${stops.map(s=>'--'+s+':1').join(';')};
      --first:calc(var(--load) - var(--compute));--second:calc(var(--compute) - var(--update));
      --third:calc(var(--update) - var(--return));--active:calc(var(--load) - var(--return));opacity:var(--overview)">
    ${drawings}
    <g style="opacity:calc(1 - .75 * var(--active))">
      <g style="transform:translateX(calc(180px * var(--first) - 60px * var(--active)))">${arrow(313,160,353,160)}</g>
      <g style="transform:translateX(calc(60px * var(--active) - 180px * var(--third)))">${arrow(647,160,687,160)}</g>
    </g>
    ${line(6,283,994,283,rule,1.6)}
    <svg y="290" width="1000" height="120" overflow="hidden">
      <g style="transform:translateY(calc(-120px * (var(--load) + var(--compute) + var(--update) + var(--return))))">
        ${notes.map(([title,detail],i)=>txt(500,43+120*i,title,27,accent,720) +
          txt(500,90+120*i,detail,22,ink,510)).join('')}
      </g>
    </svg>
  </g>`
})
