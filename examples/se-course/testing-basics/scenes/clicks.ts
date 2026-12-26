import type { gsapScene } from '@lincyaw/addon-motion/scene'

type Context = Parameters<Parameters<typeof gsapScene>[0]>[0]

/** Elements in the same operation share a clock. A label occupying the same
 * space as its predecessor switches at the midpoint instead of crossfading. */
export function clicks({ root, gsap, at, durations }: Context) {
  const tl = gsap.timeline()
  const q = (selector: string) => [...root.querySelectorAll<SVGElement>(selector)]
  const move = (k: number, selector: string, vars: Parameters<typeof gsap.set>[1]) =>
    tl.to(q(selector), { ...vars, duration: durations[k]! / 1000, ease: 'power2.inOut' }, at(k) / 1000)
  const show = (k: number, selector: string) => {
    gsap.set(q(selector), { opacity: 0 })
    move(k, selector, { opacity: 1 })
  }
  const hide = (k: number, selector: string) => move(k, selector, { opacity: 0 })
  const swap = (k: number, before: string, after: string) => {
    const mid = (at(k) + durations[k]! / 2) / 1000
    gsap.set(q(after), { opacity: 0 })
    tl.set(q(before), { opacity: 0 }, mid)
    tl.set(q(after), { opacity: 1 }, mid)
  }
  return { tl, q, move, show, hide, swap }
}
