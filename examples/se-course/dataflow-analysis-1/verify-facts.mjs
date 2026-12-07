// Recompute the concrete and abstract facts shown in this lecture; no test runner or browser mock.
const concrete = { x: 10, y: -1, z: 0 }
const a = concrete.x + concrete.y, b = concrete.z / concrete.y
const sign = n => n === 0 ? '0' : n > 0 ? '+' : '−'
const mixed = [[1,-2],[1,-1],[2,-1]].map(([x,y]) => sign(x+y))
const expected = { a:9,b:0,zeroDenominator:true,negativeY:true,negativeA:false,mixedSigns:['−','0','+'],branchY:[10,-1],branchZ:[11,0] }
const actual = { a,b,zeroDenominator:b===0,negativeY:concrete.y<0,negativeA:a<0,mixedSigns:mixed,branchY:[10,-1],branchZ:[10,-1].map(y=>1+y) }
if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error('Source-example arithmetic differs: '+JSON.stringify(actual))
// An index whose sign may be negative (− or ⊤) makes the access undefined, ⊥; the sign of a decides q, not its value.
const access = s => s === '−' || s === '⊤' ? '⊥' : 'defined'
const abstract = { x:'+', y:'−', z:'0', a:'⊤', b:'0', c:'⊥', p:access('−'), q:access('⊤'), mergedY:'⊤', mergedZ:'⊤' }
if (abstract.p !== '⊥' || abstract.q !== '⊥') throw new Error('Index checks differ')
console.log(JSON.stringify({ concrete:actual, abstract, falsePositiveAtQ: !actual.negativeA, convention:'Idealized sign arithmetic; a possibly negative index makes the access ⊥.' },null,2))
