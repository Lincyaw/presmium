import { existsSync, statSync, watch } from 'node:fs'
import type { FSWatcher } from 'node:fs'
import { basename, dirname, join } from 'node:path'
import type { Compilation, Compiler } from '@lincyaw/compiler'
import { errorMessage } from '@lincyaw/kernel'
import type { Logger } from '@lincyaw/kernel'

/** One document of the workspace server: its compiler, the latest compilation, and recompiling when a file it read changes. */
export class CompileSession {
  readonly dir: string
  readonly compiler: Compiler
  #latest?: Compilation
  #first?: Promise<Compilation>
  #running: Promise<unknown> = Promise.resolve()
  #queued?: Promise<Compilation>
  readonly #listeners = new Set<(compilation: Compilation, changed: string[]) => void | Promise<void>>()
  readonly #failures = new Set<(error: unknown) => void>()
  #changedFiles = new Set<string>()
  readonly #watchers = new Map<string, FSWatcher>()
  #relevant = new Map<string, Set<string>>()
  #timer?: NodeJS.Timeout
  #closed = false
  #compiling = false
  #version = 0
  #controller?: AbortController
  readonly #observed = new Map<string, number>()
  readonly #log: Logger

  constructor(dir: string, compiler: Compiler, log: Logger) {
    this.dir = dir
    this.compiler = compiler
    this.#log = log
  }

  ready(): Promise<Compilation> {
    if (this.#latest) return Promise.resolve(this.#latest)
    if (!this.#first) {
      const first = this.recompile()
      // Deduplicate concurrent opens only. A settled promise would pin the original
      // compilation even after many subsequent revisions replaced #latest.
      const release = () => {
        if (this.#first === first) this.#first = undefined
      }
      void first.then(release, release)
      this.#first = first
    }
    return this.#first
  }

  get latest(): Compilation | undefined {
    return this.#latest
  }

  /**
   * The workspace's documents changed (one appeared, left or moved to or from the trash): compiles again when the
   * latest compilation named a document no workspace document had, as a reference target or a synced block's source.
   * A file watch cannot see those, since the document's file was not known.
   */
  documentsChanged(): void {
    if (this.#closed || !this.#latest?.inputs.documents.length) return
    this.#version++
    this.#controller?.abort()
    if (!this.#compiling) this.#schedule()
  }

  onCompile(listener: (compilation: Compilation, changed: string[]) => void | Promise<void>): () => void {
    this.#listeners.add(listener)
    return () => this.#listeners.delete(listener)
  }

  onFailure(listener: (error: unknown) => void): () => void {
    this.#failures.add(listener)
    return () => { this.#failures.delete(listener) }
  }

  recompile(): Promise<Compilation> {
    if (this.#queued) return this.#queued
    const next = this.#running.then(async () => {
      this.#queued = undefined
      this.#compiling = true
      try {
        let compilation: Compilation | undefined
        const changed = new Set<string>()
        let version: number
        do {
          version = this.#version
          for (const file of this.#changedFiles) changed.add(file)
          this.#changedFiles.clear()
          const started = Date.now()
          this.#log.info(`[compile] document=${JSON.stringify(this.dir || '.')} state=started changed=${changed.size}`)
          const controller = this.#controller = new AbortController()
          try {
            compilation = await this.compiler.compile({ signal: controller.signal })
          } catch (error) {
            if (!this.#closed && controller.signal.aborted && version !== this.#version) continue
            throw error
          }
          this.#watch(compilation, started)
          this.#log.info(`[compile] document=${JSON.stringify(this.dir || '.')} state=compiled elapsedMs=${Date.now() - started} sections=${compilation.doc.sections.length} diagnostics=${compilation.doc.diagnostics.length}`)
        } while (!this.#closed && version !== this.#version)
        if (!compilation) throw new Error('the compilation did not complete')
        if (this.#closed) return compilation
        this.#latest = compilation
        for (const listener of this.#listeners) {
          try {
            await listener(compilation, [...changed])
          } catch (error) {
            this.#log.error(`after compiling ${this.dir || '.'}: ${errorMessage(error)}`)
          }
        }
        return compilation
      } finally {
        this.#controller = undefined
        this.#compiling = false
        if (!this.#closed && this.#changedFiles.size > 0) this.#schedule()
      }
    })
    this.#queued = next
    this.#running = next.catch((error: unknown) => {
      if (!this.#closed) {
        this.#log.error(`compiling ${this.dir || '.'} failed: ${errorMessage(error)}`)
        for (const listener of this.#failures) listener(error)
      }
    })
    return next
  }

  close(): void {
    this.#closed = true
    this.#controller?.abort()
    clearTimeout(this.#timer)
    for (const watcher of this.#watchers.values()) watcher.close()
    this.#watchers.clear()
    this.#listeners.clear()
    this.#failures.clear()
  }

  #watch(compilation: Compilation, started: number): void {
    if (this.#closed) return
    const files = new Set([...compilation.sourceFiles, ...compilation.inputs.files])
    const next = new Map<string, Set<string>>()
    for (const file of files) {
      let dir = dirname(file)
      let name = basename(file)
      while (!existsSync(dir) && dirname(dir) !== dir) {
        name = basename(dir)
        dir = dirname(dir)
      }
      next.set(dir, (next.get(dir) ?? new Set<string>()).add(name))
    }
    this.#relevant = next
    for (const [dir, watcher] of this.#watchers) {
      if (next.has(dir)) continue
      watcher.close()
      this.#watchers.delete(dir)
    }
    for (const dir of next.keys()) {
      if (this.#watchers.has(dir)) continue
      const failed = (error: unknown) => {
        if (this.#closed) return
        const failure = new Error(`cannot watch ${dir}: ${errorMessage(error)}`)
        this.#log.error(failure.message)
        for (const listener of this.#failures) listener(failure)
      }
      try {
        const watcher = watch(dir, (_event, name) => {
          if (name && this.#relevant.get(dir)?.has(basename(name))) this.#changed(join(dir, name))
        })
        this.#watchers.set(dir, watcher)
        watcher.on('error', (error) => {
          watcher.close()
          if (this.#watchers.get(dir) === watcher) this.#watchers.delete(dir)
          failed(error)
        })
      } catch (error) {
        failed(error)
      }
    }
    const modified = [...files].filter((file) => {
      const time = statSync(file, { throwIfNoEntry: false })?.mtimeMs ?? 0
      const changed = time >= started - 20 && time <= Date.now() && this.#observed.get(file) !== time
      this.#observed.set(file, time)
      return changed
    })
    for (const file of this.#observed.keys()) if (!files.has(file)) this.#observed.delete(file)
    for (const file of modified) this.#changed(file)
  }

  #changed(file: string): void {
    if (this.#closed) return
    this.#changedFiles.add(file)
    this.#observed.set(file, statSync(file, { throwIfNoEntry: false })?.mtimeMs ?? 0)
    this.#version++
    this.#controller?.abort()
    if (!this.#compiling) this.#schedule()
  }

  #schedule(): void {
    clearTimeout(this.#timer)
    this.#timer = setTimeout(() => void this.recompile().catch(() => undefined), 10)
  }
}
