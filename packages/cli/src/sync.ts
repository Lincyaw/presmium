import { randomUUID } from 'node:crypto'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, watch, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, dirname, extname, join, resolve, sep } from 'node:path'
import { parseArgs } from 'node:util'
import { Compiler, exportDocument, resolveEntry } from '@lincyaw/compiler'
import { errorMessage, isRecord } from '@lincyaw/kernel'
import { isInside } from '@lincyaw/kernel/node'
import { DocumentFileError, readDocumentFile } from './document-file.ts'
import { texFragment } from './latex.ts'
import { CLI_MESSAGES, systemLocale } from './messages.ts'

const CONFIG = 'presmium.sync.json'
const t = CLI_MESSAGES[systemLocale()]
const messages = t.sync

function invalid(detail: string): never {
  throw new Error(messages.invalid + ' (' + CONFIG + '): ' + detail)
}

// The destination is chosen by the operator. The manifest only selects flat filenames and source IDs.
function plan(entry: string) {
  const { document: doc, text } = readDocumentFile(entry)
  const raw = readFileSync(join(dirname(entry), CONFIG), 'utf8')
  const config: unknown = JSON.parse(raw)
  if (!isRecord(config) || !isRecord(config.files) || !Object.keys(config.files).length) invalid('files')
  const labels = new Map<string, string>()
  if (config.references !== undefined) {
    if (!isRecord(config.references)) invalid('references')
    for (const [id, label] of Object.entries(config.references)) {
      if (typeof label !== 'string' || !/^[\w:.-]+$/.test(label) || !(doc.blocks[id] || doc.sections[id])) invalid(id)
      labels.set(id, label)
    }
  }
  const outputs = new Map<string, Buffer>()
  const figures = new Map<string, string>()
  const names = new Set<string>()
  for (const [file, source] of Object.entries(config.files)) {
    if (!/^[\w-][\w.-]*\.(tex|svg|pdf)$/.test(file) || names.has(file.toLowerCase()) || !isRecord(source) || Object.keys(source).length !== 1) invalid(file)
    names.add(file.toLowerCase())
    const [kind, id] = Object.entries(source)[0]!
    if (typeof id !== 'string' || !id) invalid(file)
    if (kind === 'figure' && !file.endsWith('.tex') && /^[\p{L}\p{N}_.-]+$/u.test(id)) {
      figures.set(file, id + extname(file))
    } else if (file.endsWith('.tex') && (kind === 'heading' || kind === 'node' || kind === 'block' || kind === 'rows')) {
      let body: string
      try { body = texFragment(doc, kind, id, labels) }
      catch (error) { invalid(file + ' / ' + errorMessage(error)) }
      outputs.set(file, Buffer.from(body + '\n'))
    } else invalid(file)
  }
  // A paragraph edit should not launch a browser again. File edits separately invalidate this cache.
  const components = Object.values(doc.blocks).filter(block => block.type === 'component')
  const key = JSON.stringify([Array.from(figures), components, doc.definitions, doc.assets, doc.steps, doc.metadata, doc.sections])
  return { raw, text, outputs, figures, key }
}

async function render(entry: string, bundled: string, figures: Map<string, string>, signal: AbortSignal) {
  const compilation = await new Compiler(entry, { bundled }).compile()
  // A document may be web-only. Enable slides for this temporary print job only.
  const { doc } = compilation
  const config = { ...doc.config, renderers: { slides: doc.config.renderers.slides ?? {} } }
  const print = { ...compilation, doc: { ...doc, config } }
  const outDir = mkdtempSync(join(tmpdir(), 'presmium-figures-'))
  try {
    const figurePdfs = [...figures.values()].filter(file => file.endsWith('.pdf'))
    const { files } = await exportDocument(print, 'svg', { outDir, signal, options: { figurePdfs } })
    const result = new Map<string, Buffer>()
    for (const [name, file] of figures) {
      if (!files.includes(file)) throw new Error(messages.missing + ': ' + file)
      result.set(name, readFileSync(join(outDir, file)))
    }
    return result
  } finally {
    rmSync(outDir, { recursive: true, force: true })
  }
}

