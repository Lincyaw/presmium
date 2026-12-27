import { createElement as h } from 'react'
import type { ReactElement } from 'react'
import { figureDrawing, figureFrame, readDocumentFigure } from '@lincyaw/kernel'
import type { FigureElement, FigureParameters, JsonObject } from '@lincyaw/kernel'

function draw({ tagName, properties, children }: FigureElement, key?: number): ReactElement {
  return h(tagName, { ...properties, key, ...tagName === 'svg' ? { style: { display: 'block' } } : {} },
    children.map((child, index) => child.type === 'text' ? child.value : draw(child, index)))
}

/** No runtime context or editor controls. */
export function FigureSvg({ figure, from, progress = 1 }: { figure: FigureParameters, from?: FigureParameters, progress?: number }) {
  return draw(figureDrawing(from ? figureFrame(from, figure, progress) : figure))
}

/** Standalone JSON component for a single authored picture. */
export function PmFigure(props: JsonObject) {
  const figure = readDocumentFigure(props)
  return figure && h(FigureSvg, { figure })
}
