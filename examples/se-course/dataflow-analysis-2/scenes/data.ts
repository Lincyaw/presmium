// Source: DataflowAnalysis2.pdf pp45–47. D1 is the leftmost bit (p30).
export const DEFINITIONS = [
  { id: 1, variable: 'x', statement: 'x = p + 1', block: 'B1' },
  { id: 2, variable: 'y', statement: 'y = q + 2', block: 'B1' },
  { id: 3, variable: 'm', statement: 'm = k', block: 'B2' },
  { id: 4, variable: 'y', statement: 'y = q - 1', block: 'B2' },
  { id: 5, variable: 'x', statement: 'x = 4', block: 'B4' },
  { id: 6, variable: 'z', statement: 'z = 5', block: 'B4' },
  { id: 7, variable: 'x', statement: 'x = m - 3', block: 'B3' },
  { id: 8, variable: 'z', statement: 'z = 2p', block: 'B5' },
] as const
export const ORDER = ['B1','B2','B3','B4','B5'] as const
export type Block = typeof ORDER[number]
export const PREDECESSORS: Record<Block, Block[]> = { B1: [], B2: ['B1','B4'], B3: ['B2'], B4: ['B2'], B5: ['B3','B4'] }
export const GEN: Record<Block, number[]> = { B1:[1,2], B2:[3,4], B3:[7], B4:[5,6], B5:[8] }
export const KILL: Record<Block, number[]> = { B1:[4,5,7], B2:[2], B3:[1,5], B4:[1,7,8], B5:[6] }
export const union = (...sets: readonly number[][]) => [...new Set(sets.flat())].sort((a,b)=>a-b)
export const transfer = (block: Block, incoming: number[]) => union(GEN[block], incoming.filter(d=>!KILL[block].includes(d)))
export const bits = (set: readonly number[]) => DEFINITIONS.map(d=>set.includes(d.id)?'1':'0').join('')
export const setLabel = (set: readonly number[]) => set.length ? `{${set.map(d=>`D${d}`).join(', ')}}` : '∅'
export const empty = (): Record<Block, number[]> => ({B1:[],B2:[],B3:[],B4:[],B5:[]})
export type Solver = { incoming: Record<Block,number[]>; outgoing: Record<Block,number[]>; cursor:number; pass:number; changed:boolean; done:boolean; last:Block|null }
export const initial = (): Solver => ({incoming:empty(),outgoing:empty(),cursor:0,pass:0,changed:false,done:false,last:null})
export const next = (previous: Solver): Solver => {
  if(previous.done) return previous
  const block=ORDER[previous.cursor]!, incoming={...previous.incoming}, outgoing={...previous.outgoing}
  incoming[block]=union(...PREDECESSORS[block].map(p=>outgoing[p]))
  outgoing[block]=transfer(block,incoming[block])
  const changed=previous.changed || bits(outgoing[block])!==bits(previous.outgoing[block])
  const end=previous.cursor===ORDER.length-1
  return {incoming,outgoing,cursor:end?0:previous.cursor+1,pass:previous.pass+(end?1:0),changed:end?false:changed,done:end&&!changed,last:block}
}
export const after = (visits: number) => {let value=initial(); for(let i=0;i<visits;i++)value=next(value);return value}
export const PASSES = [after(0),after(5),after(10),after(15)]
