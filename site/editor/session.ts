import JSZip from 'jszip'
import { assetPath, parse, serialize } from './workspace.ts'
import type { Workspace, Files } from './workspace.ts'
import type { Draft } from './drafts.ts'

export async function openDocument(workspace: Workspace, path: string, drafts: Draft[], prompt: string) {
  const original = await (await workspace.read(path)).text()
  const source = workspace.example ? 'example:fourier' : JSON.stringify([workspace.name, workspace.branch, path])
  const found = drafts.find(item => item.source === source && item.original === original)
  const draft = found && confirm(prompt) ? found : {
    id: crypto.randomUUID(), original, source, path, document: parse(original), additions: new Map(), updated: 0,
  }
  return new Session(draft, workspace)
}

export class Session {
  workspace?: Workspace
  draft: Draft
  urls = new Map<string, string>()
  closed = false
  constructor(draft: Draft, workspace?: Workspace) {
    this.draft = draft
    this.workspace = workspace
  }

  close() {
    this.closed = true
    for (const url of this.urls.values()) URL.revokeObjectURL(url)
    this.urls.clear()
  }

  resolve = async (location: string) => {
    try {
      const path = assetPath(this.draft.path, location)
      if (this.urls.has(path)) return this.urls.get(path)!
      const blob = this.draft.additions.get(path) ?? await this.workspace?.read(path)
      if (!blob || this.closed) return ''
      if (!this.urls.has(path)) this.urls.set(path, URL.createObjectURL(blob))
      return this.urls.get(path)!
    } catch { return '' }
  }

  upload = async (file: File, signal: AbortSignal) => {
    signal.throwIfAborted()
    const extension = file.name.match(/\.[a-z0-9]{1,8}$/i)?.[0] ?? ''
    const location = 'assets/' + crypto.randomUUID() + extension
    this.draft.additions.set(assetPath(this.draft.path, location), file)
    return location
  }

  files(text: string): Files {
    const { path, additions, document } = this.draft
    const files: Files = new Map([[path, new Blob([text], { type: 'application/json' })]])
    for (const asset of Object.values(document.assets)) {
      if (!additions.size || /^(?:[\w+.-]+:|\/|\.\.\/)/.test(asset.location)) continue
      const key = assetPath(path, asset.location)
      const blob = additions.get(key)
      if (blob) files.set(key, blob)
    }
    return files
  }

  async download() {
    const files = this.files(serialize(this.draft.document))
    const zip = this.workspace?.archive ?? new JSZip()
    const link = document.createElement('a')
    if (this.workspace?.archive || files.size > 1) {
      for (const [path, file] of files) zip.file(path, file)
      link.href = URL.createObjectURL(await zip.generateAsync({ type: 'blob' }))
      link.download = this.workspace?.archive ? this.workspace.name : 'presmium.zip'
    } else {
      link.href = URL.createObjectURL(files.get(this.draft.path)!)
      link.download = 'index.pmd'
    }
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 30000)
  }
}
