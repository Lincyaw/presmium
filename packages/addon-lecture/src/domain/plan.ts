import { DOCUMENT_PAGE_DEFAULT_TIMING, irBlocks, pageBuilds, parseDuration } from '@lincyaw/kernel'
import type { CodeNode, IRBlock, IRDocument, IRSection, RecordedRun, SourcePos, SpeechVoice, StepProduction, TimeRange, VoiceTarget, WordSpan } from '@lincyaw/kernel'
import { narrationVoice } from './config.ts'
import { blockKey, codeLineCount, lastNamedLine } from './drift.ts'
import type { CueCommand, CueMark, SpokenText } from './narration.ts'
import { cueProblem, parseCue, spokenText, TARGETED } from './narration.ts'
import { LECTURE_ID, LECTURE_RENDERER, PLAYER_RENDERER } from './track.ts'

export interface PlannedCue {
  name: CueCommand
  offset: number
  data: Record<string, unknown>
}

export interface PlannedPiece {
  id?: string
  text: string
  spoken: string
  spans: WordSpan[]
  cues: PlannedCue[]
  pause?: number
}

export interface PlannedParagraph {
  narrationId?: string
  sourceKind?: 'none' | 'tts' | 'recording' | 'unset'
  step: number
  mode?: 'during' | 'after'
  pieces: PlannedPiece[]
  source?: SourcePos
  voice?: SpeechVoice
  voiceIssue?: string
  voiceTarget?: VoiceTarget
}

export interface PlannedRecording {
  id: string
  step: number
  stepId: string
  assetId: string
  sourceRange?: TimeRange
  mode: 'during' | 'after'
  text: string
  narrationIds: string[]
  cues: PlannedCue[]
  issue?: 'recording-cue-unsupported' | 'recording-start-conflict'
}

export interface PlannedSection {
  id: string
  title: string
  steps: number
  from: 'narration'
  paragraphs: PlannedParagraph[]
  recordings?: PlannedRecording[]
  holds: number[]
  trailingPauseMs?: number[]
  /**
   * Steps the lecture leaves out: their visible blocks are all limited to other forms, they have nothing to say or
   * play, and no `{cue}next` moves into them. A page whose every step is left out is not in the lecture.
   */
  leftOut?: number[]
  webStep(step: number): number
}

export interface PlanProblem {
  message: string
  source?: SourcePos
  reportedAtCompile?: boolean
}

export interface LecturePlan {
  sections: PlannedSection[]
  problems: PlanProblem[]
}

function isSaid(block: IRBlock): boolean {
  return !block.only || block.only.includes(LECTURE_RENDERER)
}

function isShown(block: IRBlock): boolean {
  return !block.only || block.only.includes(PLAYER_RENDERER)
}

function named(doc: IRDocument, section: IRSection, to: string): { section: IRSection, block: IRBlock } | undefined {
  const find = (s: IRSection) => [...irBlocks(s.blocks)].find(b => b.id === to && b.role === 'visual')
  const own = find(section)
  if (own) return { section, block: own }
  for (const other of doc.sections) {
    const block = find(other)
    if (block) return { section: other, block }
  }
  return undefined
}

/**
 * The steps (by stable ID) whose visible blocks are all limited to forms other than the lecture (`only` without
 * `lecture`): the lecture would show an empty page there. Read from the whole document, before the lecture's view
 * removes those blocks; the plan leaves such a step out when it has nothing to say or play either.
 */
export function otherFormSteps(section: IRSection): string[] {
  const blocks = [...irBlocks(section.blocks)].filter(block => block.role === 'visual')
  return (section.stepIds ?? []).filter((_, step) => {
    const visible = blocks.filter(block => block.stepStates ? block.stepStates[step]?.visible : block.at <= step)
    return visible.length > 0 && visible.every(block => block.only && !block.only.includes(LECTURE_RENDERER))
  })
}

function webSteps(section: IRSection): (step: number) => number {
  const map = section.stepMap
  if (!map) return step => step
  return (step) => {
    const original = map.indexOf(step)
    return original === -1 ? step : original
  }
}

function cssString(value: string): string {
  return `"${value.replace(/["\\]/g, '\\$&').replace(/\n/g, '\\a ')}"`
}

