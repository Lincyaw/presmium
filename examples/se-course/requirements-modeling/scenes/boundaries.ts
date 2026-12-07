import { gsapScene } from '@lincyaw/addon-motion/scene'
import { frame, text, card, code, verbs, TYPE, ROLE } from './kit.ts'

// Page 17: one class diagram (University, Student, Program) and two implementations that both fit it, so the
// data structure is left open; then what the diagram does not say at all: the order of messages in time.
const D = { x: 118, w: 34 }
const A = ['class University {', '  Set<Student> students;', '}', 'class Student {', '  Program major;', '}']
const B = ['class University {', '  Map<Student, Program> enrollment;', '}', 'class Student {', '}']
const gap = 4.4, hA = A.length * gap + 3.2

export default gsapScene(({ root, gsap, at, durations }) => {
  const box = (y: number, name: string) => `${card(D.x, y, D.w, 9, '', 'user')}${text(D.x + D.w / 2, y + 6.2, name, 'bold', TYPE.body, 'middle')}`
  root.innerHTML = frame('rm-boundaries', `
    <g class="bd-diagram">${text(D.x + D.w / 2, 5.4, 'class diagram', 'muted bold', TYPE.small, 'middle')}
      <path class="bd-assoc" d="M${D.x + D.w / 2} 17.5V31M${D.x + D.w / 2} 40V53.5"/>${box(8.5, 'University')}${box(31, 'Student')}${box(53.5, 'Program')}
      ${text(D.x + D.w / 2 + 1.8, 29.4, '*', 'bd-star bold', TYPE.lead)}${text(D.x + D.w / 2 + 1.8, 45, '*', 'bd-star bold', TYPE.lead)}</g>
    <g class="bd-a">${code(2, 4, 70, A, '', TYPE.small, gap)}${text(70, 8.6, 'A', 'accent bold', TYPE.lead, 'end')}</g>
    <g class="bd-b">${code(2, 4 + hA + 5, 70, B, '', TYPE.small, gap)}${text(70, 8.6 + hA + 5, 'B', 'accent bold', TYPE.lead, 'end')}</g>
    <g class="bd-fit bd-fit-a"><path class="rm-edge bd-link" d="M72.5 ${4 + hA / 2}C96 ${4 + hA / 2} 96 35.5 ${D.x - 1.4} 35.5"/><path class="rm-head bd-head" d="M0 0l-2.1 -1.1v2.2Z" transform="translate(${D.x - 0.2} 35.5)"/></g>
    <g class="bd-fit bd-fit-b"><path class="rm-edge bd-link" d="M72.5 ${4 + hA + 5 + 12}C96 ${4 + hA + 5 + 12} 96 35.5 ${D.x - 1.4} 35.5"/></g>
    <g class="bd-open">${text(96, 62, 'data structure', 'accent bold', TYPE.body, 'middle')}${text(96, 67, 'unspecified', 'accent bold', TYPE.body, 'middle')}</g>
    <g class="bd-structure">${text(D.x + D.w / 2, 72.4, 'structure only', 'pass bold', TYPE.body, 'middle')}</g>
    <g class="bd-behavior">${card(4, 6, 92, 62, '', 'accent')}${text(9, 13.4, 'dynamic behavior', 'accent bold', TYPE.lead)}
      ${['University', 'Student', 'Program'].map((s, i) => `<g>${text(22 + i * 30, 22, s, 'muted', TYPE.small, 'middle')}<path class="bd-life" d="M${22 + i * 30} 24V62"/></g>`).join('')}
      ${[0, 1, 2].map(i => `<g class="bd-q bd-q-${i}"><path class="bd-ghost" d="M${i === 1 ? 82 : 22} ${31 + i * 10}H${i === 1 ? 22 : 52 + 30 * (i % 2)}"/>${text(37, 29.4 + i * 10, '?', 'accent bold', TYPE.lead, 'middle')}</g>`).join('')}
      <path class="bd-time" d="M92 24V60"/><path class="bd-time-head" d="M92 62l-1.1 -2.1h2.2Z"/>${text(90, 66, 'time', 'muted', TYPE.small, 'end')}</g>
  `, `
    .rm-boundaries .bd-assoc{stroke:${ROLE.ink};stroke-width:.45}
    .rm-boundaries .bd-star{fill:${ROLE.ink}}
    .rm-boundaries .bd-link{stroke:${ROLE.accent};stroke-dasharray:1.2 .9}
    .rm-boundaries .bd-head{fill:${ROLE.accent}}
    .rm-boundaries .bd-life{stroke:${ROLE.line};stroke-width:.35;stroke-dasharray:1 1}
    .rm-boundaries .bd-ghost{stroke:${ROLE.accent};stroke-width:.4;stroke-dasharray:1.2 1}
    .rm-boundaries .bd-time{stroke:${ROLE.muted};stroke-width:.4} .rm-boundaries .bd-time-head{fill:${ROLE.muted}}
  `)
  const { q, tl, T, show, hide, draw, hidden, undrawn } = verbs(root, gsap, at, durations)
  hidden('.bd-diagram,.bd-a,.bd-b,.bd-fit,.bd-open,.bd-structure,.bd-behavior,.bd-q')
  undrawn('.bd-fit')
  // 0 classes: the diagram, box by box.
  show('.bd-diagram', 0, 0.04, { y: 2 })
  // 1 alternatives: implementation A fits the diagram; so does B; the data structure is left open.
  show('.bd-a', 1, 0.04, { x: -3 })
  draw('.bd-fit-a', 1, 0.22, 0.1)
  show('.bd-b', 1, 0.42, { x: -3 })
  draw('.bd-fit-b', 1, 0.58, 0.1)
  show('.bd-open', 1, 0.76, { y: 2 })
  // 2 behavior: the code leaves; the diagram is structure only; the order of messages in time is not in it.
  hide('.bd-a,.bd-b,.bd-fit,.bd-open', 2, 0.02)
  show('.bd-structure', 2, 0.14)
  show('.bd-behavior', 2, 0.3, { x: -3 })
  ;[0, 1, 2].forEach(i => show(`.bd-q-${i}`, 2, 0.48 + i * 0.12))
  return tl
})
