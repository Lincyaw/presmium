import type { Operations, PlaybackControl, PlaybackLease } from '@lincyaw/host'
import type { IRDocument } from '@lincyaw/kernel'
import { createStore } from '@lincyaw/host'
import { animationTimings, eventDrift, lastIndexAt, SCRIPT_TRACK, timedEvents, trackDuration, voicedLengths } from '../domain/index.ts'
import type { LectureTrack, TimedEvent } from '../domain/index.ts'
import type { TrackClock } from './clock.ts'

export class LecturePlayer {
  readonly time = createStore(0)
  /** Elapsed lecture time within this step. Manual navigation leaves the animation clock running independently. */
  readonly stepTime = createStore<number | undefined>(0)
  /** The scene clock restarts at each local stop. Production and captions retain the authored step time. */
  readonly animationTime = createStore<number | undefined>(0)
  private readonly timings?: ReturnType<typeof animationTimings>
  private animationStep = 0
  readonly trying = createStore(false)
  readonly waitingFor = createStore<string | undefined>(undefined)
  readonly preparing = createStore(false)
  readonly cursor = createStore<{ sectionId: string, step: number } | undefined>(undefined)
  /** Event-identity selection can expose an empty interval while paused; time seeking and playback cannot. */
  readonly positionMode = createStore<'time' | 'step'>('time')
  readonly duration: number
  readonly events: TimedEvent[]
  readonly dropped: number
  /**
   * How long each step's voice lasts (ms), by the slide's index and the step: the scenes of the narrated script fill it
   * (`StepClockDriver.stepLength`). A recorded lecture has none: it was spoken over the scenes at their own pace.
   */
  readonly stepLength?: (slide: number, step: number) => number | undefined

  readonly track: LectureTrack
  readonly clock: TrackClock
  private readonly operations: Operations
  // When the lecture reached the position of each event: a `go` that only changes the view (recorded
  // as the presenter switched views) keeps the step's time, as the page's own clock does.
  private readonly reached: number[]
  private applied = -1
  private frame = 0
  private readonly unsubscribe: () => void
  private readonly playback?: PlaybackLease
  private disposed = false
  private generation = 0
  private readonly production: boolean
  private preparation?: AbortController
  private readonly preparePicture?: (at: number, signal?: AbortSignal) => Promise<void | (() => void)>

  constructor(track: LectureTrack, doc: IRDocument, operations: Operations, clock: TrackClock, playback?: PlaybackControl, production = false, preparePicture?: (at: number, signal?: AbortSignal) => Promise<void | (() => void)>) {
    this.track = track
    this.clock = clock
    this.operations = operations
    this.production = production
    this.preparePicture = preparePicture
    const drift = eventDrift(track, doc)
    const kept = timedEvents(track).filter(event => drift[event.index]?.grade !== 'lost')
    this.dropped = track.events.length - kept.length
    this.events = kept.map((event) => {
      const data = drift[event.index]?.data ?? event.data
      if (event.type !== 'go') return { ...event, data }
      const { view: _view, ...position } = data
      return { ...event, data: position }
    })
    let position: string | undefined
    let since = 0
    this.reached = this.events.map((event) => {
      const at = event.type === 'go' ? `${String(event.data.section)}\u0000${String(event.data.step)}` : position
      if (at !== position) [position, since] = [at, event.t]
      return since
    })
    this.duration = Math.max(trackDuration(track), this.events.at(-1)?.t ?? 0)
    if (track.id === SCRIPT_TRACK) {
      const lengths = voicedLengths(this.events, track.utterances, this.duration)
      this.timings = animationTimings(doc, this.events, lengths, this.duration)
      const sections = new Map(doc.sections.map(section => [section.index, section.id]))
      this.stepLength = (slide, step) => {
        const key = `${sections.get(slide)}\u0000${step}`
        return this.timings?.has(key) ? undefined : lengths.get(key)
      }
    }
    this.unsubscribe = operations.subscribe(operation => {
      if (operation.type === 'go' && typeof operation.data.section === 'string') {
        const step = Number(operation.data.step ?? 0)
        if (this.seekStep(operation.data.section, step, Number(operation.data.animationStep ?? 0))) return
      }
      this.tryIt()
    })
    this.playback = playback?.register(() => this.pause())
  }

