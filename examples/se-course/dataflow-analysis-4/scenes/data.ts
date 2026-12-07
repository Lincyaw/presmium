import { arrow, group, rect, ROLE, text, TYPE } from './kit.ts'

export const EXPRESSIONS = ['p−1', 'z/5', '2*y', 'e⁷*x', 'y+3'] as const
export const CODES = {
  B1: ['y = p − 1'], B2: ['k = z / 5', 'p = e⁷ * x'],
  B3: ['z = y + 3'], B4: ['x = 2 * y', 'q = e⁷ * x'], B5: ['m = e⁷ * x', 'y = z / 5'],
} as const
export const OUT = { B1: '10000', B2: '01010', B3: '00011', B4: '01110', B5: '01010' } as const
export const GEN = { B1:'10000', B2:'01010', B3:'00001', B4:'00110', B5:'01010' } as const
export const KILL = { B1:'00101', B2:'10000', B3:'01000', B4:'00010', B5:'00101' } as const
export type Block = keyof typeof CODES
export const POS = {
  B1:{x:38,y:8,w:34,h:8}, B2:{x:38,y:23,w:34,h:12},
  B4:{x:4,y:42,w:36,h:12}, B3:{x:70,y:42,w:26,h:8}, B5:{x:38,y:59,w:34,h:12},
} as const
export const VECTOR = { B1:{x:74,y:20}, B2:{x:74,y:38}, B3:{x:80,y:57}, B4:{x:4,y:58}, B5:{x:74,y:74} } as const

export const loop = (prefix:string) => {
  const edge = (name:string,d:string,x:number,y:number) => arrow(d,x,y,`${prefix}-${name}`,ROLE.line)
  const edges = edge('entry','M55 5V8',55,8)+edge('12','M55 16V23',55,23)+
    edge('24','M49 35L22 42',22,42)+edge('23','M62 35L83 42',83,42)+
    edge('45','M22 54L49 59',49,59)+edge('35','M83 50L62 59',62,59)+
    edge('exit','M55 71V73',55,73)+
    group(`${prefix}-back`, `<path class="df-shaft" d="M4 48C-2 48 -1 19 22 20Q31 20 38 27" fill="none" stroke="${ROLE.line}" stroke-width=".5"/><path class="df-head" d="M35 25L38 27L35 28" fill="none" stroke="${ROLE.line}" stroke-width=".5"/>`)
  const nodes = (Object.keys(POS) as Block[]).map(b=>{
    const p=POS[b]
    return group(`${prefix}-${b}`,rect(p.x,p.y,p.w,p.h)+text(b==='B5'?30:b==='B3'?90:p.x+1,b==='B5'?66:b==='B3'?40:p.y-1,b,'df-muted',TYPE.small)+CODES[b].map((s,i)=>text(p.x+2,p.y+5.4+i*4.6,s,'df-mono',TYPE.body)).join(''))
  }).join('')
  return group(`${prefix}-graph`,edges+nodes+text(55,3.3,'Entry','df-muted',TYPE.small,'middle')+text(55,76,'Exit','df-muted',TYPE.small,'middle'))
}
export const vectors = (prefix:string, values:Partial<Record<Block,string>>, cls='') => (Object.keys(values) as Block[]).map(b=>text(VECTOR[b].x,VECTOR[b].y,values[b]!,`${prefix}-out-${b} df-mono ${cls}`,TYPE.body)).join('')
export const legend = (x=101,y=7) => EXPRESSIONS.map((s,i)=>text(x,y+i*5.3,`E${i+1}  ${s}`,'df-mono',TYPE.body)).join('')
export const bits = (value:string,x:number,y:number,prefix:string,size=TYPE.lead,gap=8) => value.split('').map((v,i)=>text(x+i*gap,y,v,`${prefix}-${i} df-mono`,size,'middle')).join('')

