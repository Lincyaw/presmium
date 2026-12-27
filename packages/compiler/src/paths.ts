import { existsSync, statSync } from 'node:fs'
import { basename, isAbsolute, join, relative, resolve, sep } from 'node:path'
import { DOCUMENT_ENTRY, irBlocks } from '@lincyaw/kernel'
import type { IRDocument, SourcePos } from '@lincyaw/kernel'
import { isInside } from '@lincyaw/kernel/node'

export const DECK_ENTRY = DOCUMENT_ENTRY

export function resolveEntry(deck: string): string {
  const path = resolve(deck)
  const entry = existsSync(path) && statSync(path).isDirectory() ? join(path, DECK_ENTRY) : path
  if (basename(entry) !== DECK_ENTRY) throw new Error(`The document entry is ${DECK_ENTRY}; migrate the old source before compiling.`)
  return entry
}

/** The deck's directory of generated files: renderer work directories, staged files, caches. */
export const WORK_DIR = '.presmium'

function relativePath(from: string, path: string): string {
  return relative(from, path).split(sep).join('/') || '.'
}

export function portable(value: unknown, from: string, root: string): unknown {
  if (typeof value === 'string') return isAbsolute(value) && isInside(value, root) ? relativePath(from, value) : value
  if (Array.isArray(value)) return value.map(item => portable(item, from, root))
  if (value !== null && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, portable(item, from, root)]))
  return value
}

export function relativeIR(doc: IRDocument, deckDir: string, workspaceRoot: string): IRDocument {
  const copy = structuredClone(doc)
  delete copy.componentTemplates
  const source = (pos: SourcePos) => {
    if (isAbsolute(pos.file)) pos.file = relativePath(deckDir, pos.file)
  }
  if (isAbsolute(copy.meta.entry)) copy.meta.entry = relativePath(deckDir, copy.meta.entry)
  copy.config.presmium = portable(copy.config.presmium, deckDir, workspaceRoot) as IRDocument['config']['presmium']
  for (const section of copy.sections) {
    source(section.source)
    if (section.config) section.config = portable(section.config, deckDir, workspaceRoot) as typeof section.config
    for (const block of irBlocks(section.blocks)) {
      source(block.source)
      if (block.node.type === 'component' && block.node.definition && isAbsolute(block.node.definition.file))
        block.node.definition.file = relativePath(deckDir, block.node.definition.file)
    }
  }
  for (const finding of copy.diagnostics) {
    if (finding.source) source(finding.source as SourcePos)
  }
  return copy
}