  get manual(): boolean {
    return !this.production && this.track.id === SCRIPT_TRACK && this.positionMode.getSnapshot() === 'step'
  }

  get playing(): boolean {
    return this.clock.playing.getSnapshot()
  }

  async prepare(signal?: AbortSignal): Promise<void> {
    const at = this.clock.now()
    const [, warmPicture] = await Promise.all([this.clock.prepare(at, signal), this.preparePicture?.(at, signal)])
    signal?.throwIfAborted()
    this.clock.preloadAhead?.(at)
    warmPicture?.()
  }

  private async resume(generation: number): Promise<boolean> {
    const request = new AbortController()
    this.preparation?.abort(); this.preparation = request
    this.preparing.set(true)
    try {
      await this.prepare(request.signal)
      if (this.disposed || generation !== this.generation || request.signal.aborted) return false
      this.clock.play()
      this.loop(generation)
      return this.clock.playing.getSnapshot()
    } catch (error) {
      if (!this.disposed && generation === this.generation && !request.signal.aborted) {
        this.pause(); this.clock.error.set(error instanceof Error ? error : new Error(String(error)))
      }
      return false
    } finally {
      if (this.preparation === request) { this.preparation = undefined; this.preparing.set(false) }
    }
  }

  async play(): Promise<boolean> {
    if (this.disposed) return false
    if (this.playing || this.preparing.getSnapshot()) return true
    const generation = ++this.generation
    try {
      if (this.playback && !await this.playback.requestStart()) return false
      if (this.disposed || generation !== this.generation) return false
      const at = this.clock.now()
      const manual = this.manual
      this.positionMode.set('time')
      if (manual || this.trying.getSnapshot() || at >= this.duration) {
        // Restore the timeline without cancelling the permission just granted
        // for this start. Explicit Back/Seek still pause through their own API.
        this.trying.set(false)
        this.clock.seek(at >= this.duration ? 0 : at)
        this.fold(this.clock.now())
      }
      if (this.disposed || generation !== this.generation) return false
      this.clock.error.set(undefined)
      if (this.bufferAt(this.clock.now(), this.clock.now())) return true
      return await this.resume(generation)
    } catch (error) {
      if (!this.disposed && generation === this.generation) { this.pause(); this.clock.error.set(error instanceof Error ? error : new Error(String(error))) }
      return false
    }
  }

  pause(): void {
    this.preparation?.abort(); this.preparation = undefined; this.preparing.set(false)
    this.waitingFor.set(undefined)
    this.generation++
    this.playback?.cancel()
    cancelAnimationFrame(this.frame)
    this.frame = 0
    this.clock.pause()
    this.setTime(this.clock.now())
  }

  seek(t: number): void {
    this.pause()
    this.positionMode.set('time')
    this.trying.set(false)
    this.clock.seek(t)
    this.fold(this.clock.now())
  }

  /** A step is an event boundary, not just a timestamp: zero-length neighbours stay individually selectable. */
  seekStep(sectionId: string, step: number, animationStep = 0): boolean {
    if (this.disposed) return false
    const target = this.events.findIndex(event => event.type === 'go' && event.data.section === sectionId && Number(event.data.step ?? 0) === step)
    if (target < 0) return false
    this.pause()
    this.trying.set(false)
    const event = this.events[target]!
    const offset = this.timings?.get(`${sectionId}\u0000${step}`)?.starts[animationStep] ?? 0
    this.clock.seek(event.t + offset)
    this.positionMode.set('step')
    this.fold(event.t + offset, offset ? undefined : target)
    return true
  }

  setRate(rate: number): void {
    this.clock.setRate(rate)
  }

