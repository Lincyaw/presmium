import { gsapScene } from '@lincyaw/addon-motion/scene'
import { arrow, chip, frame, group, rect, ROLE, text, tools, TYPE } from './kit.ts'

const WORDS = {
  input: 'IN[B]', output: 'OUT[B]', member: '{v}', question: '?', block: 'B: ?', v: 'v',
  scope: 'Track the current value of v', unchanged: 'k = n', read: 'k = v', redefine: 'v = 2', self: 'v = v − 1',
  preserve: 'Preserve future demand', local: 'Read the current value', kill: 'Overwrite the current value', readFirst: 'Read before redefining',
  live: 'v ∈ IN[B]', dead: 'v ∉ IN[B]', empty: '∅', demand: 'Future demand for v',
}
export default gsapScene(ctx => {
  const cases = [
    {key:'unchanged', code:WORDS.unchanged, reason:WORDS.preserve, live:true},
    {key:'read', code:WORDS.read, reason:WORDS.local, live:true},
    {key:'redefine', code:WORDS.redefine, reason:WORDS.kill, live:false},
    {key:'self', code:WORDS.self, reason:WORDS.readFirst, live:true},
  ]
  frame(ctx.root,
    text(8, 8, WORDS.scope, 'df-muted', TYPE.small) + text(22, 19, WORDS.input, 'df-muted', TYPE.small, 'middle') +
    text(138, 19, WORDS.output, 'df-muted', TYPE.small, 'middle') +
    rect(7, 23, 30, 18) + rect(62, 23, 38, 18) + rect(123, 23, 30, 18) +
    arrow('M40 32H58',58,32,'',ROLE.line,'right') + arrow('M104 32H119',119,32,'',ROLE.line,'right') +
    text(138, 35, WORDS.member, 'df-mono', TYPE.lead, 'middle') +
    group('be-question', text(22, 35, WORDS.question, 'df-accent', TYPE.lead, 'middle') + text(81, 35, WORDS.block, 'df-mono', TYPE.lead, 'middle')) +
    cases.map((c,i) => group(`be-case be-${c.key}`,
      text(81, 35, c.code, 'df-mono', TYPE.lead, 'middle') +
      group(`be-answer-${i}`, text(22, 35, c.live ? WORDS.v : WORDS.empty, c.live?'df-accent':'df-danger', TYPE.lead, 'middle') +
        text(80, 65, c.reason, c.live?'df-accent':'df-danger', TYPE.lead, 'middle') +
        text(80, 74, c.live ? WORDS.live : WORDS.dead, 'df-mono df-muted', TYPE.small, 'middle')) +
      chip(i===1||i===3 ? 74 : 132, 46, WORDS.v, `be-token be-token-${i}`, ROLE.abstract, 12))).join('') +
    `<path class="be-rail" d="M138 43V50H22V43" fill="none" stroke="${ROLE.line}" stroke-width=".4" stroke-dasharray="1 1"/>` +
    group('be-demand',text(80, 57, WORDS.demand, 'df-muted', TYPE.small, 'middle')))
  const { tl, q, T, D, hideAtStart, show, hide } = tools(ctx)
  hideAtStart('.be-case,.be-token,.be-demand')
  for(let i=0;i<cases.length;i++) {
    const k=i+1, current=`.be-${cases[i]!.key}`
    if(i===0) hide('.be-question',k)
    else hide(`.be-${cases[i-1]!.key}`,k)
    show(current,k,.12)
    // Each result is withheld until the current demand has crossed (or stopped at) the block.
    ctx.gsap.set(q(`.be-answer-${i}`),{opacity:0})
    show(`.be-token-${i}`,k,.2)
    const dx=i===1||i===3 ? -58 : i===2 ? -28 : -116
    tl.to(q(`.be-token-${i}`),{x:dx,duration:D(k,.22),ease:'power2.inOut'},T(k,.34))
    if(i===2) tl.to(q(`.be-token-${i} rect`),{stroke:ctx.color('danger'),duration:D(k,.12)},T(k,.59))
    hide(`.be-token-${i}`,k,.71)
    show(`.be-answer-${i}`,k,.8)
  }
  return tl
})