// Chromium timestamps otherwise make an unchanged PDF look different on every launch.
function same(file: string, a: Buffer, b: Buffer) {
  if (a.equals(b)) return true
  const withoutDates = (pdf: Buffer) => pdf.toString('latin1').replace(/\/(CreationDate|ModDate) \(D:[^)]+\)/g, '')
  return file.endsWith('.pdf') && withoutDates(a) === withoutDates(b)
}

function publish(out: string, outputs: Map<string, Buffer>) {
  mkdirSync(out, { recursive: true })
  const staged = new Map<string, string>()
  try {
    for (const [name, data] of outputs) {
      const file = join(out, name)
      if (existsSync(file) && same(file, data, readFileSync(file))) continue
      const temporary = file + '.' + randomUUID() + '.tmp'
      staged.set(file, temporary)
      writeFileSync(temporary, data, { flag: 'wx' })
    }
    for (const [file, temporary] of staged) renameSync(temporary, file)
    return [...staged.keys()].map(file => basename(file))
  } finally {
    for (const temporary of staged.values()) rmSync(temporary, { force: true })
  }
}

async function sync(entry: string, out: string, bundled: string, live: boolean) {
  const dir = dirname(entry)
  const config = join(dir, CONFIG)
  const controller = new AbortController()
  const { signal } = controller
  const stop = () => controller.abort()
  let cache: { key: string, files: Map<string, Buffer> } | undefined
  let revision = 0
  let assets = 0
  let wake: (() => void) | undefined
  const watcher = live ? watch(dir, { recursive: true }, (_, path) => {
    if (!path || path.split(sep).some(part => ['node_modules', '.presmium', '.git', 'dist'].includes(part))) return
    const file = resolve(dir, path)
    if (file !== entry && file !== config) {
      if (isInside(file, out) || !/\.(?:[cm]?[jt]sx?|css|json|svg|png|jpe?g|webp|woff2?)$/i.test(file)) return
      assets++
    }
    revision++
    wake?.()
  }) : undefined
  process.once('SIGINT', stop)
  process.once('SIGTERM', stop)
  signal.addEventListener('abort', () => wake?.(), { once: true })
  try {
    if (live) console.log(messages.watching, dir, '→', out)
    while (!signal.aborted) {
      const start = revision
      try {
        const { raw, text, outputs, figures, key } = plan(entry)
        const stamp = assets + ':' + key
        if (figures.size) {
          if (cache?.key !== stamp) cache = { key: stamp, files: await render(entry, bundled, figures, signal) }
          for (const [file, data] of cache.files) outputs.set(file, data)
        }
        if (signal.aborted) break
        if (start === revision) {
          if (readFileSync(entry, 'utf8') !== text || readFileSync(config, 'utf8') !== raw) {
            if (!live) throw new Error(t.documentChanged)
            revision++
          } else {
            const files = publish(out, outputs)
            console.log(files.length ? messages.saved + ' ' + files.join(', ') : messages.unchanged)
          }
        }
      } catch (error) {
        if (signal.aborted) break
        if (!live) throw error
        report(error)
      }
      if (!live || signal.aborted) break
      if (revision === start) await new Promise<void>(resolve => { wake = resolve })
      wake = undefined
      if (!signal.aborted) await new Promise(resolve => setTimeout(resolve, 200))
    }
  } finally {
    watcher?.close()
    process.off('SIGINT', stop)
    process.off('SIGTERM', stop)
  }
}

function report(error: unknown) {
  console.error('presmium sync: ' + (error instanceof DocumentFileError ? t.documentInvalid(error.detail) : errorMessage(error)))
}

export async function runSync(args: string[], bundled: string): Promise<number> {
  try {
    const { positionals, values } = parseArgs({ args, allowPositionals: true, options: {
      out: { type: 'string' }, watch: { type: 'boolean' }, help: { type: 'boolean', short: 'h' },
    } })
    if (values.help) { console.log(messages.help); return 0 }
    if (positionals.length > 1 || !values.out) throw new Error(messages.help)
    const entry = resolveEntry(positionals[0] ?? '.')
    if (!existsSync(entry)) throw new Error(t.notFound(entry))
    const out = resolve(values.out)
    if (isInside(entry, out)) throw new Error(messages.help)
    await sync(entry, out, bundled, !!values.watch)
    return 0
  } catch (error) {
    report(error)
    return 2
  }
}
