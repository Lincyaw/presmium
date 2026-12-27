import { CONTENT_ID, mediaAssets } from '../../packages/addon-content/src/domain/index.ts'
import type { PresmiumDocument } from '@lincyaw/kernel'
import { assetPath } from './workspace.ts'
import type { Session } from './session.ts'

export interface Payload {
  doc: PresmiumDocument
  directory: string
  revision: string
  assets: Map<string, Blob>
  modules: Map<string, string>
}

export function dependency(from: string, name: string) {
  if (!name.startsWith('.')) return name
  const parts = from.split('/').slice(0, -1)
  for (const part of name.split('/')) {
    if (part === '..') {
      if (!parts.length) throw Error('path')
      parts.pop()
    } else if (part && part !== '.') parts.push(part)
  }
  return parts.join('/')
}

export const canonical = (path: string) => assetPath('index.pmd', path)
const codePath = /\.(?:[cm]?[jt]sx?|css)$/

// Build a closed module graph before crossing the sandbox boundary. A frame never
// receives a directory handle or a general-purpose connection to the repository.
async function collect(session: Session, paths: string[]) {
  const modules = new Map<string, string>()
  if (!paths.length) return modules
  const [{ transform }, { parse }] = await Promise.all([import('sucrase'), import('es-module-lexer/js')])
  async function visit(path: string): Promise<void> {
    if (modules.has(path) || !codePath.test(path) || modules.size >= 128) return
    modules.set(path, '')
    try {
      const file = await session.workspace?.read(assetPath(session.draft.path, path))
      if (!file || file.size > 2_000_000) return
      const source = await file.text()
      if (path.endsWith('.css')) { modules.set(path, source); return }
      const { code } = transform(source, {
        transforms: ['typescript', .../x$/.test(path) ? ['jsx' as const] : []],
        production: true, jsxRuntime: 'automatic', filePath: path,
      })
      modules.set(path, code)
      for (const { n } of parse(code)[0]) if (n?.startsWith('.')) await visit(dependency(path, n))
    } catch { /* A missing dependency affects only the definitions that import it. */ }
  }
  await Promise.all(paths.map(visit))
  return modules
}

export function project(session: Session, doc: PresmiumDocument, trusted: boolean) {
  const paths = new Set<string>()
  for (const { implementation } of Object.values(doc.definitions)) {
    if (trusted && implementation.type === 'file') {
      try { paths.add(canonical(implementation.path)) } catch { /* Outside this document. */ }
    }
  }
  return collect(session, [...paths])
}

export async function media(session: Session, doc: PresmiumDocument) {
  const assets = new Map<string, Blob>()
  const locations = new Set(Object.values(doc.assets).filter(asset => asset.kind !== 'file').map(asset => asset.location))
  for (const definition of Object.values(doc.definitions)) {
    const files = definition.data?.assets
    if (files && typeof files === 'object') for (const file of Object.values(files)) if (typeof file === 'string') locations.add(file)
  }
  const mediaBlocks = new Set<string>()
  const addMedia = (parameters: Record<string, unknown>) => {
    for (const file of Object.values(mediaAssets(parameters))) locations.add(file)
  }
  for (const block of Object.values(doc.blocks)) {
    if (block.type !== 'component') continue
    const implementation = doc.definitions[block.definitionId]?.implementation
    if (implementation?.type !== 'plugin' || implementation.plugin !== CONTENT_ID || implementation.name !== 'PmMedia') continue
    mediaBlocks.add(block.id)
    addMedia(block.parameters)
  }
  // Every inherited file occurs once in the base parameters or a step override.
  for (const step of Object.values(doc.steps)) for (const visual of step.visuals)
    if (visual.parameters && mediaBlocks.has(visual.blockId)) addMedia(visual.parameters)
  for (const location of locations) {
    try {
      const path = assetPath(session.draft.path, location)
      const file = session.draft.additions.get(path) ?? await session.workspace?.read(path)
      if (file) assets.set(location, location.endsWith('.vtt') ? file.slice(0, file.size, 'text/vtt') : file)
    } catch { /* Leave unavailable assets unresolved. */ }
  }
  return assets
}
