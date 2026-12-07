import { gsapScene } from '@lincyaw/addon-motion/scene'
import { ROLE, TYPE, edge, esc, frame, text } from './kit.ts'

// Left: the input space. Random testing wanders deep (concrete colour); at saturation a checkpoint is taken and
// concolic testing covers the neighbourhood in rings (symbolic colour); then the state is restored and random testing
// goes on. Right: the loop as pseudo-code; a bar marks the line that runs.
const CODE = [
  ['while ', 'not required coverage', ' {'],
  ['  while ', 'not saturation'],
  ['    perform random testing;'],
  ['  Checkpoint;'],
  ['  while ', 'not increase in coverage'],
  ['    perform concolic testing;'],
  ['  Restore;'],
  ['}'],
]
const C = { x: 84, y: 10, lh: 6.4 }
const lineY = (i: number) => C.y + i * C.lh
const BAR: [number, number][] = [[1, 2], [3, 3], [4, 5], [6, 6]]
const WALK1 = 'M22 12C27 15 19 19 24 23S31 25 28 30 20 35 27 38 36 37 34 43'
const WALK2 = 'M34 43C40 47 47 41 52 46S50 55 56 57 61 50 58 44'
const P1 = [34, 43], P2 = [58, 44]
export default gsapScene(({ root, gsap, at, durations, color }) => {
  const code = CODE.map((parts, i) => {
    const [a, b, c] = parts
    const body = b ? `${esc(a!)}(<tspan class="se-danger">${esc(b)}</tspan>)${esc(c ?? '')}` : esc(a!)
    const cls = i === 2 || i === 5 ? 'se-warn' : i === 3 || i === 6 ? 'se-accent' : ''
    return `<text x="${C.x}" y="${lineY(i)}" class="se-code ${cls}" font-size="${TYPE.body}">${body}</text>`
  }).join('')
  const rings = (p: number[], k: number) => `<g class="hl-rings hl-rings-${k}">${[3, 5.5, 8].map(r => `<circle class="hl-ring" cx="${p[0]}" cy="${p[1]}" r="${r}"/>`).join('')}</g>`
  root.innerHTML = frame(`<style>
      .se-hybrid-loop .hl-space{fill:var(--pm-color-sunk);stroke:${ROLE.line};stroke-width:.35}
      .se-hybrid-loop .hl-walk{stroke:${ROLE.concrete};stroke-width:.6}
      .se-hybrid-loop .hl-ring{fill:none;stroke:${ROLE.symbolic};stroke-width:.6}
      .se-hybrid-loop .hl-bar{fill:var(--pm-color-accent-soft)}
    </style>
    <circle class="hl-space" cx="40" cy="38" r="31"/>
    ${edge(WALK1, 'hl-walk hl-walk-1')}${edge(WALK2, 'hl-walk hl-walk-2')}
    ${rings(P1, 0)}
    <g class="hl-check">${[P1, P2].map((p, i) => `<circle class="hl-cp hl-cp-${i}" cx="${p[0]}" cy="${p[1]}" r="1.8" fill="${ROLE.current}"/>`).join('')}</g>
    <circle class="hl-token" cx="22" cy="12" r="1.5" fill="${ROLE.concrete}" data-behind=""/>
    <rect class="hl-bar" x="${C.x - 1.5}" y="${lineY(1) - 4.2}" width="${158 - C.x + 1.5}" height="${C.lh * 2}" rx=".8"/>
    ${code}
    <g class="hl-sum"><text x="84" y="68" font-size="${TYPE.lead}"><tspan class="se-warn">Deep</tspan> + <tspan class="se-symbolic">broad</tspan> search = <tspan class="se-bold se-danger">Hybrid</tspan> Search</text></g>`, 'hybrid-loop')
  const q = (s: string) => [...root.querySelectorAll<SVGElement>(s)]
  const T = (k: number, f: number) => (at(k) + f * durations[k]!) / 1000
  const tl = gsap.timeline()
  gsap.set(q('.hl-cp,.hl-sum'), { opacity: 0 })
  gsap.set(q('.hl-walk,.hl-ring'), { drawSVG: '0%' })
  const bar = (k: number, f: number) => {
    const [a, b] = BAR[k]!
    tl.to(q('.hl-bar'), { attr: { y: lineY(a) - 4.2, height: (b - a + 1) * C.lh }, duration: .45, ease: 'power2.inOut' }, T(k, f))
  }
  const walk = (cls: string, k: number, f: number, d: number) => {
    const path = q(cls)[0]!
    tl.to(q(cls), { drawSVG: '100%', duration: d, ease: 'none' }, T(k, f))
    tl.to(q('.hl-token'), { motionPath: { path, align: path, alignOrigin: [.5, .5] }, duration: d, ease: 'none' }, T(k, f))
  }
  // random: random inputs wander deep into the space until coverage saturates.
  gsap.set(q('.hl-token'), { opacity: 0 })
  tl.to(q('.hl-token'), { opacity: 1, duration: .2 }, T(0, .12))
  walk('.hl-walk-1', 0, .16, 1.4)
  // checkpoint: save the state where random testing saturated.
  bar(1, .06)
  tl.to(q('.hl-token'), { opacity: 0, duration: .2 }, T(1, .3))
  tl.fromTo(q('.hl-cp-0'), { opacity: 0, scale: 2.4, svgOrigin: `${P1[0]} ${P1[1]}` }, { opacity: 1, scale: 1, duration: .5, immediateRender: false }, T(1, .3))
  // concolic: from the checkpoint, concolic testing covers the neighbourhood ring by ring.
  bar(2, .06)
  q('.hl-rings-0 .hl-ring').forEach((r, i) => tl.to(r, { drawSVG: '100%', duration: .5, ease: 'power1.inOut' }, T(2, .22 + i * .14)))
  // restore: back to the saved state; random testing goes on, and the outer loop repeats.
  bar(3, .06)
  tl.to(q('.hl-token'), { opacity: 1, duration: .2 }, T(3, .28))
  walk('.hl-walk-2', 3, .3, .9)
  tl.to(q('.hl-token'), { opacity: 0, duration: .2 }, T(3, .3) + .9)
  tl.to(q('.hl-cp-1'), { opacity: 1, duration: .3 }, T(3, .3) + .9)
  tl.to(q('.hl-sum'), { opacity: 1, duration: .45 }, T(3, .66))
  void color
  return tl
})
