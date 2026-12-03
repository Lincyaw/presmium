import assert from 'node:assert/strict'
import {BLOCKS,VARIABLES,bits,ROUNDS,TRACE} from './scenes/data.ts'
const expected=[['0011101','1001001','1001000','0101000','0001000'],['0011101','1001001','1001000','0101001','0001000'],['0011101','1001001','1001000','0101001','0001000']]
ROUNDS.forEach((r,i)=>assert.deepEqual(BLOCKS.map(b=>bits(r.input[b.id])),expected[i]))
assert.deepEqual(BLOCKS.map(b=>bits(ROUNDS[2].output[b.id])),['1001001','1101001','0001000','1001001','0000000'])
assert.deepEqual(TRACE.slice(5,10).flatMap(t=>t.changed),['B4']);assert.deepEqual(TRACE.slice(10).flatMap(t=>t.changed),[])
const examples=[['k=n'],['k=v'],['v=2'],['v=v-1'],['v=2','k=v'],['k=v','v=2']]
const liveIn=lines=>{let live=new Set(['v']);for(const s of [...lines].reverse()){const [lhs,rhs]=s.split('=');live.delete(lhs);for(const x of rhs.match(/[a-z]+/g)??[])live.add(x)}return live.has('v')}
assert.deepEqual(examples.map(liveIn),[true,true,false,true,false,true])
console.log(JSON.stringify({variables:VARIABLES,roundInputs:expected,round2Changed:['B4'],round3Changed:[],sixExamples:examples.map(liveIn),source:'PDF pp16–28,34–90'},null,2))
