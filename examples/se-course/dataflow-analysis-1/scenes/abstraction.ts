import { gsapScene } from '@lincyaw/addon-motion/scene'
import { arrow, chip, frame, group, ROLE, text, tools, TYPE } from './kit.ts'

// Source pp.29–33. The token itself travels from value to sign; the expression stays as its provenance.
const WORDS = { concrete: 'Concrete domain', abstract: 'Abstract domain', mapping: 'Abstraction', unknown: 'unknown', undefined: 'undefined', domain: 'Five abstract values' }
const ROWS = [
  { expression: 'v = 1000', value: '1000', sign: '+', y: 18 },
  { expression: 'v = 1', value: '1', sign: '+', y: 27 },
  { expression: 'v = -1', value: '−1', sign: '−', y: 36 },
  { expression: 'v = 0', value: '0', sign: '0', y: 45 },
  { expression: 'e ? 1 : -1', value: '±1', sign: '⊤', y: 56 },
  { expression: 'w / 0', value: 'w/0', sign: '⊥', y: 67 },
]

export default gsapScene(ctx => {
  const { root, gsap } = ctx
  frame(root, text(8, 7, WORDS.concrete, 'df-heavy') + group('ab-abstract-head', text(110, 7, WORDS.abstract, 'df-heavy')) +
    ROWS.map((r, i) => group(`ab-row ab-row-${i}`, text(8, r.y, r.expression, 'df-mono', TYPE.small) +
      arrow(`M87 ${r.y - 1}H107`, 107, r.y - 1, `ab-arrow-${i}`, ROLE.line, 'right') +
      chip(65, r.y - 6.2, r.value, `ab-token ab-token-${i}`, ROLE.concrete, 20) +
      group(`ab-name-${i}`, i === 4 ? text(135, r.y, WORDS.unknown, 'df-muted', TYPE.small) : i === 5 ? text(135, r.y, WORDS.undefined, 'df-muted', TYPE.small) : ''))).join('') +
    group('ab-map', text(81, 73, WORDS.mapping, 'df-accent', TYPE.small, 'middle')) +
    group('ab-domain', text(128, 73, WORDS.domain, 'df-muted', TYPE.small, 'middle')))
  const { tl, q, T, D, hideAtStart, show, draw } = tools(ctx)
  hideAtStart('.ab-abstract-head, .ab-row-4, .ab-row-5, .ab-name-4, .ab-name-5, .ab-map, .ab-domain')
  gsap.set(q('.ab-token text'), { fill: ROLE.concrete })
  show('.ab-abstract-head', 1, .02)
  const map = (i: number, k: number, f: number) => {
    draw(`.ab-arrow-${i}`, k, f)
    tl.to(q(`.ab-token-${i}`), { x: 48, duration: D(k, .15), ease: 'power2.inOut' }, T(k, f))
    tl.set(q(`.ab-token-${i} text`), { textContent: ROWS[i]!.sign, fill: ROLE.abstract }, T(k, f) + D(k, .15))
    tl.to(q(`.ab-token-${i} rect`), { stroke: ROLE.abstract, duration: .1 }, T(k, f) + D(k, .15))
  }
  for (let i = 0; i < 4; i++) map(i, 1, .03 + i * .09)
  show('.ab-map', 1, .5)
  show('.ab-row-4', 2, .02); map(4, 2, .12); show('.ab-name-4', 2, .33)
  show('.ab-row-5', 3, .02); map(5, 3, .12); show('.ab-name-5', 3, .33)
  show('.ab-domain', 4, .36)
  return tl
})
