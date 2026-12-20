import { view, type Region } from '../figure.ts'
import { escape, rng } from '../frame.ts'
import { stage } from './stage.ts'

// A small synthetic graph for the catalogue. Both views use the same node coordinates.
function exampleGraph() {
  const next = rng(21)
  const clusters = [[32, 35], [105, 64], [152, 26]] as const
  const groups = clusters.map(([cx, cy], i) => {
    const points = Array.from({ length: 18 }, (_, k) => {
      const angle = k * 2.4, r = 5 + next() * 18
      const x = cx + Math.sin(angle) * r, y = cy + Math.cos(angle) * r
      return `<path d="M${cx} ${cy}L${x} ${y}" stroke="currentColor" stroke-width=".45"/>
        <circle cx="${x}" cy="${y}" r="1.65"/>`
    }).join('')
    return `<g fill="currentColor" style="color:var(--pm-color-category-${i+1})">${points}<circle cx="${cx}" cy="${cy}" r="4"/></g>`
  })
  return `<svg viewBox="0 0 180 100"><path d="M32 35L105 64L152 26" stroke="var(--c-ink)" stroke-width="1.3" fill="none"/>${groups.join('')}</svg>`
}

// overview → detail. Supply an imported, local image and its width/height ratio in the scene wrapper.
export function figure(src: string | null, aspect: number) {
  return stage<{ region: Region, label: string }>(({ region, label }, { draw, a, T, D, tl }) => {
    const { x, y, w, h } = region
    if (!(aspect > 0 && x + w <= 1 && y + h <= 1)) throw new RangeError('figure region exceeds image bounds')
    const width = Math.min(38, 18 * aspect)
    const img = src === null ? exampleGraph() : `<img alt="" draggable="false" src="${escape(src).replace(/"/g, '&quot;')}">`
    const zoom = view(region, 0.12)
    // Keep the camera within the image, including at its outside edges.
    const scale = Math.max(1, zoom.scale)
    const clamp = (n: number) => Math.max((1 - scale) * 100, Math.min(0, n))
    draw(`
      .panels { display: grid; grid-template-columns: 1fr 6cqw 1fr; align-items: center; justify-items: center; height: 80%; }
      .crop { position: relative; width: ${width}cqw; aspect-ratio: ${aspect}; overflow: hidden;
        border-radius: 0.75cqw; background: var(--c-sunk); }
      .crop > *:first-child { display: block; width: 100%; height: 100%; transform-origin: top left; }
      .area { position: absolute; left: ${100 * x}%; top: ${100 * y}%; width: ${100 * w}%; height: ${100 * h}%;
        box-shadow: 0 0 0 0.3cqw var(--atom-tone); }
      .connector { width: 100%; height: 0.25cqw; background: var(--atom-tone); }
      .caption { position: absolute; left: 53%; right: 0; text-align: center; top: 84%; font-size: 1.8cqw; font-weight: 700; color: var(--atom-tone); }
    `, `<div class="panels">
      <div class="crop overview">${img}<div class="area"></div></div><div class="connector"></div>
      <div class="crop detail">${img}</div></div><b class="caption">${escape(label)}</b>`)
    a.enter('.overview', T(0, 0.02), { from: 'fade' })
    a.enter('.area', T(0, 0.32), { from: 'scale' })
    a.reveal('.connector', T(1, 0.02))
    a.enter('.detail', T(1, 0.14), { from: 'fade' })
    tl.to('.detail > *:first-child', { scale, xPercent: clamp(zoom.xPercent), yPercent: clamp(zoom.yPercent),
      ease: 'power3.inOut', duration: D(1) * 0.42 }, T(1, 0.18))
    a.enter('.caption', T(1, 0.57))
  })
}

export default figure(null, 1.8)
