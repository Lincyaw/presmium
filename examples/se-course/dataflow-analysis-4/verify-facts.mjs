// Independent computation from the source program, in the PDF's bit order.
import assert from 'node:assert/strict'
const expressions = [['p−1',['p']],['z/5',['z']],['2*y',['y']],['e⁷*x',['x']],['y+3',['y']]]
const code = {
  B1:[['y',0]], B2:[['k',1],['p',3]], B3:[['z',4]],
  B4:[['x',2],['q',3]], B5:[['m',3],['y',1]],
}
const predecessors={B1:['entry'],B2:['B1','B4'],B3:['B2'],B4:['B2'],B5:['B3','B4']}
const bits = set=>expressions.map((_,i)=>set.has(i)?'1':'0').join('')
const transfer=(input,statements)=>{
  const out=new Set(input)
  for (const [assigned,generated] of statements){
    for(const i of out) if(expressions[i][1].includes(assigned)) out.delete(i)
    if(!expressions[generated][1].includes(assigned)) out.add(generated)
  }
  return out
}
const out={entry:new Set(),...Object.fromEntries(Object.keys(code).map(b=>[b,new Set([0,1,2,3,4])]))}
const expected={B1:'10000',B2:'01010',B3:'00011',B4:'01110',B5:'01010'}
const sweeps=[]
for(let n=1;n<=2;n++){
  const records=[]
  for(const b of Object.keys(code)){
    const ps=predecessors[b].map(p=>out[p]);const input=new Set([...ps[0]].filter(i=>ps.every(s=>s.has(i))))
    const prev=bits(out[b]);out[b]=transfer(input,code[b]);const next=bits(out[b])
    records.push({block:b,input:bits(input),output:next,changed:prev!==next})
    assert.equal(next,expected[b])
    if(b==='B5') assert.equal(bits(input),'00010')
    if(n===2&&b==='B2') assert.equal(bits(input),'00000')
  }
  sweeps.push(records)
}
assert.ok(sweeps[0].every(r=>r.changed));assert.ok(sweeps[1].every(r=>!r.changed))
const gen=Object.fromEntries(Object.entries(code).map(([b,s])=>[b,bits(transfer(new Set(),s))]))
const kill=Object.fromEntries(Object.entries(code).map(([b,s])=>[b,bits(new Set(expressions.flatMap((e,i)=>s.some(([v])=>e[1].includes(v))?[i]:[])))]))
assert.deepEqual(gen,{B1:'10000',B2:'01010',B3:'00001',B4:'00110',B5:'01010'})
assert.deepEqual(kill,{B1:'00101',B2:'10000',B3:'01000',B4:'00010',B5:'00101'})
console.log(JSON.stringify({expressions:expressions.map(e=>e[0]),gen,kill,sweeps},null,2))
