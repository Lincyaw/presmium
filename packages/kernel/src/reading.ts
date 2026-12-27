import { irBlocks } from './blocks.ts'
import type { IRBlock, IRDocument, IRSection, MdastNode } from './ir.ts'
import { propText } from './props.ts'

export interface Chapter {
  title: string
  sections: IRSection[]
}

function sectionDepth(doc: IRDocument): number {
  return doc.sections.reduce((depth, section) => Math.max(depth, section.depth), 0)
}

function titles(depth: number, section: IRSection): boolean {
  return section.depth === 0 || section.depth < depth
}

export function isChapterTitle(doc: IRDocument, section: IRSection): boolean {
  return titles(sectionDepth(doc), section)
}

export function chapters(doc: IRDocument): Chapter[] {
  const depth = sectionDepth(doc)
  const result: Chapter[] = []
  let previous: IRSection | undefined
  for (const section of doc.sections) {
    const current = result.at(-1)
    if (!current || section.source.file !== previous?.source.file || titles(depth, section)) {
      result.push({ title: section.title, sections: [section] })
    } else {
      current.sections.push(section)
    }
    previous = section
  }
  return result
}

export function blockVisible(block: IRBlock, step: number): boolean {
  const state = blockStepState(block, step)
  if (state) return state.visible
  return step >= block.at && (block.until === undefined || step < block.until)
}

export function blockState(block: IRBlock, step: number): number {
  const state = blockStepState(block, step)
  if (state) return state.localStep
  return Math.min(Math.max(step - block.at, 0), block.span ?? 0)
}

export function blockStepState(block: IRBlock, step: number): NonNullable<IRBlock['stepStates']>[number] | undefined {
  const states = block.stepStates
  if (!states?.length) return undefined
  const index = step === Number.POSITIVE_INFINITY ? states.length - 1 : Number.isFinite(step) ? Math.max(0, Math.min(Math.trunc(step), states.length - 1)) : 0
  return states[index]
}

// A single authored picture can select the last state of a whole animation.
// Keep its source step (notes, timing and editing) and walk only the unseen states.
interface Build {
  durations: number[]
  durationMs: number
  last: number
  offset: number
  ranges: Map<IRBlock, { first: number, last: number }>
}
const builds = new WeakMap<IRSection, Build[]>()

export function pageBuilds(section: IRSection): Build[] {
  const known = builds.get(section)
  if (known) return known
  let offset = 0
  const result = Array.from({ length: section.steps + 1 }, (_, step) => {
    const ranges: Build['ranges'] = new Map()
    const durations: number[] = []
    function visit(block: IRBlock, wasVisible: boolean) {
      const { node, stepStates } = block
      if (block.role !== 'visual' || node.type !== 'component' || !blockVisible(block, step)) return
      const continued = wasVisible && blockVisible(block, step - 1)
      node.children?.forEach(child => visit(child, continued))
      const current = stepStates?.[step]
      if (!current || !node.durations || node.durations.length < 2) return
      const end = section.steps === 0 && current.state === undefined ? node.durations.length - 1 : current.localStep
      const first = continued ? (stepStates[step - 1]?.localStep ?? -1) + 1 : 0
      if (first >= end) return
      ranges.set(block, { first, last: end })
      for (let i = first; i <= end; i++) {
        durations[i - first] = Math.max(durations[i - first] ?? 0, node.durations[i] ?? 0)
      }
    }
    section.blocks.forEach(block => visit(block, step > 0))
    const last = Math.max(0, durations.length - 1)
    const build = { last, offset, ranges, durations, durationMs: durations.reduce((sum, ms) => sum + ms, 0) }
    offset += last + 1
    return build
  })
  builds.set(section, result)
  return result
}

export function narrationAt(section: IRSection, step: number): IRBlock[] {
  return section.blocks.filter(block => block.role === 'narration' && block.at === step)
}

export function sectionNarration(section: IRSection): IRBlock[] {
  return [...irBlocks(section.blocks)].filter(block => block.role === 'narration')
}

/** The script (讲稿) written for each step of a section, in step order; steps with no script are left out. */
export function stepScript(section: IRSection): { step: number, text: string }[] {
  return (section.stepIds ?? []).flatMap((id, step) => {
    const text = (section.stepNarrations?.[id] ?? []).map(line => line.text.trim()).filter(Boolean).join('\n')
    return text ? [{ step, text }] : []
  })
}

const BREAKS = new Set(['paragraph', 'heading', 'listItem', 'tableRow', 'tableCell', 'code', 'math', 'blockquote', 'break'])

function htmlText(html: string): string {
  return html.replace(/<(style|script)\b[\s\S]*?<\/\1\s*>/gi, ' ').replace(/<[^>]*>/g, ' ')
}

export function mdastText(node: MdastNode): string {
  if (node.type === 'html' && typeof node.value === 'string') return htmlText(node.value)
  if (typeof node.value === 'string' && !node.children) return node.value
  const text = (node.children ?? []).map(mdastText).join('')
  return BREAKS.has(node.type) ? `${text}\n` : text
}

export function blockText(block: IRBlock): string {
  const { node } = block
  switch (node.type) {
    case 'markdown': return mdastText(node.mdast).trim()
    case 'code': return [node.title, node.value, ...(node.outputs ?? []).map(o => o.stdout)].filter(Boolean).join('\n')
    case 'component': return [...propText(node.props), ...(node.children ?? []).map(blockText)].join('\n')
  }
}

export function tokenize(text: string): string[] {
  const segmenter = new Intl.Segmenter('zh', { granularity: 'word' })
  const words: string[] = []
  for (const piece of text.split(/[\n\r\p{Z}\p{P}]+/u)) {
    for (const part of segmenter.segment(piece)) {
      if (part.isWordLike) words.push(part.segment)
    }
  }
  return words
}
