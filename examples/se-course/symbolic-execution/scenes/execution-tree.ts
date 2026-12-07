import { gsapScene } from '@lincyaw/addon-motion/scene'
import { ROLE, TYPE, box, edge, frame, text } from './kit.ts'

// Right: the symbolic execution tree of f(x = a, y = b). Left: the input space (a, b). Each fork in the tree splits
// a region of the input space, so every path constraint is a class of inputs that run the same path.
const N = { root: [114, 18], t: [94, 34], f: [142, 34], tt: [80, 52], tf: [108, 52] } as const
const P = { x: 3, y: 9, w: 58, top: 27, bottom: 61, mid: 32 }
const pairs = (list: string[], xs: number[], ys: number[], cls: string) => list.map((s, i) => text(xs[i]!, ys[i]!, s, `se-mid se-code ${cls}`, TYPE.body)).join('')
export default gsapScene(({ root, gsap, at, durations, color }) => {
  const node = (k: keyof typeof N, cls = '') => `<circle class="et-node ${cls}" cx="${N[k][0]}" cy="${N[k][1]}" r="2.2"/>`
  const link = (a: keyof typeof N, b: keyof typeof N, cls: string) => edge(`M${N[a][0]} ${N[a][1]}L${N[b][0]} ${N[b][1]}`, cls)
  const leaf = (k: keyof typeof N, s: string, cls: string) => `<g class="${cls}">${box(N[k][0] - 11, N[k][1] + 4, 22, 8)}${text(N[k][0], N[k][1] + 9.4, s, 'se-mid se-code', TYPE.body)}</g>`
  root.innerHTML = frame(`<style>
      .se-execution-tree .et-node{fill:${ROLE.surface};stroke:${ROLE.line};stroke-width:.5}
      .se-execution-tree .et-region{stroke:none}
      .se-execution-tree .et-space{fill:none;stroke:${ROLE.line};stroke-width:.35}
    </style>
    <rect class="et-region et-r-all" x="${P.x}" y="${P.y}" width="${P.w}" height="${P.bottom - P.y}" rx="1.2"/>
    <rect class="et-region et-r-ne" x="${P.x}" y="${P.y}" width="${P.w}" height="${P.top - P.y}" rx="1.2"/>
    <rect class="et-region et-r-le" x="${P.x}" y="${P.top}" width="${P.mid - P.x}" height="${P.bottom - P.top}" rx="1.2"/>
    <rect class="et-region et-r-gt" x="${P.mid}" y="${P.top}" width="${P.x + P.w - P.mid}" height="${P.bottom - P.top}" rx="1.2"/>
    <rect class="et-space" x="${P.x}" y="${P.y}" width="${P.w}" height="${P.bottom - P.y}" rx="1.2"/>
    <g class="et-all">${text(32, 36, 'all inputs (a, b)', 'se-mid se-muted', TYPE.body)}</g>
    ${edge(`M${P.x} ${P.top}H${P.x + P.w}`, 'et-cut-1')}${edge(`M${P.mid} ${P.top}V${P.bottom}`, 'et-cut-2')}
    <g class="et-p-ne">${text(6, 14, '2b ≠ a', 'se-code', TYPE.small)}${pairs(['(0, 1)', '(5, 4)', '(2, 3)'], [13, 32, 51], [22, 22, 22], '')}</g>
    <g class="et-p-eq">${text(32, 33, '2b = a', 'se-mid se-code', TYPE.small)}</g>
    <g class="et-p-le">${text(5, 32, 'a ≤ b+10', 'se-code', TYPE.small)}${pairs(['(2, 1)', '(4, 2)', '(-6, -3)'], [17.5, 17.5, 17.5], [40, 47, 54], '')}</g>
    <g class="et-p-gt">${text(34, 32, 'a > b+10', 'se-code', TYPE.small)}${pairs(['(40, 20)', '(30, 15)', '(48, 24)'], [46.5, 46.5, 46.5], [40, 47, 54], '')}</g>
    <g class="et-caption">${text(32, 67.5, 'path constraints represent', 'se-mid se-bold', TYPE.body)}${text(32, 72.5, 'equivalence classes of inputs', 'se-mid se-bold', TYPE.body)}</g>
    ${text(N.root[0], 6, 'f(x = a, y = b)', 'se-mid se-code', TYPE.body)}${text(N.root[0] + 3, 13, 'z = 2b', 'se-code', TYPE.body)}
    ${link('root', 't', 'et-e-t')}${link('root', 'f', 'et-e-f')}${link('t', 'tt', 'et-e-tt')}${link('t', 'tf', 'et-e-tf')}
    <g class="et-l-1">${text(98, 25, '2b = a', 'se-end se-code se-symbolic', TYPE.body)}${text(130, 25, '2b ≠ a', 'se-code se-symbolic', TYPE.body)}</g>
    <g class="et-l-2">${text(85, 43, 'a > b+10', 'se-end se-code se-symbolic', TYPE.body)}${text(103, 43, 'a ≤ b+10', 'se-code se-symbolic', TYPE.body)}</g>
    ${node('root')}${node('t')}${node('f')}${node('tt', 'et-n-tt')}${node('tf')}
    ${leaf('f', '(0, 1)', 'et-leaf-f')}${leaf('tf', '(2, 1)', 'et-leaf-tf')}${leaf('tt', '(30, 15)', 'et-leaf-tt')}
    <g class="et-err">${text(N.tt[0], 70, 'ERROR', 'se-mid se-danger se-bold', TYPE.body)}</g>`, 'execution-tree')
  const q = (s: string) => [...root.querySelectorAll<SVGElement>(s)]
  const T = (k: number, f: number) => (at(k) + f * durations[k]!) / 1000
  const tl = gsap.timeline()
  const soft = { ne: 'category-1-soft', le: 'accent-soft', gt: 'danger-soft' } as const
  gsap.set(q('.et-r-all'), { fill: color('sunk') })
  ;(['ne', 'le', 'gt'] as const).forEach(k => gsap.set(q(`.et-r-${k}`), { fill: color(soft[k]), opacity: 0 }))
  gsap.set(q('.et-node:not(:first-of-type),.et-l-1,.et-l-2,.et-leaf-f,.et-leaf-tf,.et-leaf-tt,.et-err,.et-p-ne,.et-p-eq,.et-p-le,.et-p-gt,.et-caption'), { opacity: 0 })
  gsap.set(q('.et-node')[1]!, { opacity: 0 })
  gsap.set(q('.et-e-t,.et-e-f,.et-e-tt,.et-e-tf,.et-cut-1,.et-cut-2'), { drawSVG: '0%' })
  // root: one node, and the whole input space undivided.
  tl.fromTo(q('.et-all'), { opacity: 0 }, { opacity: 1, duration: .4, immediateRender: false }, T(0, .1))
  tl.to(q('.et-node')[0]!, { stroke: color('accent'), duration: .4 }, T(0, .3))
  // fork: 2b = a splits the tree, and the same cut splits the input space.
  tl.to(q('.et-e-t,.et-e-f'), { drawSVG: '100%', duration: .5 }, T(1, .06))
  tl.to(q('.et-node').filter((_, i) => i === 1 || i === 2), { opacity: 1, duration: .3 }, T(1, .2))
  tl.to(q('.et-l-1'), { opacity: 1, duration: .35 }, T(1, .22))
  tl.to(q('.et-all'), { opacity: 0, duration: .3 }, T(1, .36))
  tl.to(q('.et-cut-1'), { drawSVG: '100%', duration: .5 }, T(1, .38))
  tl.to(q('.et-r-ne'), { opacity: 1, duration: .4 }, T(1, .46))
  tl.to(q('.et-p-ne,.et-p-eq'), { opacity: 1, duration: .4 }, T(1, .5))
  tl.fromTo(q('.et-leaf-f'), { opacity: 0, y: -2 }, { opacity: 1, y: 0, duration: .4, immediateRender: false }, T(1, .66))
  // deeper: on the equal side, a ≤ b + 10 splits again.
  tl.to(q('.et-e-tt,.et-e-tf'), { drawSVG: '100%', duration: .5 }, T(2, .06))
  tl.to(q('.et-node').filter((_, i) => i > 2), { opacity: 1, duration: .3 }, T(2, .2))
  tl.to(q('.et-l-2'), { opacity: 1, duration: .35 }, T(2, .22))
  tl.to(q('.et-p-eq'), { opacity: 0, duration: .3 }, T(2, .36))
  tl.to(q('.et-cut-2'), { drawSVG: '100%', duration: .5 }, T(2, .38))
  tl.to(q('.et-r-le'), { opacity: 1, duration: .4 }, T(2, .46))
  tl.to(q('.et-p-le'), { opacity: 1, duration: .4 }, T(2, .5))
  tl.fromTo(q('.et-leaf-tf'), { opacity: 0, y: -2 }, { opacity: 1, y: 0, duration: .4, immediateRender: false }, T(2, .66))
  // error: the last class reaches ERROR; each class is one path.
  tl.to(q('.et-e-tt'), { stroke: color('danger'), duration: .4 }, T(3, .06))
  tl.to(q('.et-n-tt'), { fill: color('danger'), stroke: color('danger'), duration: .4 }, T(3, .16))
  tl.to(q('.et-r-gt'), { opacity: 1, duration: .4 }, T(3, .22))
  tl.to(q('.et-p-gt'), { opacity: 1, duration: .4 }, T(3, .26))
  tl.fromTo(q('.et-leaf-tt'), { opacity: 0, y: -2 }, { opacity: 1, y: 0, duration: .4, immediateRender: false }, T(3, .4))
  tl.to(q('.et-err'), { opacity: 1, duration: .35 }, T(3, .48))
  tl.to(q('.et-caption'), { opacity: 1, duration: .45 }, T(3, .66))
  return tl
})