  tryIt(): void {
    this.pause()
    if (this.trying.getSnapshot()) return
    this.trying.set(true)
    this.stepTime.set(undefined)
    this.animationTime.set(undefined)
  }

  back(): void {
    this.seek(this.clock.now())
  }

  dispose(): void {
    this.disposed = true
    this.preparation?.abort(); this.preparing.set(false)
    this.playback?.dispose()
    cancelAnimationFrame(this.frame)
    this.unsubscribe()
    this.clock.dispose()
    this.operations.clear()
  }

  private fold(t: number, boundary?: number): void {
    this.operations.clear()
    this.cursor.set(undefined)
    const last = boundary ?? Math.max(lastIndexAt(this.events, t), this.events.findIndex(e => e.type === 'go'))
    for (let i = 0; i <= last; i++) this.apply(this.events[i]!, i < last)
    this.applied = last
    this.setTime(t)
  }

  private setTime(t: number): void {
    this.time.set(t)
    const elapsed = this.manual || this.trying.getSnapshot() ? undefined : t - (this.reached[this.applied] ?? 0)
    this.stepTime.set(elapsed)
    const cursor = this.cursor.getSnapshot()
    const timing = cursor && this.timings?.get(`${cursor.sectionId}\u0000${cursor.step}`)
    if (!cursor || !timing || elapsed === undefined) {
      this.animationTime.set(elapsed)
      return
    }
    const index = Math.max(0, timing.starts.findLastIndex(start => start <= elapsed))
    if (index !== this.animationStep) {
      this.animationStep = index
      this.operations.replay({ type: 'go', data: { section: cursor.sectionId, step: cursor.step, animationStep: index } })
    }
    this.animationTime.set((elapsed - timing.starts[index]!) * timing.rate)
  }

  private apply(event: TimedEvent, seeking: boolean): void {
    // Replaying the script's page jump would overwrite the local stop the presenter just selected.
    if (event.type !== 'go' || !this.manual) this.operations.replay({ type: event.type, data: event.data }, seeking)
    if (event.type === 'go' && typeof event.data.section === 'string') {
      this.animationStep = Number(event.data.animationStep ?? 0)
      this.cursor.set({ sectionId: event.data.section, step: Number(event.data.step ?? 0) })
    }
  }

  advanceTo(t: number): void {
    this.positionMode.set('time')
    while (this.applied + 1 < this.events.length && this.events[this.applied + 1]!.t <= t) this.apply(this.events[++this.applied]!, false)
    this.setTime(t)
  }

  private loop(generation: number): void {
    cancelAnimationFrame(this.frame)
    const step = () => {
      if (generation !== this.generation || !this.clock.playing.getSnapshot()) { this.frame = 0; return }
      const before = this.time.getSnapshot(), now = this.clock.now()
      if (this.bufferAt(before, now)) { this.frame = 0; return }
      let nextPicture: TimedEvent | undefined
      for (let i = this.applied + 1; i < this.events.length && this.events[i]!.t <= now; i++) {
        if (this.events[i]!.type === 'go') { nextPicture = this.events[i]; break }
      }
      if (nextPicture && this.preparePicture) {
        this.clock.pause(); this.clock.seek(nextPicture.t); this.advanceTo(nextPicture.t)
        this.frame = 0
        void this.resume(generation)
        return
      }
      this.clock.tick()
      this.advanceTo(this.clock.now())
      this.frame = generation === this.generation && this.clock.playing.getSnapshot() ? requestAnimationFrame(step) : 0
    }
    this.frame = requestAnimationFrame(step)
  }

  /** Never let an estimated missing interval run silently in the author playback. */
  private bufferAt(from: number, to: number): boolean {
    if (!this.production) return false
    const missing = this.track.utterances.find(unit => unit.unsaid && unit.t + unit.d > from && unit.t <= to)
    if (!missing) return false
    const at = Math.max(from, missing.t)
    this.pause(); this.clock.seek(at); this.advanceTo(at); this.waitingFor.set(missing.id)
    return true
  }
}