// The source diamond, kept in place on the opening, paths, must and summary pages.
// Left: the block that assigns x; right: a plain edge that preserves the top evaluation; bottom: the join.
export const DIAMOND = {
  top:{x:38,y:2,w:60,h:10}, left:{x:26,y:24,w:48,h:20}, join:{x:38,y:63,w:60,h:10},
  line:(i:number)=>32+i*8,
  // Fact slots in the source's places: after the top on the left path, beside x = …, after the left block, on the right edge.
  slot:{ top:{x:16,y:14.5}, mid:{x:2,y:28.5}, low:{x:22,y:50}, right:{x:96,y:47}, meet:{x:60,y:53} },
} as const
export const factChip = (cls:string,x:number,y:number,label='{e¹⁶*x}',role=ROLE.ok,w=22) =>
  group(cls,`<rect x="${x}" y="${y}" width="${w}" height="7.5" rx="1.6" fill="${ROLE.surface}" stroke="${role}" stroke-width=".6"/>`+text(x+w/2,y+5.4,label,'df-mono',TYPE.body,'middle'))
export const diamond = (prefix:string, o:{top?:string,left?:string[],join?:string} = {}) => {
  const D=DIAMOND, top=o.top??'a = e¹⁶ * x', left=o.left??['x = …','b = e¹⁶ * x'], join=o.join??'c = e¹⁶ * x'
  const box=(cls:string,b:{x:number,y:number,w:number,h:number},body:string)=>group(`${prefix}-${cls}`,rect(b.x,b.y,b.w,b.h)+body)
  return group(`${prefix}-diamond`,
    arrow('M50 12L45 24',45,24,`${prefix}-tl`)+arrow('M50 44L56 63',56,63,`${prefix}-lj`)+
    arrow('M92 12V63',92,63,`${prefix}-rj`)+
    box('top',D.top,`<text class="${prefix}-top-text df-mono" x="68" y="8.6" text-anchor="middle" style="font-size:${TYPE.lead}px">${top}</text>`)+
    box('left',D.left,left.map((s,i)=>`<text class="${prefix}-left-${i} df-mono" x="30" y="${D.line(i)+1.4}" style="font-size:${TYPE.lead}px">${s}</text>`).join(''))+
    box('join',D.join,`<text class="${prefix}-join-text df-mono" x="68" y="69.6" text-anchor="middle" style="font-size:${TYPE.lead}px">${join}</text>`))
}

// A block's local sets as rows of bits under the five expressions. Each cell holds a muted 0 and a hidden 1;
// a cell switches by hiding the 0 and showing the 1 with its soft fill (`${prefix}-${row}-${i}-on`).
export const COL = (i:number) => 70+i*18
export const ROW_ROLE = { IN:'accent', gen:'ok', kill:'danger', OUT:'accent' } as const
export const header = (prefix:string,y:number) => group(`${prefix}-header`,
  EXPRESSIONS.map((s,i)=>text(COL(i),y,s,'df-mono',TYPE.body,'middle')).join(''))
export const bitRow = (prefix:string,row:keyof typeof ROW_ROLE,y:number,label=row as string) => {
  const role=ROW_ROLE[row]
  return group(`${prefix}-${row}`,text(57,y+5.6,label,`df-${role==='accent'?'accent':role}`,TYPE.body,'end')+
    EXPRESSIONS.map((_,i)=>`<g class="${prefix}-${row}-${i}"><rect x="${COL(i)-8}" y="${y}" width="16" height="8" rx="1.6" fill="${ROLE.surface}" stroke="${ROLE.line}" stroke-width=".35"/>`+
      `<rect class="${prefix}-${row}-${i}-on" x="${COL(i)-8}" y="${y}" width="16" height="8" rx="1.6" fill="var(--pm-color-${role}-soft)" stroke="var(--pm-color-${role})" stroke-width=".6"/>`+
      text(COL(i),y+6,'0',`${prefix}-${row}-${i}-zero df-mono df-muted`,TYPE.lead,'middle')+
      text(COL(i),y+6,'1',`${prefix}-${row}-${i}-on df-mono df-heavy`,TYPE.lead,'middle')+'</g>').join(''))
}
export const codeCard = (prefix:string,x:number,y:number,w:number,name:string,lines:readonly string[]) => group(prefix,
  text(x,y-1.6,name,'df-muted df-heavy',TYPE.body)+rect(x,y,w,4+lines.length*7)+
  lines.map((s,i)=>`<rect class="${prefix}-hit-${i}" x="${x+1}" y="${y+1.2+i*7}" width="${w-2}" height="6.6" rx="1.2" fill="var(--pm-color-accent-soft)"/>`+
    text(x+3,y+6.6+i*7,s,'df-mono',TYPE.lead)).join(''))
