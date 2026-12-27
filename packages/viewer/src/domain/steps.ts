import { pageBuilds } from '@lincyaw/kernel'
import type { IRBlock, IRDocument, IRSection } from '@lincyaw/kernel'

export const FINAL_STEP = Number.POSITIVE_INFINITY

export interface Position {
  section: string
  step: number
  /** Zero-based stop within this authored step during presentation or replay. */
  animationStep?: number
  boundary?: 'start' | 'end'
}

export function itemVisible(block: IRBlock, item: number, step: number): boolean {
  return step >= block.at + item
}

export function stepAtLine(markers: readonly { step: number, top: number }[], line: number): number {
  return markers.reduce((step, marker) => (marker.top <= line ? Math.max(step, marker.step) : step), 0)
}

/** Resolve a presentation stop without changing the saved section or its step IDs. */
export function presentationFrame(section: IRSection, position: Position) {
  const sequence = pageBuilds(section)
  const { step, animationStep = 0 } = position
  const build = sequence[step]!
  function project(block: IRBlock): IRBlock {
    const { node } = block
    if (node.type !== 'component') return block
    const range = build.ranges.get(block)
    if (!range && !node.children) return block
    const result = { ...block }
    if (node.children) result.node = { ...node, children: node.children.map(project) }
    if (range) {
      const localStep = Math.min(range.first + animationStep, range.last)
      result.stepStates = block.stepStates!.slice()
      result.stepStates[step] = { ...result.stepStates[step]!, localStep, state: node.stateIds?.[localStep] }
    }
    return result
  }
  const end = sequence.at(-1)!
  return {
    section: build.ranges.size ? { ...section, blocks: section.blocks.map(project) } : section,
    index: build.offset + animationStep, last: end.offset + end.last,
  }
}

function lastPosition(section: IRSection, step: number): Position {
  const animationStep = pageBuilds(section)[step]!.last
  return { section: section.id, step, ...animationStep ? { animationStep } : {} }
}

export function clampPosition(doc: IRDocument, position: Position): Position {
  const section = doc.sections.find(s => s.id === position.section) ?? doc.sections[0]
  if (!section) return position
  const step = Number.isFinite(position.step) ? Math.min(Math.max(Math.round(position.step), 0), section.steps) : section.steps
  if (position.step === FINAL_STEP) return lastPosition(section, step)
  const animationStep = position.animationStep && Number.isInteger(position.animationStep)
    ? Math.max(0, Math.min(position.animationStep, pageBuilds(section)[step]!.last)) : 0
  return { section: section.id, step, ...animationStep ? { animationStep } : {}, ...position.boundary ? { boundary: position.boundary } : {} }
}

export function keepPosition(prev: IRDocument, next: IRDocument, position: Position): Position {
  if (next.sections.some(s => s.id === position.section) || next.sections.length === 0) return clampPosition(next, position)
  const at = prev.sections.findIndex(s => s.id === position.section)
  const section = next.sections[Math.min(Math.max(at, 0), next.sections.length - 1)]!
  return clampPosition(next, { section: section.id, step: position.step })
}

export function nextPosition(doc: IRDocument, position: Position): Position | undefined {
  const i = doc.sections.findIndex(s => s.id === position.section)
  const section = doc.sections[i]
  const animationStep = position.animationStep ?? 0
  if (section && animationStep < pageBuilds(section)[position.step]!.last) {
    return { section: section.id, step: position.step, animationStep: animationStep + 1 }
  }
  if (section && position.step < section.steps) return { section: section.id, step: position.step + 1 }
  const next = doc.sections[i + 1]
  return next ? { section: next.id, step: 0 } : undefined
}

export function prevPosition(doc: IRDocument, position: Position): Position | undefined {
  const i = doc.sections.findIndex(s => s.id === position.section)
  if (position.animationStep) return { section: position.section, step: position.step, animationStep: position.animationStep - 1 }
  if (i >= 0 && position.step > 0) return lastPosition(doc.sections[i]!, position.step - 1)
  const prev = doc.sections[i - 1]
  return prev ? lastPosition(prev, prev.steps) : undefined
}
