export const VARIABLES = ['x','y','z','p','q','m','k'] as const
export const BLOCKS = [
 {id:'B1',code:['x = p + 1','y = q + z'],use:['p','q','z'],def:['x','y'],succ:['B2']},
 {id:'B2',code:['m = k','y = m - 1'],use:['k'],def:['m','y'],succ:['B4','B3']},
 {id:'B3',code:['x = x - 3'],use:['x'],def:['x'],succ:['B5']},
 {id:'B4',code:['x = 4','q = y'],use:['y'],def:['x','q'],succ:['B2','B5']},
 {id:'B5',code:['z = 2p'],use:['p'],def:['z'],succ:[]},
]
export const bits = (xs: readonly string[]) => VARIABLES.map(v=>xs.includes(v)?'1':'0').join('')
export const setLabel = (xs: readonly string[]) => xs.length ? `{${VARIABLES.filter(v=>xs.includes(v)).join(', ')}}` : '∅'
export const ordered = (xs: Iterable<string>) => VARIABLES.filter(v=>new Set(xs).has(v))
export const computeTrace = () => {
 const input:Record<string,string[]> = Object.fromEntries(BLOCKS.map(b=>[b.id,[]]))
 const output:Record<string,string[]> = Object.fromEntries(BLOCKS.map(b=>[b.id,[]]))
 const trace:{round:number,block:string,input:Record<string,string[]>,output:Record<string,string[]>,changed:string[]}[]=[]
 for(let round=1;round<=3;round++) for(const id of ['B5','B3','B4','B2','B1']){
  const b=BLOCKS.find(b=>b.id===id)!,before=bits(input[id]!)
  output[id]=ordered(b.succ.flatMap(s=>input[s]!))
  input[id]=ordered([...b.use,...output[id]!.filter(v=>!b.def.includes(v))])
  trace.push({round,block:id,input:structuredClone(input),output:structuredClone(output),changed:before===bits(input[id]!)?[]:[id]})
 }
 return trace
}
export const TRACE=computeTrace()
export const ROUNDS=[4,9,14].map(i=>TRACE[i]!)
