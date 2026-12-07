import { gsapScene } from '@lincyaw/addon-motion/scene'
import { ROLE, TYPE, edge, frame, text } from './kit.ts'

// Propositions and connectives first; then one formula is built in place: literals, a clause (OR of literals),
// CNF (AND of clauses). Each symbol of the formula keeps its column, so the brackets below point at real symbols.
const F = '(A ∨ ¬B ∨ ¬C) ∧ (¬D ∨ E ∨ F)'
const CW = TYPE.big * .6
const X0 = 80 - F.length * CW / 2
const cx = (i: number) => X0 + (i + .5) * CW
const BASE = 45
const GROUPS: Record<string, number[]> = {
  lit: [1, 5, 6, 10, 11], or1: [3, 8], par1: [0, 12], and: [14], second: [16, 17, 18, 20, 22, 24, 26, 27],
}
export default gsapScene(({ root, gsap, at, durations, color }) => {
  const sym = (i: number) => {
    const c = F[i]!
    const cls = /[A-F]/.test(c) ? 'se-symbolic' : c === '∧' ? 'se-accent' : ''
    return text(cx(i), BASE, c, `se-mid se-code ${cls}`, TYPE.big)
  }
  const group = (k: string) => `<g class="fm-${k}">${GROUPS[k]!.map(sym).join('')}</g>`
  const bracket = (i0: number, i1: number, y: number, label: string, cls: string, lcls = 'se-muted') => {
    const a = X0 + i0 * CW + .6, b = X0 + (i1 + 1) * CW - .6
    return `<g class="${cls}">${edge(`M${a} ${y}V${y + 2}H${b}V${y}`)}${text((a + b) / 2, y + 7, label, `se-mid ${lcls}`, TYPE.small)}</g>`
  }
  const tile = (x: number, s: string, name: string) => `${text(x, 22, s, 'se-mid se-accent', TYPE.lead)}${text(x + 7, 22, name, '', TYPE.body)}`
  root.innerHTML = frame(`<style>.se-formulas .fm-card{fill:${ROLE.sunk}}</style>
    <g class="fm-prop"><rect class="fm-card" x="4" y="5" width="80" height="23" rx="1.4"/>${text(7, 11, 'proposition', 'se-muted', TYPE.small)}
      ${text(7, 22, '“five is greater than three”', '', TYPE.body)}${edge('M58 21H64')}<path d="M65 21l-1.8-1.1v2.2z" fill="var(--pm-color-muted)"/>${text(67, 22, 'true', 'se-ok se-bold', TYPE.lead)}</g>
    <g class="fm-conn"><rect class="fm-card" x="90" y="5" width="66" height="23" rx="1.4"/>${text(93, 11, 'connectives', 'se-muted', TYPE.small)}
      ${tile(96, '¬', 'NOT')}${tile(117, '∧', 'AND')}${tile(138, '∨', 'OR')}</g>
    ${Object.keys(GROUPS).map(group).join('')}
    ${bracket(5, 6, 48.5, 'literal', 'fm-b-lit')}
    ${bracket(0, 12, 57, 'clause = OR of literals', 'fm-b-clause')}
    ${bracket(0, 27, 65.5, 'CNF = AND of clauses', 'fm-b-cnf', 'se-bold')}
    <g class="fm-also">${text(156, 72.5, 'also CNF:  (A ∨ B) ∧ (C)', 'se-end se-code', TYPE.small)}</g>`, 'formulas')
  const q = (s: string) => [...root.querySelectorAll<SVGElement>(s)]
  const T = (k: number, f: number) => (at(k) + f * durations[k]!) / 1000
  const tl = gsap.timeline()
  gsap.set(q('.fm-prop,.fm-conn,.fm-lit,.fm-or1,.fm-par1,.fm-and,.fm-second,.fm-b-lit,.fm-b-clause,.fm-b-cnf,.fm-also'), { opacity: 0 })
  const enter = (s: string, k: number, f: number, y = 2) => tl.fromTo(q(s), { opacity: 0, y }, { opacity: 1, y: 0, duration: .45, immediateRender: false }, T(k, f))
  // propositions: a statement with a truth value, and the connectives that combine statements.
  enter('.fm-prop', 0, .06)
  enter('.fm-conn', 0, .42)
  // literals: variables and negated variables, spaced where the formula will put them.
  q('.fm-lit text').forEach((el, i) => tl.fromTo(el, { opacity: 0, y: -3 }, { opacity: 1, y: 0, duration: .4, immediateRender: false }, T(1, .08 + i * .06)))
  tl.set(q('.fm-lit'), { opacity: 1 }, T(1, .08))
  gsap.set(q('.fm-lit text'), { opacity: 0 })
  tl.to(q('.fm-b-lit'), { opacity: 1, duration: .4 }, T(1, .52))
  tl.to(q('.fm-lit text')[1]!, { fill: color('accent'), duration: .3 }, T(1, .52))
  tl.to(q('.fm-lit text')[2]!, { fill: color('accent'), duration: .3 }, T(1, .52))
  // clause: OR joins the literals into one parenthesis.
  tl.to(q('.fm-lit text')[1]!, { fill: color('ink'), duration: .3 }, T(2, .04))
  tl.to(q('.fm-lit text')[2]!, { fill: color('category-2'), duration: .3 }, T(2, .04))
  enter('.fm-or1', 2, .14, -2)
  enter('.fm-par1', 2, .3, 0)
  tl.to(q('.fm-b-clause'), { opacity: 1, duration: .4 }, T(2, .52))
  // cnf: AND joins a second clause; both examples are an AND of ORs.
  enter('.fm-and', 3, .1, -2)
  tl.fromTo(q('.fm-second'), { opacity: 0, x: 4 }, { opacity: 1, x: 0, duration: .6, immediateRender: false }, T(3, .22))
  tl.to(q('.fm-b-cnf'), { opacity: 1, duration: .4 }, T(3, .5))
  tl.to(q('.fm-also'), { opacity: 1, duration: .4 }, T(3, .68))
  return tl
})
