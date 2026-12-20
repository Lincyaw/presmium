import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { toHtml } from 'hast-util-to-html'
import { figureDrawing, FIGURE_SIZE } from '@lincyaw/kernel'
import type { FigureElement, FigureParameters } from '@lincyaw/kernel'

let palette: Map<string, string> | undefined

/** Notebook attachments have no surrounding theme. Resolve only drawing properties, never author text. */
export function figureAttachment(figure: FigureParameters): string {
  if (!palette) {
    const css = readFileSync(createRequire(import.meta.url).resolve('@lincyaw/design/tokens.css'), 'utf8')
    const light = css.match(/:root\s*\{([^}]*)\}/)?.[1] ?? ''
    palette = new Map([...light.matchAll(/(--pm-[\w-]+):\s*([^;]+);/g)].map(match => [`var(${match[1]})`, match[2]!.trim()]))
  }
  const image = figureDrawing(figure)
  Object.assign(image.properties, FIGURE_SIZE)
  image.children.unshift({ type: 'element', tagName: 'rect', properties: { ...FIGURE_SIZE, fill: 'var(--pm-color-bg)' }, children: [] })
  const resolve = (node: FigureElement) => {
    for (const key of ['fill', 'stroke', 'fontFamily']) {
      const value = node.properties[key]
      if (typeof value === 'string') node.properties[key] = palette!.get(value) ?? value
    }
    for (const child of node.children) if (child.type === 'element') resolve(child)
  }
  resolve(image)
  return Buffer.from(toHtml(image, { space: 'svg' })).toString('base64')
}