function cueData(name: CueCommand, arg: string, mark: CueMark, section: IRSection, block: IRBlock): Record<string, unknown> {
  const key = blockKey(section.id, block.id)
  const lines = mark.lines ? { lines: mark.lines } : {}
  switch (name) {
    case 'spot':
    case 'hint':
      return mark.sel ? { selector: `[data-section=${cssString(section.id)}] .pm-block[data-block=${cssString(block.id)}] ${mark.sel}` } : { block: key, ...lines }
    case 'point': {
      const first = mark.lines ? Number(/\d+/.exec(mark.lines)?.[0]) : undefined
      return { block: key, path: [[0, 0.5, 0.5]], ...first ? { line: first } : {} }
    }
    case 'ink':
      return mark.lines ? { block: key, tool: 'marker', lines: mark.lines } : { block: key, tool: 'marker', range: [0, 0, 1, 1] }
    case 'click':
      return { block: key, action: arg }
    case 'run': {
      const recorded = (block.node as CodeNode).outputs?.[0] as RecordedRun | undefined
      return { section: section.id, block: block.id, result: recorded?.cacheKey ? `freeze:${recorded.cacheKey}` : 'live' }
    }
    default:
      return {}
  }
}

interface Reader {
  doc: IRDocument
  section: IRSection
  target?: IRBlock
  source?: SourcePos
  problems: PlanProblem[]
}

function planCues(spoken: SpokenText, at: Reader): PlannedCue[] {
  const cues: PlannedCue[] = []
  const problem = (message: string, reportedAtCompile = false) => at.problems.push({ message: `section ${at.section.id}: ${message}`, source: at.source, ...reportedAtCompile ? { reportedAtCompile } : {} })
  for (const mark of spoken.cues) {
    const parsed = parseCue(mark.command)
    if ('problem' in parsed) {
      problem(cueProblem(mark.command, parsed.problem, at.doc.meta.lang), true)
      continue
    }
    const { name, arg } = parsed
    if (name === 'next') {
      cues.push({ name, offset: mark.offset, data: {} })
      continue
    }
    if (name === 'pause' || name === 'mark') {
      cues.push({ name, offset: mark.offset, data: name === 'pause' ? { ms: parseDuration(arg)! } : { label: arg } })
      continue
    }
    const found = mark.to ? named(at.doc, at.section, mark.to) : at.target && { section: at.section, block: at.target }
    if (!found) {
      problem(mark.to ? `{cue to=${mark.to}}\`${mark.command}\`: the deck has no block ${mark.to}` : `{cue}\`${mark.command}\` has no block before it to act on; name one with to=<label>`)
      continue
    }
    if (!isShown(found.block)) {
      problem(`{cue}\`${mark.command}\`: block ${found.block.id} is not shown in the web form, where the lecture plays`)
      continue
    }
    const lines = codeLineCount(found.block)
    const last = mark.lines ? lastNamedLine(mark.lines) : undefined
    if (last !== undefined && lines !== undefined && last > lines) {
      problem(`{cue}\`${mark.command}\` names lines ${mark.lines} of ${found.block.id}, which has ${lines}`)
      continue
    }
    if (name === 'run' && found.block.node.type !== 'code') {
      problem(`{cue}\`run\` on ${found.block.id}, which is no code block`)
      continue
    }
    if (!TARGETED.has(name)) continue
    cues.push({ name, offset: mark.offset, data: cueData(name, arg, mark, found.section, found.block) })
  }
  return cues
}

function pieces(spoken: SpokenText, cues: PlannedCue[]): PlannedPiece[] {
  const list: PlannedPiece[] = []
  let from = 0
  let pending: PlannedCue[] = []
  const cut = (to: number, pause?: number) => {
    const text = spoken.text.slice(from, to)
    const lead = text.length - text.trimStart().length
    const start = from + lead
    const end = from + text.trimEnd().length
    const shift = (offset: number) => spoken.spans.filter(s => s.end <= offset).reduce((sum, s) => sum + (s.to - s.from) - (s.end - s.start), 0)
    const spans = spoken.spans.filter(s => s.start >= start && s.end <= end)
      .map(s => ({ from: s.from - (start + shift(start)), to: s.to - (start + shift(start)), start: s.start - start, end: s.end - start }))
    list.push({
      text: spoken.text.slice(start, end),
      spoken: spoken.spoken.slice(start + shift(start), end + shift(end)),
      spans,
      cues: pending.map(c => ({ ...c, offset: Math.max(0, Math.min(c.offset - start, end - start)) })),
      ...pause ? { pause } : {},
    })
    pending = []
    from = to
  }
  for (const cue of cues) {
    pending.push(cue)
    if (cue.name === 'pause') cut(cue.offset, cue.data.ms as number)
  }
  if (from < spoken.text.length || pending.length > 0 || list.length === 0) cut(spoken.text.length)
  return list.filter(piece => piece.text || piece.cues.length > 0 || piece.pause)
}

