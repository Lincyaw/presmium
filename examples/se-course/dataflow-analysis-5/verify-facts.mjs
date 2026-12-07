// Recompute the finite mathematical examples used in this lecture.
// This is a source-fact audit, not a repository test suite.
import assert from 'node:assert/strict'

const domain = Array.from({ length: 8 }, (_, i) => i)
const le = (a, b) => (a & b) === a
const join = (a, b) => a | b
const meet = (a, b) => a & b
let orderedPairs = 0
for (const a of domain) for (const b of domain) {
  assert(le(a, a))
  if (le(a, b)) orderedPairs++
  if (le(a, b) && le(b, a)) assert.equal(a, b)
  const upper = domain.filter(x => le(a, x) && le(b, x))
  const lower = domain.filter(x => le(x, a) && le(x, b))
  assert(upper.every(x => le(join(a, b), x)))
  assert(lower.every(x => le(x, meet(a, b))))
  for (const c of domain) if (le(a, b) && le(b, c)) assert(le(a, c))
}
assert.equal(domain.length, 2 ** 3)
assert.equal(join(1, 2), 3) // {a} union {b} = {a,b}
assert.equal(meet(1, 2), 0)
// bounds and join/meet page: S = {{a},{b},{a,b}}
const S = [1, 2, 3]
const uppers = domain.filter(u => S.every(x => le(x, u)))
const lowers = domain.filter(l => S.every(x => le(l, x)))
assert.deepEqual(uppers, [3, 7]) // {a,b}, {a,b,c}
assert.deepEqual(lowers, [0]) // ∅
assert(uppers.every(u => le(3, u)) && S.includes(3) && !S.includes(7) && !S.includes(0))
// complete page: S = {{a},{b},{c}}
assert.equal([1, 2, 4].reduce(join), 7)
assert.equal([1, 2, 4].reduce(meet), 0)
// product page: x = ({a}, ∅), y = ({b}, {c})
const x = [1, 0], y = [2, 4]
const ple = (p, q) => p.every((v, i) => le(v, q[i]))
assert(!le(1, 2) && le(0, 4) && !ple(x, y) && !ple(y, x))
assert.deepEqual(x.map((v, i) => join(v, y[i])), [3, 4])
assert.deepEqual(x.map((v, i) => meet(v, y[i])), [0, 0])
const subposet = [1, 4, 5, 7] // source pp69–70
assert.deepEqual(subposet.filter(x => le(x, 1) && le(x, 4)), [])
const words = ['singing', 'sing', 'gin', 'sin', 'pin', 'in']
assert('sin'.includes('in') && 'singing'.includes('sin'))
assert(!'pin'.includes('sin') && !'sin'.includes('pin'))
assert.deepEqual(words.filter(w => w.includes('pin') && w.includes('sin')), [])
const g = x => x | 4 // mathematical illustration g(S)=S union {c}
for (const a of domain) for (const b of domain) if (le(a, b)) assert(le(g(a), g(b)))
assert(le(1, 3) && g(1) === 5 && g(3) === 7 && le(g(1), g(3))) // monotone page: {a} ⊆ {a,b}
const iterate = start => {
  const chain = [start]
  while (true) {
    const next = g(chain.at(-1))
    chain.push(next)
    if (next === chain.at(-2)) return chain
  }
}
const fixed = domain.filter(x => g(x) === x)
assert.deepEqual(fixed, [4, 5, 6, 7])
assert.deepEqual(iterate(0), [0, 4, 4])
assert.deepEqual(iterate(7), [7, 7])
assert(fixed.every(x => le(4, x) && le(x, 7)))
assert.deepEqual([join(1, 2), join(0, 4)], [3, 4])
assert.deepEqual([meet(1, 2), meet(0, 4)], [0, 0])
console.log(JSON.stringify({ powersetElements: domain.length, orderedPairs, pairwiseBoundChecks: 64,
  missingLowerBound: true, substringCounterexample: true, sourceJoin: '{a,b}',
  sourceTransferPair: '{a,b} → {a,b,c} (given by source, body unspecified)',
  illustrativeMap: 'g(S)=S∪{c}', fixedPoints: ['{c}', '{a,c}', '{b,c}', '{a,b,c}'],
  fromBottom: ['∅', '{c}', '{c}'], fromTop: ['{a,b,c}', '{a,b,c}'],
  boundsUpper: ['{a,b}', '{a,b,c}'], boundsLower: ['∅'], monotonePair: '{a,c} ⊆ {a,b,c}',
  productJoin: '({a,b},{c})', productMeet: '(∅,∅)' }, null, 2))
