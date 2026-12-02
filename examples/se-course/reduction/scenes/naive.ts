import { gsapScene } from '@lincyaw/addon-motion/scene'
import { frame, text, rect, arrow, ROLE, TYPE } from './kit.ts'

const WORDS = { illustrative: 'Illustrative input: failure requires b and d', current: 'Current candidate', discarded: 'Removed', test: 'test(c)', keep: 'F → keep the deletion', restore: 'P → restore b', minimal: '1-minimal', source: 'Reduction · pp. 37–38' }
const X = (i: number) => 10 + i * 20
export default gsapScene(({ root, gsap, at, durations }) => {
  root.innerHTML = frame(`${text(5, 7, WORDS.illustrative, TYPE.small, ROLE.muted)}${text(10, 17, WORDS.current, TYPE.small)}<g class="nv-removed-label">${text(10, 50, WORDS.discarded, TYPE.small, ROLE.muted)}</g>
    ${['a', 'b', 'c', 'd', 'e'].map((s, i) => `<g class="nv-cell nv-${s}">${rect(X(i), 23, 15, 13, ROLE.soft, ROLE.accent)}${text(X(i) + 7.5, 31.5, s, TYPE.lead, ROLE.ink, 'text-anchor="middle"')}</g>`).join('')}
    ${arrow(110, 29, 124, 29)}${rect(127, 20, 28, 19)}${text(141, 27, WORDS.test, TYPE.body, ROLE.ink, 'text-anchor="middle"')}
    ${['full', 'a', 'b', 'trim', 'end'].map(s => `<g class="nv-verdict nv-${s}-verdict">${text(141, 35, s === 'b' ? 'P' : 'F', TYPE.lead, s === 'b' ? ROLE.pass : ROLE.failure, 'text-anchor="middle"')}</g>`).join('')}
    <g class="nv-keep">${text(111, 51, WORDS.keep, TYPE.small, ROLE.failure)}</g><g class="nv-restore">${text(111, 51, WORDS.restore, TYPE.small, ROLE.pass)}</g>
    <g class="nv-final">${text(111, 49, WORDS.minimal, TYPE.lead, ROLE.accent)}${text(111, 58, '{d} → P', TYPE.body, ROLE.pass)}${text(111, 65, '{b} → P', TYPE.body, ROLE.pass)}</g>
    ${text(5, 74, WORDS.source, TYPE.small, ROLE.muted)}`)
  const q = (s: string) => [...root.querySelectorAll<SVGElement>(s)]
  const T = (k: number, f: number) => (at(k) + f * durations[k]!) / 1000
  const tl = gsap.timeline()
  gsap.set(q('.nv-verdict, .nv-keep, .nv-restore, .nv-final, .nv-removed-label'), { opacity: 0 })
  tl.to(q('.nv-full-verdict'), { opacity: 1, duration: 0.3 }, T(0, 0.2))
  tl.to(q('.nv-full-verdict'), { opacity: 0, duration: 0.2 }, T(1, 0))
  tl.to(q('.nv-a'), { y: 31, opacity: 0.45, duration: 0.65, ease: 'power2.inOut' }, T(1, 0.13))
  tl.to(q('.nv-removed-label'), { opacity: 1, duration: 0.25 }, T(1, 0.4))
  tl.to(q('.nv-a-verdict'), { opacity: 1, duration: 0.25 }, T(1, 0.42))
  tl.to(q('.nv-keep'), { opacity: 1, duration: 0.25 }, T(1, 0.53))
  tl.to(q('.nv-a-verdict, .nv-keep'), { opacity: 0, duration: 0.2 }, T(2, 0))
  tl.to(q('.nv-b'), { y: 18, opacity: 0.4, duration: 0.6, ease: 'power2.inOut' }, T(2, 0.07))
  tl.to(q('.nv-b-verdict'), { opacity: 1, duration: 0.2 }, T(2, 0.29))
  tl.to(q('.nv-b'), { y: 0, opacity: 1, duration: 0.65, ease: 'power2.inOut' }, T(2, 0.4))
  tl.to(q('.nv-b-verdict'), { opacity: 0, duration: 0.15 }, T(2, 0.61))
  tl.to(q('.nv-restore'), { opacity: 1, duration: 0.25 }, T(2, 0.64))
  tl.to(q('.nv-b-verdict, .nv-restore'), { opacity: 0, duration: 0.2 }, T(3, 0))
  tl.to(q('.nv-c'), { y: 31, opacity: 0.45, duration: 0.55, ease: 'power2.inOut' }, T(3, 0.07))
  tl.to(q('.nv-trim-verdict'), { opacity: 1, duration: 0.2 }, T(3, 0.28))
  tl.to(q('.nv-trim-verdict'), { opacity: 0, duration: 0.15 }, T(3, 0.4))
  tl.to(q('.nv-e'), { y: 31, opacity: 0.45, duration: 0.55, ease: 'power2.inOut' }, T(3, 0.43))
  tl.to(q('.nv-trim-verdict'), { opacity: 1, duration: 0.2 }, T(3, 0.65))
  tl.to(q('.nv-trim-verdict'), { opacity: 0, duration: 0.15 }, T(4, 0))
  tl.to(q('.nv-b'), { y: 18, opacity: 0.4, duration: 0.45 }, T(4, 0.03))
  tl.to(q('.nv-b-verdict'), { opacity: 1, duration: 0.15 }, T(4, 0.18))
  tl.to(q('.nv-b-verdict'), { opacity: 0, duration: 0.12 }, T(4, 0.24))
  tl.to(q('.nv-b'), { y: 0, opacity: 1, duration: 0.45 }, T(4, 0.27))
  tl.to(q('.nv-d'), { y: 18, opacity: 0.4, duration: 0.45 }, T(4, 0.42))
  tl.to(q('.nv-b-verdict'), { opacity: 1, duration: 0.15 }, T(4, 0.57))
  tl.to(q('.nv-d'), { y: 0, opacity: 1, duration: 0.45 }, T(4, 0.62))
  tl.to(q('.nv-b-verdict'), { opacity: 0, duration: 0.12 }, T(4, 0.7))
  tl.to(q('.nv-final, .nv-end-verdict'), { opacity: 1, duration: 0.2 }, T(4, 0.72))
  return tl
})