function narration(section: IRSection): { block: IRBlock, target?: IRBlock }[] {
  const list: { block: IRBlock, target?: IRBlock }[] = []
  const walk = (blocks: IRBlock[], target: IRBlock | undefined) => {
    for (const block of blocks) {
      if (block.role === 'visual') {
        if (isShown(block)) target = block
        if (block.node.type === 'component' && block.node.children) walk(block.node.children, target)
      } else if (isSaid(block)) {
        list.push({ block, target })
      }
    }
  }
  walk(section.blocks, undefined)
  return list
}

export interface PlannedAnimation { blockId: string, step: number, durationMs?: number, voicePaced?: true }

/** Changes that start an animation; static built-ins do not invent an animation duration. */
export function plannedAnimations(section: IRSection): PlannedAnimation[] {
  const animations: PlannedAnimation[] = []
  const builds = pageBuilds(section)
  for (const block of irBlocks(section.blocks)) {
    if (block.node.type !== 'component' || !isShown(block) || !block.node.durations && !(block.node.plugin === 'presmium.motion' && block.node.name === 'PmScene')) continue
    const duration = (step: number, local: number) => {
      const build = builds[step]
      const ms = build?.ranges.has(block) ? build.durationMs : block.node.type === 'component' ? block.node.durations?.[local] : undefined
      animations.push({ blockId: block.id, step, ...typeof ms === 'number' && Number.isFinite(ms) && ms >= 0 ? { durationMs: ms } : {},
        ...block.node.type === 'component' && block.node.plugin === 'presmium.motion' && block.node.name === 'PmScene' ? { voicePaced: true as const } : {} })
    }
    if (block.stepStates) {
      for (const [step, state] of block.stepStates.entries()) {
        const previous = block.stepStates[step - 1]
        if (!state.visible || previous?.visible && previous.localStep === state.localStep && previous.state === state.state && JSON.stringify(previous.parameters) === JSON.stringify(state.parameters)) continue
        duration(step, state.localStep)
      }
    } else for (let local = 0; local <= (block.span ?? 0); local++) if (block.at + local <= section.steps) duration(block.at + local, local)
  }
  return animations
}

/** Scenes follow simultaneous TTS; fixed animations and explicit Production minimum holds remain hard limits. */
function stepTiming(section: IRSection, doc: IRDocument, settings: StepProduction[], paragraphs: PlannedParagraph[], leftOut: number[]) {
  const holds = Array.from({ length: section.steps + 1 }, () => 0)
  // A next cue owns the timing of a continuous narration across steps; don't reinterpret it as independent clips.
  const continuous = paragraphs.some(paragraph => paragraph.pieces.some(piece => piece.cues.some(cue => cue.name === 'next')))
  if (!continuous && doc.config.renderers.lecture?.gap === undefined && !settings.some(setting => setting.voiceSource?.type === 'recording')
    && !doc.production?.mediaClips.some(clip => section.stepIds?.includes(clip.attachment.stepId))) readingTimes(section, settings, leftOut, paragraphs)
  const paced = new Set(continuous ? [] : holds.flatMap((_, step) => {
    const own = paragraphs.filter(paragraph => paragraph.step === step)
    return own.length && own.every(paragraph => paragraph.sourceKind === 'tts' && paragraph.voice && !paragraph.voiceIssue && paragraph.mode !== 'after')
      && own.some(paragraph => paragraph.pieces.some(piece => piece.text.trim())) ? [step] : []
  }))
  for (const animation of plannedAnimations(section)) {
    if (animation.voicePaced && paced.has(animation.step)) continue
    holds[animation.step] = Math.max(holds[animation.step]!, animation.durationMs ?? 0)
  }
  for (const [step, production] of settings.entries()) {
    holds[step] = Math.max(holds[step] ?? 0, production.minimumHoldMs ?? 0)
  }
  const trailingPauseMs = settings.some(value => value.trailingPauseMs !== undefined) ? settings.map(value => value.trailingPauseMs ?? DOCUMENT_PAGE_DEFAULT_TIMING.trailingPauseMs) : undefined
  return { holds, ...trailingPauseMs ? { trailingPauseMs } : {} }
}

