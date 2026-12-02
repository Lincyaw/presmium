// All numeric example data comes from the original deck, pages indicated here.
export const COSTS = [
  { name:'Command / control', values:[46,20,34] },
  { name:'Spaceborne', values:[34,20,46] },
  { name:'Operating', values:[33,17,50] },
  { name:'Scientific', values:[44,26,30] },
  { name:'Business', values:[44,28,28] },
] as const // p.22
export const EDGES = [
  {from:0,to:1,input:'a'}, {from:1,to:2,input:'a'}, {from:1,to:3,input:'b'},
  {from:2,to:3,input:'b'}, {from:3,to:0,input:'c'},
] as const // pp.58–59; rows=from, columns=to
export const IDENTIFIERS = [
  {value:'answer_ok',accepted:true}, {value:'L1',accepted:true}, {value:'input5case',accepted:true},
  {value:'2time',accepted:false}, {value:'a*b',accepted:false}, {value:'answer_',accepted:false}, {value:'_ab',accepted:false},
] as const // p.63
export type IdentifierState = 'q0' | 'q1' | 'q2' | 'reject'
export function identifierNext(q: IdentifierState, ch: string): IdentifierState {
  const letter=/^[A-Za-z]$/.test(ch), digit=/^[0-9]$/.test(ch)
  if(q==='q0') return letter?'q1':'reject'
  if(q==='q1'||q==='q2') return letter||digit?'q1':ch==='_'?'q2':'reject'
  return 'reject'
}
export function identifierTrace(value:string) {
  const states:IdentifierState[]=['q0']; for(const ch of value) states.push(identifierNext(states.at(-1)!,ch))
  return states
}
