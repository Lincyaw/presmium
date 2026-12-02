import { gsapScene } from '@lincyaw/addon-motion/scene'
import { box, edge, frame, text, TYPE } from './kit.ts'

const WORDS = { random: 'Random testing', checkpoint: 'Checkpoint', concolic: 'Concolic testing', restore: 'Restore', repeat: 'Stop when target coverage is reached', space: 'Program paths' }
export default gsapScene(({ root, gsap, at, durations, color }) => {
  const stops = [WORDS.random, WORDS.checkpoint, WORDS.concolic, WORDS.restore]
  root.innerHTML = frame(`
    <circle cx="35" cy="36" r="30" fill="var(--pm-color-sunk)" stroke="var(--pm-color-line-strong)" stroke-width=".35"/>
    ${text(35, 73, WORDS.space, 'se-mid se-muted', TYPE.small)}
    ${edge('M24 9L26 17L22 24L31 30L27 37L39 45', 'hy-random')}
    <circle class="hy-traveller" cx="24" cy="9" r="1.6" fill="var(--pm-color-category-1)"/>
    <g class="hy-checkpoint"><circle cx="39" cy="45" r="2.6" fill="var(--pm-color-accent)"/><circle cx="39" cy="45" r="4.2" fill="none" stroke="var(--pm-color-accent)" stroke-width=".4"/></g>
    <g class="hy-region">${[5.5, 9, 12.5].map(r => `<circle class="hy-ring" cx="39" cy="45" r="${r}" fill="none" stroke="var(--pm-color-category-2)" stroke-width=".6"/>`).join('')}</g>
    ${edge('M39 45L49 39L46 49L39 45', 'hy-local-trace')}
    <circle class="hy-local-token" cx="39" cy="45" r="1.6" fill="var(--pm-color-category-2)"/>
    ${stops.map((s, i) => `<g class="hy-stage hy-stage-${i}">${box(79, 5 + i * 15.5, 65, 11)}${text(111.5, (i === 0 || i === 2 ? 10.5 : 12.3) + i * 15.5, s, 'se-mid se-bold')}${i === 0 ? text(111.5, 14.5, 'until no new coverage', 'se-mid se-muted', TYPE.small) : i === 2 ? text(111.5, 45.5, 'while coverage increases', 'se-mid se-muted', TYPE.small) : ''}</g>`).join('')}
    ${[0, 1, 2].map(i => edge(`M111.5 ${16 + i * 15.5}V${20 + i * 15.5}`, `hy-link hy-link-${i}`)).join('')}
    ${edge('M144 57H152V10H145', 'hy-repeat')}<path class="hy-repeat-head" d="M144 10l2-1.3v2.6z" fill="var(--pm-color-accent)"/>
    <g class="hy-repeat-label">${text(114, 73, WORDS.repeat, 'se-mid', TYPE.small)}</g>
  `, 'hybrid-loop')
  const q = (s: string) => [...root.querySelectorAll<SVGElement>(s)]
  const T = (k: number, f: number) => (at(k) + f * durations[k]!) / 1000
  const tl = gsap.timeline()
  gsap.set(q('.hy-stage,.hy-checkpoint,.hy-region,.hy-local-token,.hy-repeat-label,.hy-repeat-head,.hy-traveller'), { opacity: 0 })
  gsap.set(q('.hy-random,.hy-ring,.hy-local-trace,.hy-link,.hy-repeat'), { drawSVG: '0%' })
  gsap.set(q('.hy-random'), { stroke: color('category-1') })
  gsap.set(q('.hy-local-trace'), { stroke: color('category-2') })
  tl.to(q('.hy-stage-0,.hy-traveller'), { opacity: 1, duration: .3 }, T(0, .05))
  tl.to(q('.hy-random'), { drawSVG: '100%', duration: .85, ease: 'none' }, T(0, .18))
  tl.to(q('.hy-traveller'), { motionPath: { path: q('.hy-random')[0], align: q('.hy-random')[0], alignOrigin: [.5, .5] }, duration: .85, ease: 'none' }, T(0, .18))
  tl.to(q('.hy-link-0'), { drawSVG: '100%', duration: .4 }, T(1, .10))
  tl.to(q('.hy-stage-1'), { opacity: 1, duration: .3 }, T(1, .25))
  tl.to(q('.hy-checkpoint'), { opacity: 1, duration: .4 }, T(1, .38))
  tl.to(q('.hy-traveller'), { opacity: 0, duration: .15 }, T(1, .48))
  tl.to(q('.hy-link-1'), { drawSVG: '100%', duration: .4 }, T(2, .08))
  tl.to(q('.hy-stage-2,.hy-region,.hy-local-token'), { opacity: 1, duration: .25 }, T(2, .22))
  q('.hy-ring').forEach((ring, i) => tl.to(ring, { drawSVG: '100%', duration: .55, ease: 'power1.inOut' }, T(2, .26 + i * .10)))
  tl.to(q('.hy-local-trace'), { drawSVG: '100%', duration: .65, ease: 'none' }, T(2, .28))
  tl.to(q('.hy-local-token'), { motionPath: { path: q('.hy-local-trace')[0], align: q('.hy-local-trace')[0], alignOrigin: [.5, .5], end: .70 }, duration: .65, ease: 'none' }, T(2, .28))
  tl.to(q('.hy-link-2'), { drawSVG: '100%', duration: .4 }, T(3, .06))
  tl.to(q('.hy-stage-3'), { opacity: 1, duration: .3 }, T(3, .18))
  tl.to(q('.hy-local-token'), { motionPath: { path: q('.hy-local-trace')[0], align: q('.hy-local-trace')[0], alignOrigin: [.5, .5], start: .70, end: 1 }, duration: .65, ease: 'power2.inOut' }, T(3, .27))
  tl.to(q('.hy-repeat'), { drawSVG: '100%', stroke: color('accent'), duration: .7 }, T(3, .38))
  tl.to(q('.hy-repeat-head,.hy-repeat-label'), { opacity: 1, duration: .3 }, T(3, .62))
  return tl
})