/** Silent steps need time to read the result after the last transition. Count the same stops as manual slides. */
function readingTimes(section: IRSection, settings: StepProduction[], leftOut: readonly number[], paragraphs: readonly PlannedParagraph[]) {
  const scripted = new Set(paragraphs.map(paragraph => paragraph.step))
  if (scripted.size === settings.length) return
  const played = settings.flatMap((_, index) => leftOut.includes(index) ? [] : [index])
  const builds = pageBuilds(section)
  const { trailingPauseMs } = DOCUMENT_PAGE_DEFAULT_TIMING
  const reading = 1500
  // Introducing a trailing pause anywhere switches the entire page from overlapping gaps to additive ones.
  const separatePauses = settings.some(value => value.trailingPauseMs !== undefined) || !scripted.size && settings.every(value => value.minimumHoldMs === undefined)
  for (const step of played) {
    const timing = settings[step]!
    if (scripted.has(step) || timing.minimumHoldMs !== undefined || timing.trailingPauseMs !== undefined) continue
    const extra = builds[step]!.last
    const opening = step === played[0] ? 500 : 0
    const ending = step === played.at(-1) ? reading : 0
    const single = played.length === 1 && !extra
    const hold = single ? DOCUMENT_PAGE_DEFAULT_TIMING.minimumHoldMs : (extra + 1) * reading + opening - trailingPauseMs
    const pause = single ? trailingPauseMs : trailingPauseMs + ending
    timing.minimumHoldMs = separatePauses ? hold : hold + pause
    if (separatePauses) timing.trailingPauseMs = pause
  }
}

/**
 * The steps a `{cue}next` moves into, walked as `scriptTrack` says the page: a step's own narration starts where the
 * lecture is (or at that step when the lecture is behind it), and each cue moves to the step after. A step with a
 * recording plays the recording, not its narration's cues.
 */
function nextEntered(steps: number, paragraphs: readonly PlannedParagraph[], recorded: ReadonlySet<number>): Set<number> {
  const entered = new Set<number>()
  let current = 0
  for (let step = 0; step <= steps; step++) {
    current = Math.max(current, step)
    if (recorded.has(step)) continue
    for (const paragraph of paragraphs) if (paragraph.step === step) for (const piece of paragraph.pieces) for (const cue of piece.cues) if (cue.name === 'next' && current < steps) entered.add(++current)
  }
  return entered
}

