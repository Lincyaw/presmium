import { gsapScene } from '@lincyaw/addon-motion/scene'
import { frame, text, arrow, card, verbs, ROLE, TYPE } from './kit.ts'

// Page 4: the five parts of a functional requirement as one contract. Input enters through the validity check,
// runs through the exact sequence of operations (tuned by parameters), reaches the output; outputs relate to inputs;
// an abnormal situation branches off to its own response.
const Y = 38
export default gsapScene(({ root, gsap, at, durations, color }) => {
  root.innerHTML = frame('rm-contract', `
    <g class="rc-input">${card(2, 26, 22, 24, '', 'user')}${text(13, 33, 'Inputs', 'bold', TYPE.body, 'middle')}${[0, 1, 2].map(i => `<circle class="rc-token" cx="${7 + i * 6}" cy="42" r="2"/>`).join('')}</g>
    <g class="rc-gate"><path class="rc-diamond" d="M41 23L55 ${Y}L41 53L27 ${Y}Z"/>${text(41, Y - 0.8, 'validity', 'bold', TYPE.small, 'middle')}${text(41, Y + 3.6, 'checks', 'bold', TYPE.small, 'middle')}</g>
    ${arrow(24.5, Y, 26.5, Y, 'rc-to-gate')}
    <g class="rc-process">${card(62, 25, 54, 26)}${text(89, 32, 'exact sequence of operations', 'bold', TYPE.small, 'middle')}
      <path class="rc-chain" d="M71 ${Y + 5}H107"/>${[71, 89, 107].map((x, i) => `<g class="rc-op rc-op-${i}"><circle class="rc-step" cx="${x}" cy="${Y + 5}" r="3.4"/>${text(x, Y + 6.2, String(i + 1), 'bold', TYPE.body, 'middle')}</g>`).join('')}</g>
    <g class="rc-params">${card(74, 6, 30, 10, '', 'third')}${text(89, 12.4, 'parameters', '', TYPE.body, 'middle')}${arrow(89, 16.5, 89, 24, '')}</g>
    ${arrow(55.5, Y, 61.5, Y, 'rc-to-process')}
    ${arrow(116.5, Y, 129.5, Y, 'rc-to-output')}
    <g class="rc-output">${card(131, 26, 27, 24, '', 'pass')}${text(144.5, 33, 'Outputs', 'bold', TYPE.body, 'middle')}<circle class="rc-result" cx="144.5" cy="42" r="3"/></g>
    <g class="rc-relation"><path class="rm-edge rc-arc" d="M13 25C13 -4 144.5 -4 144.5 25"/>${text(128, 22, 'related to inputs', 'pass', TYPE.body, 'end')}</g>
    <g class="rc-abnormal"><path class="rm-edge rc-fail-edge" d="M41 53.5V64H86"/><path class="rm-head rc-fail-head" d="M0 0l-2.1 -1.1v2.2Z" transform="translate(88 64)"/>${text(43, 61, 'abnormal situation', 'fail', TYPE.small)}</g>
    <g class="rc-response">${card(89, 57, 46, 14, '', 'fail')}${text(112, 65.4, 'response', 'bold', TYPE.body, 'middle')}</g>
  `, `
    .rm-contract .rc-diamond{fill:${ROLE.surface};stroke:${ROLE.ink};stroke-width:.45}
    .rm-contract .rc-token{fill:${ROLE.user}}
    .rm-contract .rc-result{fill:${ROLE.pass}}
    .rm-contract .rc-chain{stroke:${ROLE.line};stroke-width:.45}
    .rm-contract .rc-step{fill:${ROLE.surface};stroke:${ROLE.accent};stroke-width:.45}
    .rm-contract .rc-arc{stroke:${ROLE.pass};stroke-dasharray:1.2 .9}
    .rm-contract .rc-fail-edge{stroke:${ROLE.fail}} .rm-contract .rc-fail-head{fill:${ROLE.fail}}
  `)
  const { q, tl, T, show, draw, hidden, undrawn } = verbs(root, gsap, at, durations)
  hidden('.rc-input,.rc-gate,.rc-to-gate,.rc-process,.rc-op,.rc-params,.rc-to-process,.rc-to-output,.rc-output,.rc-relation,.rc-abnormal,.rc-response')
  undrawn('.rc-to-gate,.rc-params,.rc-to-process,.rc-to-output,.rc-relation,.rc-abnormal')
  gsap.set(q('.rc-token'), { x: 0 })
  // 0 input: inputs, then the validity check they must pass.
  show('.rc-input', 0, 0.04, { x: -3 })
  draw('.rc-to-gate', 0, 0.26, 0.05)
  show('.rc-gate', 0, 0.32)
  // 1 operations: the exact sequence of operations, numbered; parameters tune it.
  draw('.rc-to-process', 1, 0.04, 0.05)
  show('.rc-process', 1, 0.1)
  q('.rc-op').forEach((_, i) => show(`.rc-op-${i}`, 1, 0.24 + i * 0.1, { y: 2 }))
  show('.rc-params', 1, 0.62, { y: -2 })
  draw('.rc-params', 1, 0.62, 0.06)
  // 2 normal: the path continues to the outputs; the outputs are related to the inputs.
  draw('.rc-to-output', 2, 0.04, 0.06)
  show('.rc-output', 2, 0.14, { x: 3 })
  draw('.rc-relation', 2, 0.42, 0.14)
  // 3 abnormal: a failed check branches down to its own response.
  tl.to(q('.rc-diamond'), { stroke: color('danger'), duration: 0.4 }, T(3, 0.04))
  draw('.rc-abnormal', 3, 0.16, 0.12)
  show('.rc-response', 3, 0.4, { x: -3 })
  return tl
})
