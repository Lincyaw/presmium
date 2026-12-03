import { gsapScene } from '@lincyaw/addon-motion/scene'
import { chip, frame, group, rect, ROLE, text, tools, TYPE } from './kit.ts'
import { VARIABLES, bits } from './data.ts'

const WORDS = { variables: 'Fixed variable order', liveSet: 'Live set', member: '{p}', encoding: 'Bit vector', yes: '1: member', no: '0: absent', vector: bits(['p']) }
const X = (i: number) => 14 + i * 20
export default gsapScene(ctx => {
  frame(ctx.root,
    text(10, 8, WORDS.variables, 'df-muted', TYPE.small) +
    VARIABLES.map((v,i) => text(X(i) + 6, 21, v, 'df-mono df-heavy', TYPE.lead, 'middle')).join('') +
    VARIABLES.map((_,i) => rect(X(i), 29, 12, 12, `bi-cell bi-cell-${i}`)).join('') +
    group('bi-set', text(10, 56, WORDS.liveSet, 'df-muted', TYPE.small) + chip(32, 48, WORDS.member, 'bi-member', ROLE.abstract, 19)) +
    group('bi-digits', [...WORDS.vector].map((n,i) => text(X(i) + 6, 37.5, n, 'df-mono df-heavy', TYPE.lead, 'middle')).join('')) +
    group('bi-encoding', text(92, 56, WORDS.encoding, 'df-muted', TYPE.small) + text(92, 67, WORDS.vector, 'df-mono df-heavy', TYPE.lead)) +
    group('bi-legend', text(10, 73, WORDS.yes, 'df-accent', TYPE.small) + text(45, 73, WORDS.no, 'df-muted', TYPE.small)))
  const { tl, q, T, D, hideAtStart, show } = tools(ctx)
  hideAtStart('.bi-set,.bi-digits,.bi-encoding,.bi-legend')
  show('.bi-set', 1, .15)
  tl.to(q('.bi-cell-3'), { stroke: ctx.color('category-2'), attr: { 'stroke-width': .9 }, duration: D(1, .16) }, T(1, .44))
  tl.to(q('.bi-member'), { x: 36, y: -18, duration: D(2, .24), ease: 'power2.inOut' }, T(2, .1))
  tl.to(q('.bi-member'), { opacity: 0, duration: D(2, .1) }, T(2, .4))
  show('.bi-digits', 2, .49); show('.bi-encoding', 2, .58); show('.bi-legend', 2, .73)
  return tl
})