export function lecturePlan(doc: IRDocument): LecturePlan {
  const problems: PlanProblem[] = []
  const sections: PlannedSection[] = doc.sections.map((section) => {
    const paragraphs: PlannedParagraph[] = []
    for (const { block, target } of narration(section)) {
      if (block.node.type !== 'markdown') continue
      const spoken = spokenText(block.node.mdast)
      const cues = planCues(spoken, { doc, section, target, source: block.source, problems })
      const voice = narrationVoice(doc, section, block.id, block.at)
      const stepId = section.stepIds?.[block.at]
      const source = (stepId ? doc.production?.stepOverrides[stepId]?.voiceSource : undefined) ?? doc.production?.sectionOverrides?.[section.id]?.voiceSource ?? doc.production?.defaults.voiceSource
      const pointer = block.source.pointer
      const narrationId = pointer?.startsWith('/narrations/') ? pointer.slice('/narrations/'.length).replaceAll('~1', '/').replaceAll('~0', '~') : undefined
      paragraphs.push({ ...narrationId ? { narrationId } : {}, sourceKind: source?.type ?? (voice.voice ? 'tts' : 'unset'), step: Math.min(block.at, section.steps), mode: block.node.narration?.mode, pieces: pieces(spoken, cues), source: block.source, voice: voice.voice, voiceIssue: voice.issue, voiceTarget: voice.target })
    }
    paragraphs.sort((a, b) => a.step - b.step)
    const settings = (section.stepIds ?? []).map(id => ({ ...doc.production?.defaults, ...doc.production?.sectionOverrides?.[section.id], ...doc.production?.stepOverrides[id] }))
    const recordings: PlannedRecording[] = settings.flatMap((setting, step) => {
      if (setting.voiceSource?.type !== 'recording') return []
      const own = paragraphs.filter(paragraph => paragraph.step === step), cues: PlannedCue[] = []
      let text = false, issue: PlannedRecording['issue']
      const mode = own[0]?.mode ?? (setting.narrationStart === 'after-animation' ? 'after' : 'during')
      for (const paragraph of own) {
        if ((paragraph.mode ?? 'during') !== mode) issue = 'recording-start-conflict'
        for (const piece of paragraph.pieces) {
          if (piece.pause || piece.cues.some(cue => cue.name === 'next' || cue.name === 'pause' || cue.offset > 0 || text)) issue = 'recording-cue-unsupported'
          cues.push(...piece.cues)
          if (piece.text.trim()) text = true
        }
      }
      const stepId = section.stepIds![step]!
      return [{ id: `recording:${stepId}`, step, stepId, assetId: setting.voiceSource.assetId, ...setting.voiceSource.sourceRange ? { sourceRange: { ...setting.voiceSource.sourceRange } } : {}, mode, text: own.flatMap(paragraph => paragraph.pieces.map(piece => piece.text)).filter(Boolean).join('\n\n'), narrationIds: [...new Set(own.flatMap(paragraph => paragraph.narrationId ?? []))], cues, ...issue ? { issue } : {} }]
    })
    const marked = section.config?.[LECTURE_ID]?.otherFormSteps
    const otherForms = new Set(Array.isArray(marked) ? marked : [])
    // A step a `{cue}next` enters is voiced by the narration before it, so it stays in the lecture like a step with its own.
    const entered = otherForms.size ? nextEntered(section.steps, paragraphs, new Set(recordings.map(recording => recording.step))) : new Set<number>()
    const leftOut = (section.stepIds ?? []).flatMap((id, step) => otherForms.has(id) && !entered.has(step) && !paragraphs.some(paragraph => paragraph.step === step) && !recordings.some(recording => recording.step === step) && !doc.production?.mediaClips.some(clip => clip.attachment.stepId === id) ? [step] : [])
    return { id: section.id, title: section.title, steps: section.steps, from: 'narration', paragraphs, recordings, ...stepTiming(section, doc, settings, paragraphs, leftOut), ...leftOut.length ? { leftOut } : {}, webStep: webSteps(section) }
  })
  let n = 0
  for (const section of sections) {
    for (const paragraph of section.paragraphs) for (const piece of paragraph.pieces) if (piece.text) piece.id = `u${++n}`
  }
  return { sections, problems }
}

/** The most words of a section that transcription takes as hints (an engine's hotwords, or Whisper's prompt). */
const HINT_WORDS = 100

/**
 * The words a speaker is likely to say in a section, its title's and its narration's, as hints for the
 * transcription of a recording: they tell homophones apart (趟 and 烫, 数 and 树).
 */
export function sectionHints(section: PlannedSection, lang: string): string[] {
  const segmenter = new Intl.Segmenter(lang, { granularity: 'word' })
  const text = [section.title, ...section.paragraphs.flatMap(paragraph => paragraph.pieces.map(piece => piece.text))].join('\n')
  const words = [...segmenter.segment(text)].filter(part => part.isWordLike).map(part => part.segment)
  return [...new Set(words)].slice(0, HINT_WORDS)
}

export function plannedUtterances(plan: LecturePlan): (PlannedPiece & { id: string, section: string, step: number, source?: SourcePos, narrationId?: string, sourceKind?: PlannedParagraph['sourceKind'], voice?: SpeechVoice, voiceIssue?: string, voiceTarget?: VoiceTarget })[] {
  return plan.sections.flatMap(section => section.paragraphs.flatMap(paragraph => paragraph.pieces
    .filter((piece): piece is PlannedPiece & { id: string } => Boolean(piece.id))
    .map(piece => ({ ...piece, section: section.id, step: paragraph.step, narrationId: paragraph.narrationId, sourceKind: paragraph.sourceKind, voice: paragraph.voice, voiceIssue: paragraph.voiceIssue, voiceTarget: paragraph.voiceTarget, ...paragraph.source ? { source: paragraph.source } : {} }))))
}
