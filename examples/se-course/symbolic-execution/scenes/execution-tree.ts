import { gsapScene } from '@lincyaw/addon-motion/scene'
import { TYPE, frame, text, box, edge } from './kit.ts'

const WORDS = { root: 'z = 2b', left: '2b = a', right: '2b ≠ a', deepTrue: 'a > b + 10', deepFalse: 'a ≤ b + 10' }
export default gsapScene(({ root, gsap, at, durations, color }) => {
  const node = (x: number, y: number, cls = '') => `<circle class="et-node ${cls}" cx="${x}" cy="${y}" r="2.2" fill="var(--pm-color-surface)" stroke="var(--pm-color-line-strong)" stroke-width=".5"/>`
  const leaf = (x: number, y: number, s: string, cls: string) => `<g class="${cls}">${box(x - 16, y, 32, 9)}${text(x, y + 6, s, 'se-mid se-code', TYPE.body)}</g>`
  root.innerHTML = frame(`${text(80, 8, 'Symbolic execution tree', 'se-mid se-muted', TYPE.lead)}${text(80, 18, WORDS.root, 'se-mid se-code', TYPE.lead)}${node(80, 24)}
    <g class="et-first">${edge('M78 26L48 39', 'et-edge-true')}${edge('M82 26L132 39', 'et-edge-false')}${text(45, 30, WORDS.left, 'se-mid se-symbolic se-code', TYPE.body)}${text(128, 30, WORDS.right, 'se-mid se-symbolic se-code', TYPE.body)}${node(46, 40)}${node(134, 40)}${leaf(134, 45, '(0, 1)', 'et-input-first')}</g>
    <g class="et-deeper">${edge('M44 42L24 57', 'et-error-edge')}${edge('M48 42L76 57', 'et-normal-edge')}${text(22, 48, WORDS.deepTrue, 'se-mid se-symbolic se-code', TYPE.small)}${text(77, 48, WORDS.deepFalse, 'se-mid se-symbolic se-code', TYPE.small)}${node(22, 59, 'et-error-node')}${node(78, 59)}${leaf(78, 64, '(2, 1)', 'et-input-deeper')}</g>
    <g class="et-error">${leaf(22, 62, '(30, 15)', 'et-input-error')}${text(22, 75, 'ERROR', 'se-mid se-danger se-bold', TYPE.small)}</g>`, 'execution-tree')
  const q = (s: string) => root.querySelectorAll(s)
  const T = (k: number, f: number) => (at(k) + f * durations[k]!) / 1000
  const tl = gsap.timeline()
  gsap.set(q('.et-first,.et-deeper,.et-error,.et-input-first,.et-input-deeper'), { opacity: 0 })
  gsap.set(q('.et-first path,.et-deeper path'), { drawSVG: '0%' })
  tl.to(q('.et-node:first-of-type'), { stroke: color('accent'), duration: .5 }, T(0, .25))
  tl.to(q('.et-first'), { opacity: 1, duration: .2 }, T(1, .12))
  tl.to(q('.et-first path'), { drawSVG: '100%', duration: .65, stagger: .12 }, T(1, .16))
  tl.fromTo(q('.et-input-first'), { opacity: 0, y: -3 }, { opacity: 1, y: 0, duration: .45, immediateRender: false }, T(1, .48))
  tl.to(q('.et-deeper'), { opacity: 1, duration: .2 }, T(2, .12))
  tl.to(q('.et-deeper path'), { drawSVG: '100%', duration: .65, stagger: .12 }, T(2, .16))
  tl.fromTo(q('.et-input-deeper'), { opacity: 0, y: -3 }, { opacity: 1, y: 0, duration: .45, immediateRender: false }, T(2, .48))
  tl.to(q('.et-error-edge'), { stroke: color('danger'), duration: .5 }, T(3, .13))
  tl.to(q('.et-error-node'), { fill: color('danger'), stroke: color('danger'), duration: .5 }, T(3, .29))
  tl.to(q('.et-error'), { opacity: 1, duration: .4 }, T(3, .49))
  return tl
})
