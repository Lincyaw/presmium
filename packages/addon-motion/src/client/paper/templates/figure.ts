import { imageSource, view, type Region } from '../figure.ts'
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

interface Graph {
  nodes: { x: number, y: number, label?: string }[]
  edges?: { from: number, to: number }[]
}

/** Nodes and camera regions use the same normalized coordinates. Both panels draw the very same SVG. */
function network({ nodes, edges = [] }: Graph, region: Region) {
  const points = nodes.map(({ x, y, label }) => {
    const focus = x >= region.x && x <= region.x + region.w && y >= region.y && y <= region.y + region.h
    return { x: 180 * x, y: 100 * y, label, focus }
  })
  const links = edges.map(({ from, to }) => {
    const a = points[from], b = points[to]
    if (!a || !b || from === to) throw new RangeError('Network edges need two distinct node indices')
    return `<path d="M${a.x} ${a.y}L${b.x} ${b.y}" stroke="var(--c-line-strong)" stroke-width="1.2"/>`
  })
  const dots = points.map(({ x, y, label, focus }) => {
    const color = focus ? 'var(--atom-tone)' : 'var(--c-muted)'
    const dot = `<circle cx="${x}" cy="${y}" r="3.8" stroke="var(--c-surface)" stroke-width="1" fill="${color}"/>`
    if (!label) return dot
    const margin = 2 + 4 * Array.from(label).length
    const tx = Math.min(180 - margin, Math.max(margin, x)), ty = y < 16 ? y + 13 : y - 7
    return dot + `<text x="${tx}" y="${ty}" text-anchor="middle" font-size="7.5" font-weight="650"
      paint-order="stroke" stroke="var(--c-surface)" stroke-width="1.8" fill="var(--c-ink)">${escape(label)}</text>`
  })
  return `<svg viewBox="0 0 180 100">${links.join('')}${dots.join('')}</svg>`
}

// Only trusted scene code can supply an imported image. Document parameters can supply graph data.
export function figure(src: string | null, aspect: number) {
  return stage<{ region: Region, label: string, graph?: Graph }>(({ region, label, graph }, { draw, beat }) => {
    const { x, y, w, h } = region
    if (!(Number.isFinite(aspect) && aspect > 0 && x >= 0 && y >= 0 && w > 0 && h > 0 && x + w <= 1 && y + h <= 1)) throw new RangeError('figure region exceeds image bounds')
    const width = Math.min(38, 18 * aspect)
    const img = src !== null ? `<img alt="" draggable="false" src="${imageSource(src)}">` : graph ? network(graph, region) : exampleGraph()
    const zoom = view(region, 0.12)
    // Keep the camera within the image, including at its outside edges.
    const scale = Math.max(1, zoom.scale)
    const clamp = (n: number) => Math.max((1 - scale) * 100, Math.min(0, n))
    const dx = clamp(zoom.xPercent), dy = clamp(zoom.yPercent)
    // At the start, invert the detail camera over the overview. The panel centers are
    // half the stage width plus half the connector apart. Move one crop, keeping its source.
    draw(`
      .stage-body { --travel: 1; --remaining: calc(1 - var(--travel)); }
      .detail { transform-origin: top left; opacity: var(--travel);
        transform: translate(calc(var(--remaining) * (${-dx / scale}% - 47cqw)), calc(var(--remaining) * ${-dy / scale}%))
          scale(calc(1 - var(--remaining) * ${1 - 1 / scale})); }
      .detail > *:first-child { transform: translate(${dx}%, ${dy}%) scale(${scale}); }
      .connector, .caption { opacity: var(--travel); }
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
    beat(0, '.overview', { autoAlpha: 0 })
    beat(1, '.stage-body', { '--travel': 0 })
  })
}

export default figure(null, 1.8)
