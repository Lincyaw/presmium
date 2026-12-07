import { gsapScene } from '@lincyaw/addon-motion/scene'
import { frame, text, card, verbs, TYPE, ROLE } from './kit.ts'

// Page 21: two state machines side by side, each with a token that follows its events: a push switch (left),
// then an alarm (right). Then the formal elements under them: Q, I, and δ with its notation.
const R = 7, Y = 26
const node = (x: number, name: string, cls: string) => `<g class="${cls}"><circle class="sm-state" cx="${x}" cy="${Y}" r="${R}"/>${text(x, Y + 1.3, name, 'bold', TYPE.body, 'middle')}</g>`
const head = (x: number, y: number, rot: number) => `<path class="rm-head" d="M0 0l-2.1 -1.1v2.2Z" transform="translate(${x} ${y}) rotate(${rot})"/>`
const edge = (d: string, hx: number, hy: number, rot: number, label: string, lx: number, ly: number, cls: string) =>
  `<g class="sm-edge ${cls}"><path class="rm-edge" d="${d}"/>${head(hx, hy, rot)}${text(lx, ly, label, '', TYPE.small, 'middle')}</g>`

export default gsapScene(({ root, gsap, at, durations }) => {
  const top = Y - R, bottom = Y + R
  root.innerHTML = frame('rm-states', `
    <g class="sm-left">${text(4, 4.6, 'switch', 'muted bold', TYPE.small)}
      ${edge(`M16 ${top}V9H62V${top - 1.6}`, 62, top - 0.3, 90, 'Push switch', 39, 6.4, 'sm-l0')}
      ${edge(`M62 ${bottom}V42H16V${bottom + 1.6}`, 16, bottom + 0.3, -90, 'Push switch', 39, 47.6, 'sm-l1')}
      ${node(16, 'On', 'sm-node')}${node(62, 'Off', 'sm-node')}<circle class="sm-token sm-token-l" cx="16" cy="${Y - 4.2}" r="1.5"/></g>
    <g class="sm-right">${text(84, 4.6, 'alarm', 'muted bold', TYPE.small)}
      ${edge(`M96 ${top + 0.6}V5.5H144V${top - 1.6}`, 144, top - 0.3, 90, 'High-pressure alarm', 120, 4.3, 'sm-r0')}
      ${edge(`M100 ${top + 1.4}V14H140V${top - 0.8}`, 140, top + 0.5, 90, 'High-temperature alarm', 120, 11.2, 'sm-r1')}
      ${edge(`M144 ${bottom}V42H98V${bottom + 1.6}`, 98, bottom + 0.3, -90, 'Restart', 121, 47.6, 'sm-r2')}
      ${node(98, 'On', 'sm-node')}${node(144, 'Off', 'sm-node')}<circle class="sm-token sm-token-r" cx="98" cy="${Y - 4.2}" r="1.5"/></g>
    <g class="sm-formal">
      <g class="sm-f0">${card(2, 52, 74, 9, '', 'user')}${text(5, 57.9, 'Q', 'bold rm-mono', TYPE.body)}${text(12, 57.9, 'a finite set of states', '', TYPE.small)}</g>
      <g class="sm-f1">${card(2, 63, 74, 9, '', 'user')}${text(5, 68.9, 'I', 'bold rm-mono', TYPE.body)}${text(12, 68.9, 'a finite set of inputs', '', TYPE.small)}</g>
      <g class="sm-f2">${card(84, 52, 74, 20, '', 'accent')}${text(87, 58.4, 'δ: Q × I → Q', 'bold', TYPE.lead)}${text(155, 58.4, 'may be partial', 'muted', TYPE.small, 'end')}
        <circle class="sm-mini" cx="93" cy="65.6" r="3.2"/>${text(93, 66.7, 'qj', '', TYPE.small, 'middle')}<path class="sm-mini-edge" d="M96.6 65.6H111"/>${head(113, 65.6, 0)}${text(104.5, 64.2, 'i', 'bold', TYPE.small, 'middle')}<circle class="sm-mini" cx="117" cy="65.6" r="3.2"/>${text(117, 66.7, 'qk', '', TYPE.small, 'middle')}${text(123, 66.7, 'iff δ(qj, i) = qk', '', TYPE.small)}</g></g>
  `, `
    .rm-states .sm-state{fill:${ROLE.surface};stroke:${ROLE.ink};stroke-width:.5}
    .rm-states .sm-token{fill:${ROLE.accent}}
    .rm-states .sm-edge .rm-edge{stroke:${ROLE.ink}} .rm-states .rm-head{fill:${ROLE.ink}}
    .rm-states .sm-mini{fill:${ROLE.surface};stroke:${ROLE.ink};stroke-width:.4}
    .rm-states .sm-mini-edge{stroke:${ROLE.ink};stroke-width:.4}
  `)
  const { q, tl, T, show, draw, hidden, undrawn } = verbs(root, gsap, at, durations)
  hidden('.sm-left,.sm-right,.sm-edge,.sm-token,.sm-formal,.sm-f0,.sm-f1,.sm-f2')
  undrawn('.sm-edge')
  // The token rides an edge: up to it, along it, down into the target.
  const ride = (cls: string, k: number, f: number, pts: [number, number][]) => pts.forEach(([cx, cy], i) =>
    tl.to(q(cls), { attr: { cx, cy }, duration: 0.42, ease: 'power1.inOut' }, T(k, f) + i * 0.42))
  // 0 switch: two states; the push switch takes the token to Off, and back to On.
  show('.sm-left', 0, 0.02)
  draw('.sm-l0', 0, 0.12, 0.08)
  show('.sm-token-l', 0, 0.24)
  ride('.sm-token-l', 0, 0.28, [[16, 9], [62, 9], [62, Y - 4.2]])
  draw('.sm-l1', 0, 0.5, 0.08)
  ride('.sm-token-l', 0, 0.62, [[62, 42], [16, 42], [16, Y - 4.2]])
  // 1 alarm: a second machine; either alarm turns it Off, Restart returns it On.
  show('.sm-right', 1, 0.02)
  draw('.sm-r0', 1, 0.1, 0.07)
  draw('.sm-r1', 1, 0.2, 0.07)
  show('.sm-token-r', 1, 0.3)
  ride('.sm-token-r', 1, 0.32, [[100, 14], [140, 14], [140, 20.5], [144, Y - 4.2]])
  draw('.sm-r2', 1, 0.56, 0.07)
  ride('.sm-token-r', 1, 0.66, [[144, 42], [98, 42], [98, Y - 4.2]])
  // 2 formal: the finite sets, then the transition function and how an arrow reads.
  tl.set(q('.sm-formal'), { opacity: 1 }, T(2, 0.04))
  show('.sm-f0', 2, 0.04, { y: 2 })
  show('.sm-f1', 2, 0.18, { y: 2 })
  show('.sm-f2', 2, 0.36, { y: 2 })
  return tl
})
