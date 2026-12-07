import { gsapScene } from '@lincyaw/addon-motion/scene'
import { frame, group, ROLE, sign, text, tools, TYPE } from './kit.ts'

// Two domains side by side. Each concrete value is joined to the one sign that represents it; 1000 and 1 share +.
const VALUES = [
  { expression: 'v = 1000', sign: 0, y: 23 },
  { expression: 'v = 1', sign: 0, y: 31 },
  { expression: 'v = -1', sign: 1, y: 39 },
  { expression: 'v = 0', sign: 2, y: 47 },
  { expression: 'v = e ? 1 : -1', sign: 3, y: 57 },
  { expression: 'v = w / 0', sign: 4, y: 66 },
]
const SIGNS = [
  { s: '+', y: 18 }, { s: '−', y: 29 }, { s: '0', y: 40 },
  { s: '⊤', y: 52, name: 'unknown' }, { s: '⊥', y: 63, name: 'undefined' },
]
const SX = 111, SW = 10, SH = 8
const link = (i: number) => {
  const v = VALUES[i]!, s = SIGNS[v.sign]!, y1 = v.y - 1.1, y2 = s.y + SH / 2, x1 = 58, x2 = SX - 1
  const head = `M${x2 - 2} ${y2 - 1.2}L${x2} ${y2}L${x2 - 2} ${y2 + 1.2}`
  return `<g class="ab-link ab-link-${i}"><path class="df-shaft" d="M${x1} ${y1}C${x1 + 22} ${y1} ${x2 - 22} ${y2} ${x2 - .4} ${y2}" fill="none" stroke="${ROLE.line}" stroke-width=".45"/><path class="df-head" d="${head}" fill="none" stroke="${ROLE.line}" stroke-width=".45"/></g>`
}

export default gsapScene(ctx => {
  frame(ctx.root,
    `<ellipse cx="34" cy="44" rx="29" ry="30" fill="var(--pm-color-category-1-soft)" stroke="${ROLE.concrete}" stroke-width=".5"/>` +
    text(34, 9, 'Concrete domain (ints)', 'df-heavy', TYPE.body, 'middle') +
    group('ab-abstract', `<ellipse class="ab-abstract-edge" cx="124" cy="44" rx="27" ry="30" fill="var(--pm-color-category-2-soft)" stroke="${ROLE.abstract}" stroke-width=".5"/>` +
      text(124, 9, 'Abstract domain (signs)', 'df-heavy', TYPE.body, 'middle')) +
    VALUES.map((v, i) => group(`ab-value ab-value-${i}`, text(19, v.y, v.expression, 'df-mono', TYPE.body))).join('') +
    VALUES.map((_, i) => link(i)).join('') +
    SIGNS.map((s, i) => sign(SX, s.y, s.s, `ab-sign ab-sign-${i}`, i === 4 ? ROLE.danger : ROLE.abstract, SW, SH) +
      (s.name ? group(`ab-name-${i}`, text(SX + SW + 1.6, s.y + 5.4, s.name, 'df-muted', TYPE.small)) : '')).join('') +
    group('ab-map', text(84, 74, 'Abstraction', 'df-accent df-heavy', TYPE.body, 'middle')))
  const { tl, q, T, D, hideAtStart, show, draw } = tools(ctx)
  hideAtStart('.ab-abstract, .ab-value-4, .ab-value-5, .ab-sign, .ab-name-3, .ab-name-4, .ab-map')
  // values: only the concrete side. signs: the abstract side opens and each value is linked to its sign in turn.
  show('.ab-abstract', 1, .02)
  const map = (i: number, k: number, f: number) => {
    draw(`.ab-link-${i}`, k, f)
    const target = VALUES[i]!.sign
    // A sign appears when its first value arrives; later values reuse it.
    if (VALUES.findIndex(v => v.sign === target) === i) show(`.ab-sign-${target}`, k, f + .16)
  }
  for (let i = 0; i < 4; i++) map(i, 1, .1 + i * .16)
  show('.ab-map', 1, .8)
  show('.ab-value-4', 2, .04, { x: -2 }); map(4, 2, .18); show('.ab-name-3', 2, .4)
  show('.ab-value-5', 3, .04, { x: -2 }); map(5, 3, .18); show('.ab-name-4', 3, .4)
  // domain: the exact integers are discarded; the five signs remain as the abstract domain
  tl.to(q('.ab-value, .ab-link'), { opacity: .3, duration: D(4, .16) }, T(4, .08))
  return tl
})
