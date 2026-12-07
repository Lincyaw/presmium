import { gsapScene } from '@lincyaw/addon-motion/scene'
import { ROLE, TYPE, box, edge, esc, frame, text } from './kit.ts'

// SAGE on a media parser: the input file is a hex dump that the loop rewrites. Each iteration runs the x86 binary,
// collects constraints, solves a changed one and writes new bytes; the bytes that changed are marked.
const Z = '00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00'
const DOTS = '................'
const OFF = (n: number) => `000000${n}0h: `
const line = (n: number, hex: string, ascii: string) => `${OFF(n)}${hex.padEnd(47)} ; ${ascii}`
const ITER: string[][] = [
  [line(0, Z, DOTS)],
  [line(0, '52 49 46 46 00 00 00 00 00 00 00 00 00 00 00 00', 'RIFF............')],
  [line(0, '52 49 46 46 00 00 00 00 ** ** ** 20 00 00 00 00', 'RIFF....*** ....')],
  [line(0, '52 49 46 46 3D 00 00 00 ** ** ** 20 00 00 00 00', 'RIFF=...*** ....'),
    line(3, '00 00 00 00 73 74 72 68 00 00 00 00 76 69 64 73', '....strh....vids'),
    line(4, '00 00 00 00 73 74 72 66 B2 75 76 3A 28 00 00 00', '....strf²uv:(...'),
    line(5, '00 00 00 00 00 00 00 00 00 00 00 00 01 00 00 00', DOTS)],
]
const CW = TYPE.body * .6
const X = 5
const Y = (r: number) => 23 + r * 6.3
const byteX = (j: number) => X + (11 + 3 * j) * CW
const asciiX = (j: number) => X + (61 + j) * CW
// The bytes each iteration changes: [row, first byte, last byte].
const CHANGED: [number, number, number][][] = [[], [[0, 0, 3]], [[0, 8, 11]], [[0, 4, 4], [3, 4, 7], [3, 12, 15], [4, 4, 12], [5, 12, 12]]]
const STAGES = ['input file', 'x86 binary', 'constraints', 'solve']
export default gsapScene(({ root, gsap, at, durations, color }) => {
  // Each byte and character is placed on its own column, so the marks line up whatever the font's advance width.
  const t = (x: number, y: number, s: string, cls = '') => {
    const cells: string[] = []
    ;[...s].forEach((c, i) => { if (c !== ' ') cells.push(`<tspan x="${x + i * CW}">${esc(c)}</tspan>`) })
    return `<text y="${y}" class="se-code ${cls}" font-size="${TYPE.body}">${cells.join('')}</text>`
  }
  const base = [0, 1, 2, 3, 4, 5].map(r => t(X, Y(r), line(r, Z, DOTS), 'sg-base')).join('') + t(X, Y(6), `${OFF(6)}00 00 00 00${' '.repeat(36)} ; ....`, '')
  const marks = CHANGED.map((list, k) => `<g class="sg-mark sg-mark-${k}">${list.map(([r, a, b]) => `<rect x="${byteX(a) - .5}" y="${Y(r) - 3.7}" width="${(3 * (b - a) + 2) * CW + 1}" height="4.9" rx=".6"/><rect x="${asciiX(a) - .3}" y="${Y(r) - 3.7}" width="${(b - a + 1) * CW + .6}" height="4.9" rx=".6"/>`).join('')}</g>`).join('')
  const versions = ITER.map((rows, k) => `<g class="sg-v sg-v-${k}">${rows.map(s => t(X, Y(Number(s[6])), s)).join('')}</g>`).join('')
  const stage = (i: number) => `<g class="sg-stage sg-stage-${i}">${box(6 + i * 39, 3, 32, 9)}${text(22 + i * 39, 9.2, STAGES[i]!, 'se-mid', TYPE.small)}</g>`
  root.innerHTML = frame(`<style>
      .se-sage .sg-card{fill:${ROLE.surface};stroke:${ROLE.line};stroke-width:.3}
      .se-sage .sg-mark rect{fill:var(--pm-color-accent-soft)} .se-sage .sg-mark-3 rect{fill:var(--pm-color-danger-soft)}
      .se-sage .sg-hot{fill:none;stroke:${ROLE.error};stroke-width:.45}
    </style>
    ${[0, 1, 2, 3].map(stage).join('')}
    ${[0, 1, 2].map(i => `${edge(`M${38 + i * 39} 7.5H${44 + i * 39}`, 'sg-link')}`).join('')}
    ${edge('M147 12V15H22V12.4', 'sg-return')}<path class="sg-return-head" d="M22 12.2l-1.1 1.8h2.2z" fill="var(--pm-color-accent)"/>
    <circle class="sg-token" cx="22" cy="7.5" r="1.5" fill="var(--pm-color-accent)" data-behind=""/>
    <rect class="sg-card" x="3" y="17.5" width="154" height="47" rx="1.6"/>
    ${marks}${base}${versions}
    <g class="sg-hot"><rect x="${byteX(9) - .7}" y="${Y(4) - 3.9}" width="${8 * CW + 1.4}" height="5.3" rx=".6"/><rect x="${asciiX(9) - .5}" y="${Y(4) - 3.9}" width="${3 * CW + 1}" height="5.3" rx=".6"/></g>
    <g class="sg-crash">${text(6, 72.5, 'after a few more iterations:', 'se-muted', TYPE.small)}${box(92, 66.5, 64, 9, 'sg-crash-box')}${text(124, 72.8, 'media parser crash', 'se-mid se-danger se-bold', TYPE.body)}</g>`, 'sage')
  const q = (s: string) => [...root.querySelectorAll<SVGElement>(s)]
  const T = (k: number, f: number) => (at(k) + f * durations[k]!) / 1000
  const tl = gsap.timeline()
  gsap.set(q('.sg-mark,.sg-v,.sg-hot,.sg-crash,.sg-return-head,.sg-token'), { opacity: 0 })
  gsap.set(q('.sg-return'), { drawSVG: '0%' })
  gsap.set(q('.sg-crash-box'), { fill: color('danger-soft'), stroke: color('danger') })
  // seed: the loop and a file of zero bytes.
  q('.sg-stage').forEach((el, i) => tl.fromTo(el, { opacity: 0 }, { opacity: 1, duration: .35, immediateRender: false }, T(0, .06 + i * .1)))
  q('.sg-link').forEach((el, i) => tl.fromTo(el, { drawSVG: '0%' }, { drawSVG: '100%', duration: .3, immediateRender: false }, T(0, .12 + i * .1)))
  tl.to(q('.sg-return'), { drawSVG: '100%', duration: .5 }, T(0, .46))
  tl.to(q('.sg-return-head'), { opacity: 1, duration: .1 }, T(0, .6))
  tl.to(q('.sg-stage-0 rect'), { stroke: color('accent'), duration: .3 }, T(0, .62))
  // Each iteration: the token runs the loop once; then the file's changed bytes appear, marked.
  for (let k = 1; k <= 3; k++) {
    tl.set(q('.sg-token'), { opacity: 1, attr: { cx: 22, cy: 7.5 } }, T(k, .04))
    tl.to(q('.sg-token'), { attr: { cx: 139 }, duration: .8, ease: 'power1.inOut' }, T(k, .04))
    tl.to(q('.sg-token'), { attr: { cy: 15 }, duration: .15, ease: 'none' }, T(k, .04) + .8)
    tl.to(q('.sg-token'), { attr: { cx: 22 }, duration: .5, ease: 'power1.inOut' }, T(k, .04) + .95)
    tl.to(q('.sg-token'), { opacity: 0, duration: .15 }, T(k, .04) + 1.45)
    tl.to(q(`.sg-mark-${k - 1}`), { opacity: 0, duration: .3 }, T(k, .48))
    tl.to(q(`.sg-v-${k - 1}`), { opacity: 0, duration: .3 }, T(k, .5))
    if (k === 1) tl.to(q('.sg-base').slice(0, 1), { opacity: 0, duration: .3 }, T(k, .5))
    if (k === 3) tl.to(q('.sg-base').filter((_, r) => r >= 3 && r <= 5), { opacity: 0, duration: .3 }, T(k, .5))
    tl.to(q(`.sg-v-${k}`), { opacity: 1, duration: .35 }, T(k, .56))
    tl.to(q(`.sg-mark-${k}`), { opacity: 1, duration: .35 }, T(k, .56))
  }
  tl.to(q('.sg-hot'), { opacity: 1, duration: .35 }, T(3, .7))
  tl.to(q('.sg-crash'), { opacity: 1, duration: .4 }, T(3, .78))
  return tl
})
