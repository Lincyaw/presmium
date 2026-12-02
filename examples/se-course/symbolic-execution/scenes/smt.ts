import { gsapScene } from '@lincyaw/addon-motion/scene'
import { TYPE, frame, text, edge } from './kit.ts'

const WORDS = { labels: ['Arithmetic + arrays + functions', 'Substitute c = b + 2', 'Simplify arithmetic', 'Read the value just written', 'No satisfying assignment'], index: ['c−2', 'b+2−2', 'b'], rhs: ['c−b+1', 'b+2−b+1', '3'] }
export default gsapScene(({ root, gsap, at, durations, color }) => {
  const index = WORDS.index.map((s, i) => text(61, 37, s, `sm-index-${i} se-code se-symbolic`, TYPE.body)).join('')
  const rhs = WORDS.rhs.map((s, i) => text(112, 37, s, `sm-rhs-${i} se-code se-symbolic`, TYPE.body)).join('')
  root.innerHTML = frame(`${text(8, 14, 'b + 2 = c', 'se-code se-symbolic', TYPE.lead)}
    ${text(8, 37, 'f(read(write(a,b,3),', 'sm-prefix se-code', TYPE.lead)}${index}${text(80, 37, ')) ≠ f(', 'sm-middle se-code', TYPE.lead)}${rhs}${text(145, 37, ')', 'sm-suffix se-code', TYPE.lead)}
    <g class="sm-substitution">${edge('M29 17V23H67V30')}${edge('M29 23H120V30')}</g>
    <g class="sm-array">${edge('M12 41V45H71V41')}${text(43, 53, 'read(write(a,b,3), b) = 3', 'se-mid se-code se-ok', TYPE.body)}</g>
    <g class="sm-reduced">${text(52, 37, 'f(3) ≠ f(3)', 'se-code se-danger', TYPE.big)}</g>
    <g class="sm-unsat">${text(80, 57, 'UNSAT', 'se-mid se-danger se-bold', TYPE.big)}</g>
    ${WORDS.labels.map((s, i) => text(80, 70, s, `sm-label sm-label-${i} se-mid se-muted`, TYPE.lead)).join('')}`, 'smt')
  const q = (s: string) => root.querySelectorAll(s)
  const T = (k: number, f: number) => (at(k) + f * durations[k]!) / 1000
  const tl = gsap.timeline()
  gsap.set(q('.sm-index-1,.sm-index-2,.sm-rhs-1,.sm-rhs-2,.sm-array,.sm-reduced,.sm-unsat,.sm-label'), { opacity: 0 })
  gsap.set(q('.sm-substitution path'), { drawSVG: '0%' })
  tl.to(q('.sm-label-0'), { opacity: 1, duration: .45 }, T(0, .12))
  tl.to(q('.sm-label-0'), { opacity: 0, duration: .25 }, T(1, .04))
  tl.to(q('.sm-substitution path'), { drawSVG: '100%', duration: .6, stagger: .15 }, T(1, .15))
  tl.to(q('.sm-index-0,.sm-rhs-0'), { opacity: 0, duration: .2 }, T(1, .40))
  tl.to(q('.sm-index-1,.sm-rhs-1,.sm-label-1'), { opacity: 1, duration: .35 }, T(1, .49))
  tl.to(q('.sm-label-1,.sm-substitution'), { opacity: 0, duration: .25 }, T(2, .04))
  tl.to(q('.sm-index-1,.sm-rhs-1'), { opacity: 0, duration: .25 }, T(2, .23))
  tl.to(q('.sm-index-2,.sm-rhs-2,.sm-label-2'), { opacity: 1, duration: .4 }, T(2, .36))
  tl.to(q('.sm-label-2'), { opacity: 0, duration: .2 }, T(3, .04))
  tl.to(q('.sm-array,.sm-label-3'), { opacity: 1, duration: .4 }, T(3, .19))
  tl.to(q('.sm-prefix'), { fill: color('ok'), duration: .4 }, T(3, .36))
  tl.to(q('.sm-label-3,.sm-array'), { opacity: 0, duration: .25 }, T(4, .04))
  tl.to(q('.sm-prefix,.sm-middle,.sm-index-2,.sm-rhs-2,.sm-suffix'), { opacity: 0, duration: .25 }, T(4, .15))
  tl.fromTo(q('.sm-reduced'), { y: 4 }, { opacity: 1, y: 0, duration: .6, immediateRender: false }, T(4, .26))
  tl.to(q('.sm-unsat,.sm-label-4'), { opacity: 1, duration: .4 }, T(4, .55))
  return tl
})
