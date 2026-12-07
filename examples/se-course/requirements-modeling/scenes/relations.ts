import { gsapScene } from '@lincyaw/addon-motion/scene'
import { frame, text, card, verbs, TYPE, ROLE } from './kit.ts'

// Page 16: three relationship marks, one panel each, all kept for comparison. Composition (Person and its
// Head, Hand, Leg: filled diamonds at the whole), aggregation (Car and EngineInspection share an Engine: hollow
// diamonds at the wholes), generalization (Rectangle is a Polygon: hollow triangle at the superclass).
const C = (x: number, y: number, w: number, name: string, small = false) =>
  `${card(x, y, w, 8, 'rl-class', 'user')}${text(x + w / 2, y + 5.6, name, 'bold', small ? TYPE.small : TYPE.body, 'middle')}`
const diamond = (x: number, y: number, filled: boolean) => `<path class="${filled ? 'rl-filled' : 'rl-hollow'} rl-mark" d="M${x} ${y}l1.5 2.4l-1.5 2.4l-1.5 -2.4Z"/>`
const PANELS = [
  { title: 'Composition', notes: ['exclusive part-of ("has a")', 'no sharing'] },
  { title: 'Aggregation', notes: ['the part can exist', 'independently of the whole'] },
  { title: 'Generalization', notes: ['kind-of ("is-a")', 'by inheritance'] },
]
const PX = [2, 55, 108], PW = 50

export default gsapScene(({ root, gsap, at, durations }) => {
  const panel = (k: number, body: string) => `<g class="rl-panel rl-panel-${k}">${card(PX[k]!, 2, PW, 66, 'rl-bg')}${text(PX[k]! + 3, 8.6, PANELS[k]!.title, 'accent bold', TYPE.body)}
    <g class="rl-body">${body}</g>
    <g class="rl-notes">${PANELS[k]!.notes.map((s, i) => text(PX[k]! + PW / 2, 56 + i * 5, s, '', TYPE.small, 'middle')).join('')}</g></g>`
  const comp = `
    <g class="rl-whole">${C(14, 15, 26, 'Person')}</g>
    <g class="rl-parts">${C(3, 40, 15, 'Head', true)}${C(19.5, 40, 15, 'Hand', true)}${C(36, 40, 15, 'Leg', true)}</g>
    <g class="rl-links"><path class="rm-edge rl-line" d="M19 27.8V33.5H10.5V40M27 27.8V40M35 27.8V33.5H43.5V40"/></g>
    <g class="rl-marks">${diamond(19, 23, true)}${diamond(27, 23, true)}${diamond(35, 23, true)}</g>`
  const agg = `
    <g class="rl-whole">${C(56, 15, 28, 'EngineInspection', true)}${C(87, 15, 17, 'Car')}</g>
    <g class="rl-parts">${C(68, 40, 17, 'Engine', true)}${C(88, 40, 16, 'Wheel', true)}</g>
    <g class="rl-links"><path class="rm-edge rl-line" d="M62 27.8V44H68M92 27.8V40M100 27.8V40"/></g>
    <g class="rl-marks">${diamond(62, 23, false)}${diamond(92, 23, false)}${diamond(100, 23, false)}</g>`
  const gen = `
    <g class="rl-whole">${C(112, 15, 24, 'Polygon')}${text(138, 20.6, 'superclass', 'muted', TYPE.small)}</g>
    <g class="rl-parts">${C(112, 40, 24, 'Rectangle')}</g>
    <g class="rl-links"><path class="rm-edge rl-line" d="M124 40V27"/></g>
    <g class="rl-marks"><path class="rl-hollow rl-mark" d="M124 23.2l2.4 3.8h-4.8Z"/></g>
    <g class="rl-sub">${text(138, 45.6, 'subclass', 'muted', TYPE.small)}</g>`
  root.innerHTML = frame('rm-relations', `${panel(0, comp)}${panel(1, agg)}${panel(2, gen)}
    <g class="rl-decor">${text(80, 73.4, 'composition and aggregation are decorated like other associations: multiplicity, labels, roles', 'muted', TYPE.small, 'middle')}</g>`, `
    .rm-relations .rl-line{stroke:${ROLE.ink};stroke-width:.45}
    .rm-relations .rl-filled{fill:${ROLE.ink};stroke:${ROLE.ink};stroke-width:.4;stroke-linejoin:round}
    .rm-relations .rl-hollow{fill:${ROLE.surface};stroke:${ROLE.ink};stroke-width:.45;stroke-linejoin:round}
  `)
  const { q, tl, T, show, hidden } = verbs(root, gsap, at, durations)
  hidden('.rl-panel,.rl-whole,.rl-parts,.rl-links,.rl-marks,.rl-notes,.rl-sub,.rl-decor')
  gsap.set(q('.rl-line'), { drawSVG: '0%' })
  // Each state: its panel, the whole, the parts, the lines, then the mark at the whole, then what it means.
  PANELS.forEach((_, k) => {
    const p = `.rl-panel-${k}`
    show(p, k, 0.02)
    show(`${p} .rl-whole`, k, 0.08, { y: -2 })
    show(`${p} .rl-parts`, k, 0.2, { y: 2 })
    tl.set(q(`${p} .rl-links`), { opacity: 1 }, T(k, 0.34))
    tl.to(q(`${p} .rl-line`), { drawSVG: '100%', duration: 0.6, ease: 'power2.inOut' }, T(k, 0.34))
    tl.set(q(`${p} .rl-marks`), { opacity: 1 }, T(k, 0.48))
    tl.fromTo(q(`${p} .rl-mark`), { opacity: 0, scale: 0.3, transformOrigin: '50% 50%' }, { opacity: 1, scale: 1, duration: 0.45, ease: 'back.out(2.4)', immediateRender: false }, T(k, 0.48))
    if (k === 2) show(`${p} .rl-sub`, k, 0.56)
    show(`${p} .rl-notes`, k, 0.66, { y: 2 })
  })
  show('.rl-decor', 1, 0.86)
  return tl
})
