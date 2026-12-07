import { gsapScene } from '@lincyaw/addon-motion/scene'
import { card, frame, group, line, rect, ROLE, text, tools, TYPE } from './kit.ts'

// Page `fixed-point`: the iterations as a sequence of k-tuples X₀, X₁, … ; equal consecutive tuples are a fixed point of F.
const ROWS = [
  { label: 'init', tuple: '(⊥, ⊥, …, ⊥)', name: '= X₀', by: '', y: 9 },
  { label: 'iter 1', tuple: '(v₁¹, v₂¹, …, vₖ¹)', name: '= X₁', by: '= F(X₀)', y: 19 },
  { label: 'iter 2', tuple: '(v₁², v₂², …, vₖ²)', name: '= X₂', by: '= F(X₁)', y: 29 },
  { label: 'iter i', tuple: '(v₁ⁱ, v₂ⁱ, …, vₖⁱ)', name: '= Xᵢ', by: '= F(Xᵢ₋₁)', y: 47 },
  { label: 'iter i+1', tuple: '(v₁ⁱ, v₂ⁱ, …, vₖⁱ)', name: '= Xᵢ₊₁', by: '= F(Xᵢ)', y: 57 },
]
const row = (r: typeof ROWS[number], i: number) => group(`fp-row fp-row-${i}`,
  text(4, r.y + 1.2, r.label, 'df5-muted', TYPE.body) + line(19, r.y, 26, r.y, '', i === 4 ? ROLE.accent : ROLE.line, .5) +
  text(29, r.y + 1.6, r.tuple, '', TYPE.lead) + text(72, r.y + 1.6, r.name, 'df5-heavy', TYPE.lead) + text(88, r.y + 1.6, r.by, 'df5-muted', TYPE.body))

export default gsapScene(ctx => {
  frame(ctx.root,
    group('fp-same', rect(27.5, ROWS[3]!.y - 4.8, 42, 19.6, '', ROLE.okSoft, ROLE.ok, .6)) +
    ROWS.map(row).join('') +
    group('fp-dots', text(48, 39.5, '⋮', 'df5-muted', TYPE.lead, 'middle')) +
    group('fp-equal', text(112, 50, 'Xᵢ₊₁ = Xᵢ', 'df5-ok df5-heavy', TYPE.lead) + text(112, 58.6, '∴ Xᵢ = F(Xᵢ)', 'df5-ok', TYPE.lead)) +
    group('fp-name', card(108, 3, 49, 29) + text(132.5, 12, 'fixed point of F', 'df5-heavy', TYPE.body, 'middle') +
      text(132.5, 24, 'X = F(X)', 'df5-accent df5-heavy', TYPE.big, 'middle')) +
    group('fp-stop', text(112, 69.5, 'no OUT changes → stop', 'df5-muted', TYPE.body)),
  )
  const { tl, hideAtStart, show } = tools(ctx)
  hideAtStart('.fp-row,.fp-dots,.fp-same,.fp-equal,.fp-name,.fp-stop')
  // initial: the start tuple
  show('.fp-row-0', 0, .15, { x: -3 })
  // iterate: each row is F applied to the row above
  show('.fp-row-1', 1, .08, { x: -3 }); show('.fp-row-2', 1, .4, { x: -3 }); show('.fp-dots', 1, .72)
  // equal: two consecutive tuples carry the same values
  show('.fp-row-3', 2, .05, { x: -3 }); show('.fp-row-4', 2, .3, { x: -3 }); show('.fp-same', 2, .55); show('.fp-equal', 2, .78)
  // name: that tuple is a fixed point, and the loop's test succeeds
  show('.fp-name', 3, .1); show('.fp-stop', 3, .5)
  return tl
})
