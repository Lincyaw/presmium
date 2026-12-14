import { createDocumentPage, validateDocument } from '@lincyaw/kernel'
import type { PresmiumDocument } from '@lincyaw/kernel'
import JSZip from 'jszip'

export type Files = Map<string, Blob>
export interface Workspace {
  name: string
  paths: string[]
  read(path: string): Promise<Blob>
  save?(path: string, original: string, files: Files, message: string): Promise<void>
  branch?: string
  archive?: JSZip
  singleFile?: boolean
  example?: boolean
}

export function blank(title: string, lang: string) {
  return createDocumentPage({
    schemaVersion: 2, id: crypto.randomUUID(), placement: { parent: null, rank: 'a0' },
    metadata: { title, lang, renderers: { web: {}, slides: {} } },
    sectionOrder: [], sections: {}, blocks: {}, steps: {}, narrations: {}, definitions: {}, assets: {},
    production: { defaults: {}, stepOverrides: {}, mediaClips: [] },
  }, null, title, () => crypto.randomUUID()).document
}

export function parse(text: string) {
  let value: unknown
  try { value = JSON.parse(text) } catch { throw Error('invalid') }
  const result = validateDocument(value)
  if (!result.document) throw Error('invalid')
  return result.document
}

export function serialize(doc: PresmiumDocument) {
  const text = JSON.stringify(doc, null, 2) + '\n'
  parse(text)
  return text
}

// A document can only address files below its own directory.
export function assetPath(entry: string, location: string) {
  const relative = location.replace(/^\.\//, '')
  if (!relative || relative.includes('\\') || relative.includes(':') ||
      relative.split('/').some(part => !part || part === '..' || part === '.')) throw Error('asset')
  return entry.slice(0, entry.lastIndexOf('/') + 1) + relative
}

export const documents = (paths: string[]) => paths.filter(path => /(^|\/)index\.pmd$/.test(path)
  && !path.split('/').some(part => ['.git', 'node_modules', 'dist', '.presmium', '..', '.'].includes(part))).sort()

export async function archive(file: File): Promise<Workspace> {
  const zip = await JSZip.loadAsync(file)
  return {
    name: file.name, archive: zip, paths: documents(Object.keys(zip.files)),
    async read(path) {
      const item = zip.file(path)
      if (!item) throw Error('asset')
      return item.async('blob')
    },
  }
}

type Picker = Window & {
  showDirectoryPicker?(options: { mode: 'readwrite' }): Promise<FileSystemDirectoryHandle>
  showOpenFilePicker?(options: { types: { accept: Record<string, string[]> }[] }): Promise<FileSystemFileHandle[]>
}
export const picker: Picker = window

async function walk(directory: FileSystemDirectoryHandle, paths: string[], prefix = '') {
  for await (const item of directory.values()) {
    if (item.kind === 'file') {
      if (item.name === 'index.pmd') paths.push(prefix + item.name)
    } else if (!item.name.startsWith('.') && !['node_modules', 'dist'].includes(item.name)) {
      await walk(await directory.getDirectoryHandle(item.name), paths, prefix + item.name + '/')
    }
  }
}

async function write(handle: FileSystemFileHandle, data: Blob, expected: string) {
  const stream = await handle.createWritable({ mode: 'exclusive' } as FileSystemCreateWritableOptions)
  try {
    if (await (await handle.getFile()).text() !== expected) throw Error('conflict')
    await stream.write(data)
    await stream.close()
  } catch (error) {
    await stream.abort().catch(() => {})
    throw error
  }
}

export async function localFile(): Promise<Workspace> {
  const [handle] = await picker.showOpenFilePicker!({ types: [{ accept: { 'application/json': ['.pmd'] } }] })
  if (!handle) throw Error('invalid')
  return {
    name: handle.name, singleFile: true, paths: [handle.name], read: () => handle.getFile(),
    save: (path, original, files) => write(handle, files.get(path)!, original),
  }
}

export async function folder(): Promise<Workspace> {
  const root = await picker.showDirectoryPicker!({ mode: 'readwrite' })
  const paths: string[] = []
  await walk(root, paths)
  async function resolve(path: string, create = false) {
    const parts = path.split('/'), name = parts.pop()!
    let directory = root
    for (const part of parts) directory = await directory.getDirectoryHandle(part, { create })
    return directory.getFileHandle(name, { create })
  }
  return {
    name: root.name, paths: paths.sort(),
    async read(path) { return (await resolve(path)).getFile() },
    async save(path, original, files) {
      const entry = await resolve(path)
      if (await (await entry.getFile()).text() !== original) throw Error('conflict')
      for (const [key, blob] of files) {
        if (key === path) continue
        const handle = await resolve(key, true)
        const existing = await handle.getFile()
        if (existing.size && await base64(existing) === await base64(blob)) continue
        await write(handle, blob, '')
      }
      await write(entry, files.get(path)!, original)
    },
  }
}

export function base64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result).split(',')[1]!)
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}
