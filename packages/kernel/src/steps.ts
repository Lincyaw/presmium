import type { BlockId, PresmiumDocument, StepId, VisualState } from './contracts/document.ts'
import type { StepRange, StepState } from './contracts/steps.ts'

export function stepStateAt(range: StepRange, step: number): StepState {
  const reached = step >= range.from
  const done = range.to !== undefined && step >= range.to
  return { active: reached && !done, reached, done }
}

export function mergeVisual(inherited: VisualState | undefined, visual: VisualState): VisualState {
  return { ...inherited, ...visual, parameters: { ...inherited?.parameters, ...visual.parameters } }
}

/** One cache per document snapshot. Inheritance follows stable IDs, independent of presentation order.
 * Stop at broken links and cycles so document validation can report them at their source paths. */
export function stepVisuals(steps: PresmiumDocument['steps']) {
  const cache = new Map<StepId, ReadonlyMap<BlockId, VisualState>>()
  const empty: ReadonlyMap<BlockId, VisualState> = new Map()
  return (id?: StepId): ReadonlyMap<BlockId, VisualState> => {
    if (id === undefined) return empty
    const known = cache.get(id)
    if (known) return known
    const chain: StepId[] = []
    const visiting = new Set<StepId>()
    let base: StepId | undefined = id
    while (base !== undefined && !cache.has(base) && Object.hasOwn(steps, base) && !visiting.has(base)) {
      chain.push(base)
      visiting.add(base)
      base = steps[base]!.inherits
    }
    let previous = base === undefined ? empty : cache.get(base) ?? empty
    for (const key of chain.reverse()) {
      const current = new Map(previous)
      for (const visual of steps[key]!.visuals) current.set(visual.blockId, mergeVisual(current.get(visual.blockId), visual))
      cache.set(key, current)
      previous = current
    }
    return previous
  }
}
