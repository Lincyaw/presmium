import { createElement as h, useMemo } from 'react'
import { useStaticRender, useStepScope, useStepTime } from '@lincyaw/host'
import { PAGE_TRANSITION_MS, readDocumentFigure } from '@lincyaw/kernel'
import type { JsonObject } from '@lincyaw/kernel'
import { FigureSvg, PmFigure } from './figure.ts'

function Transition({ current, previous }: { current: Record<string, unknown>, previous: Record<string, unknown> }) {
  const figure = useMemo(() => readDocumentFigure(current), [current])
  const from = useMemo(() => readDocumentFigure(previous), [previous])
  const time = useStepTime({ until: PAGE_TRANSITION_MS })
  return figure && h(FigureSvg, { figure, from, progress: Math.min(1, time / PAGE_TRANSITION_MS) })
}

/** Subscribe only a visible transition to the host clock. Printed pages always use the authored pose. */
export function FigureView(props: JsonObject) {
  const { parameters, previous } = useStepScope()
  const printed = useStaticRender()
  if (printed || !parameters || !previous?.parameters) return h(PmFigure, props)
  return h(Transition, { current: parameters, previous: previous.parameters })
}
