import { createHash } from 'node:crypto'
import { statSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { irBlocks, mapHtmlUrls, NON_FILE_URL, publishedUrl, withPublishedAssets } from '@lincyaw/kernel'
import type { ComponentTemplate, DocumentLink, IRBlock, IRDocument, IRSection, LocalAsset, MdastNode, RenderContext, SourcePos } from '@lincyaw/kernel'
import { copyPublished, fileVersion } from '@lincyaw/kernel/node'
import katex from 'katex'
import type { AppConfig } from '../domain/index.ts'
import type { ImageEncoder } from './images.ts'

export const MEDIA = 'media'

/** The IR revision of an IR written as JSON. */
export function irRevisionOfJson(json: string): string {
  return createHash('sha256').update(json).digest('hex').slice(0, 16)
}

const LINKED = new Set(['image', 'link', 'definition', 'card'])

interface Asset extends LocalAsset {
  version: string
}

const assets = new Map<string, Asset>()

function localAsset(ctx: RenderContext, source: SourcePos, url: string): Asset | undefined {
  const key = `${source.file}\0${url}`
  const known = assets.get(key)
  const now = known && statSync(known.file, { bigint: true, throwIfNoEntry: false })
  if (known && now && fileVersion(now) === known.version) return known
  const found = ctx.localAsset(source, url)
  const stat = found && statSync(found.file, { bigint: true, throwIfNoEntry: false })
  if (!found || !stat) {
    assets.delete(key)
    return undefined
  }
  const asset = { ...found, version: fileVersion(stat), directory: found.directory ?? stat.isDirectory() }
  if (asset.directory) assets.delete(key)
  else assets.set(key, asset)
  return asset
}

const rendered = new Map<string, string>()
const PUBLICATION_CACHE_BYTES = 16 << 20

function renderMath(tex: string, display: boolean): string {
  const key = `${display ? 'D' : 'I'}${tex}`
  let html = rendered.get(key)
  if (html === undefined) {
    html = katex.renderToString(tex, { displayMode: display, throwOnError: false })
    rendered.set(key, html)
  }
  return html
}

export type DocumentPage = (link: DocumentLink) => string | undefined

export class PublicationCache {
  readonly #sections = new Map<string, { key: string, section: IRSection, bytes: number }>()
  #bytes = 0

  lookup(section: IRSection): { key: string, section?: IRSection } {
    const key = JSON.stringify(section)
    const known = this.#sections.get(section.id)
    return { key, ...known?.key === key ? { section: known.section } : {} }
  }

  store(original: IRSection, key: string, section: IRSection): void {
    const old = this.#sections.get(original.id)
    if (old) this.#bytes -= old.bytes
    this.#sections.delete(original.id)
    // Local files and raw HTML can change independently of the IR. Revisit them.
    const local = (node: MdastNode): boolean => node.type === 'html'
      || (LINKED.has(node.type) && typeof node.url === 'string' && !NON_FILE_URL.test(node.url))
      || Boolean(node.children?.some(local))
    for (const block of irBlocks(original.blocks)) {
      if (block.node.type === 'markdown' && local(block.node.mdast)) return
      if (block.node.type === 'component' && (Object.keys(block.node.assets ?? {}).length || (block.node.fallback && local(block.node.fallback)))) return
      if (block.stepStates?.some(state => Object.keys(state.assets ?? {}).length)) return
    }
    const bytes = (key.length + JSON.stringify(section).length) * 2
    if (bytes > PUBLICATION_CACHE_BYTES) return
    this.#sections.set(original.id, { key, section, bytes })
    this.#bytes += bytes
    while (this.#bytes > PUBLICATION_CACHE_BYTES || this.#sections.size > 2048) {
      const first = this.#sections.keys().next().value!
      this.#bytes -= this.#sections.get(first)!.bytes
      this.#sections.delete(first)
    }
  }

  prune(ids: Set<string>): void {
    for (const [id, entry] of this.#sections) {
      if (ids.has(id)) continue
      this.#sections.delete(id)
      this.#bytes -= entry.bytes
    }
  }
}

export interface PublishOptions {
  /** Where a link to another document of the site leads. */
  documentPage?: DocumentPage
  /** The sections published before, kept by a server that publishes the document again on each change. */
  cache?: PublicationCache
  /** Encodes the raster images a build publishes (none while a server previews the document). */
  images?: ImageEncoder
}

export function publishedDocument(doc: IRDocument, ctx: RenderContext, publicDir: string, base: string, { documentPage, cache, images }: PublishOptions = {}): IRDocument {
  const { deckDir } = ctx
  const copy: IRDocument = structuredClone(cache ? { ...doc, sections: [] } : doc)
  delete copy.componentTemplates
  const media = join(publicDir, MEDIA)
  const relative = (pos: { file: string }) => {
    pos.file = ctx.portable(pos.file, deckDir) as string
  }
  const publish = (url: string, source: SourcePos): string | undefined => {
    const linked = documentPage && ctx.documentLink?.(source, url)
    if (linked) return documentPage(linked)
    const asset = localAsset(ctx, source, url)
    if (!asset) return undefined
    const published = images ? images.publish(asset, media) : asset
    if (!images) copyPublished(asset, media)
    return publishedUrl(published, url, { prefix: `${base}${MEDIA}/` })
  }
  const mdast = (node: MdastNode, source: SourcePos) => {
    if (LINKED.has(node.type) && typeof node.url === 'string') node.url = publish(node.url, source) ?? node.url
    if (node.type === 'html' && typeof node.value === 'string') node.value = mapHtmlUrls(node.value, url => publish(url, source))
    if ((node.type === 'math' || node.type === 'inlineMath') && typeof node.value === 'string') node.html = renderMath(node.value, node.type === 'math')
    node.children?.forEach(child => mdast(child, source))
  }
  const block = (b: IRBlock) => {
    const { node, source } = b
    if (node.type === 'markdown') mdast(node.mdast, source)
    if (node.type === 'component') {
      if (node.fallback) mdast(node.fallback, source)
      for (const state of b.stepStates ?? []) {
        if (!state.parameters) continue
        // Plugins can declare state-only resources. Other components inherit
        // their declared asset paths, resolved against the current parameters.
        const assets = state.assets ?? Object.fromEntries(Object.entries(node.assets ?? {}).flatMap(([path, original]) => {
          const at = (props: Record<string, unknown>) => path.split('.').reduce<unknown>((current, key) => current && typeof current === 'object' ? (current as Record<string, unknown>)[key] : undefined, props)
          const value = at(state.parameters!)
          return typeof value === 'string' ? [[path, value !== at(node.props) ? value : original]] : []
        }))
        state.parameters = withPublishedAssets({ ...node, props: state.parameters, assets }, url => publish(url, source)).props
      }
      node.props = withPublishedAssets(node, url => publish(url, source)).props
    }
  }
  const cover = typeof doc.meta.cover === 'string' ? publishedCover(ctx, resolve(deckDir, doc.meta.entry), doc.meta.cover, publicDir, base, images) : undefined
  if (cover) copy.meta.cover = cover
  else delete copy.meta.cover
  copy.meta.entry = ctx.portable(copy.meta.entry, deckDir) as string
  copy.config.presmium = ctx.portable(copy.config.presmium, deckDir) as IRDocument['config']['presmium']
  for (const original of cache ? doc.sections : copy.sections) {
    const known = cache?.lookup(original)
    if (known?.section) {
      copy.sections.push(known.section)
      continue
    }
    const section = cache ? structuredClone(original) : original
    relative(section.source)
    if (section.config) section.config = ctx.portable(section.config, deckDir) as typeof section.config
    for (const b of irBlocks(section.blocks)) block(b)
    for (const b of irBlocks(section.blocks)) relative(b.source)
    if (cache) {
      copy.sections.push(section)
      cache.store(original, known!.key, section)
    }
  }
  cache?.prune(new Set(doc.sections.map(section => section.id)))
  for (const finding of copy.diagnostics) {
    if (finding.source) relative(finding.source)
  }
  return copy
}

/**
 * A document's cover, at `location` relative to its `entry` file, published with its files: its URL, or none when the
 * file cannot be read.
 */
export function publishedCover(ctx: RenderContext, entry: string, location: string, publicDir: string, base: string, images?: ImageEncoder): string | undefined {
  const asset = localAsset(ctx, { file: entry, line: 1 }, location)
  if (!asset || asset.directory) return undefined
  const media = join(publicDir, MEDIA)
  const published = images ? images.publish(asset, media) : asset
  if (!images) copyPublished(asset, media)
  return publishedUrl(published, location, { prefix: `${base}${MEDIA}/` })
}

export function publishedFile(ctx: RenderContext, publicDir: string, base: string, source: SourcePos, url: string): string | undefined {
  const asset = localAsset(ctx, source, url)
  if (!asset || asset.directory) return undefined
  copyPublished(asset, join(publicDir, MEDIA))
  return publishedUrl(asset, url, { prefix: `${base}${MEDIA}/` })
}

/** The parent may reuse only the template and files of this definition in the current document. */
export function publishedComponent(doc: IRDocument, id: string, template: ComponentTemplate, ctx: RenderContext, publicDir: string, base: string): AppConfig['draftComponent'] {
  const { definition: _file, fallback: _fallback, blockIds, ...node } = template
  const instances = new Set(blockIds)
  const allowed = new Map<string, Map<string, string>>()
  const collect = (assets?: Record<string, string>) => {
    for (const [path, url] of Object.entries(assets ?? {})) {
      if (NON_FILE_URL.test(url) || allowed.get(path)?.has(url)) continue
      const file = publishedFile(ctx, publicDir, base, { file: doc.meta.entry, line: 1 }, url)
      if (!file) continue
      if (!allowed.has(path)) allowed.set(path, new Map())
      allowed.get(path)!.set(url, file)
    }
  }
  collect(template.assets)
  for (const section of doc.sections) for (const entry of irBlocks(section.blocks)) {
    if (!instances.has(entry.id) || entry.source.file !== doc.meta.entry || entry.node.type !== 'component' || entry.node.name !== node.name || entry.node.plugin !== node.plugin) continue
    collect(entry.node.assets)
    for (const state of entry.stepStates ?? []) collect(state.assets)
  }
  return { id, node, assets: Object.fromEntries([...allowed].map(([path, urls]) => [path, Object.fromEntries(urls)])) }
}
