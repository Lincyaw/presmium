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
    return group(`${prefix}-${b}`,rect(p.x,p.y,p.w,p.h)+text(b==='B5'?30:b==='B3'?90:p.x+1,b==='B5'?66:b==='B3'?40:p.y-1,b,'df-muted',TYPE.small)+CODES[b].map((s,i)=>text(p.x+2,p.y+5+i*4.5,s,'df-mono',TYPE.small)).join(''))
  }).join('')
  return group(`${prefix}-graph`,edges+nodes+text(55,3.3,'Entry','df-muted',TYPE.small,'middle')+text(55,76,'Exit','df-muted',TYPE.small,'middle'))
}
export const vectors = (prefix:string, values:Partial<Record<Block,string>>, cls='') => (Object.keys(values) as Block[]).map(b=>text(VECTOR[b].x,VECTOR[b].y,values[b]!,`${prefix}-out-${b} df-mono ${cls}`,TYPE.body)).join('')
export const legend = (x=101,y=7) => EXPRESSIONS.map((s,i)=>text(x,y+i*5.3,`E${i+1}  ${s}`,'df-mono',TYPE.body)).join('')
export const bits = (value:string,x:number,y:number,prefix:string,size=TYPE.lead,gap=8) => value.split('').map((v,i)=>text(x+i*gap,y,v,`${prefix}-${i} df-mono`,size,'middle')).join('')

// The same source diamond is kept in place on the opening, paths and must pages.
export const diamond = (prefix:string, mode:'full'|'missing'|'same-value'|'temporary'='full') => {
  const temp=mode==='temporary', same=mode==='same-value'
  const top=temp?'t = e¹⁶ * x':same?'a = e¹⁶ * x  (x = 3)':'a = e¹⁶ * x'
  const left=mode==='missing'?['x = …']:same?['x = 3']:[`x = …`,`${temp?'t':'b'} = e¹⁶ * x`]
  return group(`${prefix}-diamond`,
    arrow('M48 18L23 31',23,31,`${prefix}-tl`)+arrow('M77 18L104 31',104,31,`${prefix}-tr`)+
    arrow('M23 45L48 58',48,58,`${prefix}-lj`)+arrow('M104 36L77 58',77,58,`${prefix}-rj`)+
    group(`${prefix}-top`,rect(32,6,62,12)+text(63,14,top,'df-mono',TYPE.body,'middle'))+
    group(`${prefix}-left`,rect(2,31,47,14)+left.map((s,i)=>text(5,37+i*5,s,'df-mono',TYPE.body)).join(''))+
    group(`${prefix}-right`,text(110,26,'bypass','df-muted',TYPE.small,'middle'))+
    group(`${prefix}-join`,rect(32,58,62,12)+text(63,66,temp?'c = t':'c = e¹⁶ * x','df-mono',TYPE.body,'middle')))
}
