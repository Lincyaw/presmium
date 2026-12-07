import { gsapScene } from '@lincyaw/addon-motion/scene'
import { chip, frame, group, line, rect, ROLE, text, tools, TYPE } from './kit.ts'
import { VARIABLES, bits } from './data.ts'

const WORDS = { variables: 'Fixed variable order', liveSet: 'Live set', member: '{p}', encoding: 'Bit vector', yes: '1: member', no: '0: absent', vector: bits(['p']), general: 'V1, V2, …, V100 → 100 bits', index: 'bit' }
const X = (i: number) => 14 + i * 20
export default gsapScene(ctx => {
  frame(ctx.root,
    text(10, 8, WORDS.variables, 'df-muted', TYPE.small) + text(150, 8, WORDS.general, 'df-muted df-mono', TYPE.small, 'end') +
    VARIABLES.map((_,i) => text(X(i) + 6, 46.5, String(i + 1), 'df-muted', TYPE.small, 'middle')).join('') + text(10, 46.5, WORDS.index, 'df-muted', TYPE.small) +
    VARIABLES.map((v,i) => text(X(i) + 6, 21, v, 'df-mono df-heavy', TYPE.lead, 'middle')).join('') +
    VARIABLES.map((_,i) => rect(X(i), 29, 12, 12, `bi-cell bi-cell-${i}`)).join('') +
    group('bi-set', text(10, 54, WORDS.liveSet, 'df-muted', TYPE.small) + chip(32, 48, WORDS.member, 'bi-member', ROLE.abstract, 19)) +
    chip(32, 48, WORDS.member, 'bi-copy', ROLE.abstract, 19).replace('<g ', '<g data-behind ') +
    group('bi-digits', [...WORDS.vector].map((n,i) => text(X(i) + 6, 37.5, n, 'df-mono df-heavy', TYPE.lead, 'middle')).join('')) +
    group('bi-encoding', line(55, 52.5, 68, 52.5, '', ROLE.accent) + text(72, 54, WORDS.encoding, 'df-muted', TYPE.small) + text(94, 54.6, WORDS.vector, 'df-mono df-heavy', TYPE.lead)) +
    group('bi-legend', text(10, 67, WORDS.yes, 'df-accent', TYPE.small) + text(45, 67, WORDS.no, 'df-muted', TYPE.small)))
  const { tl, q, T, D, hideAtStart, show } = tools(ctx)
  hideAtStart('.bi-copy,.bi-set,.bi-digits,.bi-encoding,.bi-legend')
  show('.bi-set', 1, .15)
  tl.to(q('.bi-cell-3'), { stroke: ctx.color('category-2'), attr: { 'stroke-width': .9 }, duration: D(1, .16) }, T(1, .44))
  // A copy of the set carries the membership up to p's cell; the set itself stays.
  tl.to(q('.bi-copy'), { opacity: 1, duration: D(2, .05) }, T(2, .06))
  tl.to(q('.bi-copy'), { x: 36, y: -18, duration: D(2, .24), ease: 'power2.inOut' }, T(2, .1))
  tl.to(q('.bi-copy'), { opacity: 0, duration: D(2, .1) }, T(2, .4))
  show('.bi-digits', 2, .49); show('.bi-encoding', 2, .58); show('.bi-legend', 2, .73)
  return tl
})
