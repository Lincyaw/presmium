import type { BlockId, ComponentBlock, Definition, DocumentBlock, JsonObject, PresmiumDocument, StepId, VisualState } from './contracts/document.ts'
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

export interface ResolvedBlockStep {
  visible: boolean
  localStep: number
  state?: string
  parameters?: JsonObject
}

/** Resolve an effective visual against the block. Only the declaration order determines a named state's frame. */
export function resolveBlockStep(block: ComponentBlock, definition: Definition | undefined, visual: VisualState | undefined, stepIndex: number): ResolvedBlockStep & { parameters: JsonObject }
export function resolveBlockStep(block: DocumentBlock, definition: Definition | undefined, visual: VisualState | undefined, stepIndex: number): ResolvedBlockStep
export function resolveBlockStep(block: DocumentBlock, definition: Definition | undefined, visual: VisualState | undefined, stepIndex: number): ResolvedBlockStep {
  const result: ResolvedBlockStep = { visible: visual?.visible ?? false, localStep: block.type === 'code' ? stepIndex : 0 }
  if (visual?.state !== undefined) {
    result.state = visual.state
    if (block.type === 'component') {
      const index = definition?.states.findIndex(state => state.id === visual.state) ?? -1
      if (index < 0) throw new Error('state.missing')
      result.localStep = index
    }
  }
  if (block.type === 'component' || visual?.parameters) {
    result.parameters = { ...block.type === 'component' ? block.parameters : {}, ...visual?.parameters }
    // The compiler binds file scenes after resolving the source path.
    if (definition?.kind === 'scene' && definition.implementation.type === 'file') delete result.parameters.scene
  }
  return result
}

export function resolveBlockSteps(block: DocumentBlock, definition: Definition | undefined, visuals: readonly (VisualState | undefined)[]): ResolvedBlockStep[] {
  return visuals.map((visual, index) => resolveBlockStep(block, definition, visual, index))
}
