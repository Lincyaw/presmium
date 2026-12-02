import { gsapScene } from '@lincyaw/addon-motion/scene'
import { edge, frame, text, TYPE } from './kit.ts'

const WORDS = { space: 'Qualitative search patterns', concolic: 'Concolic testing', random: 'Random testing', broad: 'Broad, shallow', deep: 'Narrow, deep' }
export default gsapScene(({ root, gsap, at, durations, color }) => {
  root.innerHTML = frame(`
    <circle cx="40" cy="33" r="26" fill="var(--pm-color-sunk)" stroke="var(--pm-color-line-strong)" stroke-width=".35"/>
    <circle cx="120" cy="33" r="26" fill="var(--pm-color-sunk)" stroke="var(--pm-color-line-strong)" stroke-width=".35"/>
    ${text(80, 5, WORDS.space, 'se-mid se-muted', TYPE.small)}${edge('M76 11V55')}<path d="M76 57l-1.2-2h2.4z" fill="var(--pm-color-muted)"/>${text(85, 32, 'Later', 'se-mid se-muted', TYPE.small)}${text(85, 37, 'steps', 'se-mid se-muted', TYPE.small)}
    <g class="bd-rings">${[3, 6, 9, 12].map(r => `<circle class="bd-ring" cx="40" cy="21" r="${r}" fill="none" stroke="var(--pm-color-category-2)" stroke-width=".6"/>`).join('')}</g>
    <circle class="bd-seed" cx="40" cy="21" r="1.5" fill="var(--pm-color-category-2)"/>
    ${edge('M121 8L120 14L124 19L118 24L122 31L113 36L116 43L111 49L115 56', 'bd-trace')}
    <circle class="bd-token" cx="121" cy="8" r="1.5" fill="var(--pm-color-category-1)"/>
    <g class="bd-concolic">${text(40, 66, WORDS.concolic, 'se-mid se-symbolic se-bold')}</g>
    <g class="bd-random">${text(120, 66, WORDS.random, 'se-mid se-concrete se-bold')}</g>
    <g class="bd-comparison">${text(40, 73, WORDS.broad, 'se-mid', TYPE.small)}${text(120, 73, WORDS.deep, 'se-mid', TYPE.small)}</g>
  `, 'breadth-depth')
  const q = (s: string) => [...root.querySelectorAll<SVGElement>(s)]
  const T = (k: number, f: number) => (at(k) + f * durations[k]!) / 1000
  const tl = gsap.timeline()
  gsap.set(q('.bd-rings,.bd-seed,.bd-token,.bd-concolic,.bd-random,.bd-comparison'), { opacity: 0 })
  gsap.set(q('.bd-ring,.bd-trace'), { drawSVG: '0%' })
  tl.to(q('.bd-rings,.bd-seed'), { opacity: 1, duration: .2 }, T(1, .10))
  q('.bd-ring').forEach((r, i) => tl.to(r, { drawSVG: '100%', duration: .5, ease: 'power1.inOut' }, T(1, .18 + i * .10)))
  tl.to(q('.bd-concolic'), { opacity: 1, duration: .3 }, T(1, .65))
  tl.to(q('.bd-token'), { opacity: 1, duration: .1 }, T(2, .09))
  tl.to(q('.bd-trace'), { drawSVG: '100%', stroke: color('category-1'), duration: .9, ease: 'none' }, T(2, .16))
  tl.to(q('.bd-token'), { motionPath: { path: q('.bd-trace')[0], align: q('.bd-trace')[0], alignOrigin: [.5, .5] }, duration: .9, ease: 'none' }, T(2, .16))
  tl.to(q('.bd-random'), { opacity: 1, duration: .3 }, T(2, .54))
  tl.to(q('.bd-comparison'), { opacity: 1, duration: .4 }, T(3, .24))
  return tl
})
