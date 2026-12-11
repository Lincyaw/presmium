/*
 * The types of `@lincyaw/presmium/site` on their own, so that a page that imports it (a site template's page, another
 * site embedding Presmium documents) type-checks without compiling Presmium's sources under its own settings. They
 * follow `@lincyaw/web/site` and the embedding contract of `@lincyaw/kernel` (`embed.ts`).
 */

export type EmbeddedLecture = 'loading' | 'waiting' | 'playing' | 'paused' | 'failed'

/** What an embedded page tells the page that embeds it. */
export interface EmbedState {
  type: 'presmium:state'
  drawn: boolean
  section?: string
  step?: number
  lecture?: EmbeddedLecture
}

/** What the embedding page asks of an embedded page. */
export interface EmbedCommand {
  type: 'presmium:command'
  go?: { section: string, step?: number }
  appearance?: 'dark' | 'light'
}

export interface EmbedOptions {
  section?: string
  step?: number
  appearance?: 'dark' | 'light'
  captions?: boolean
}

export interface SiteContentDocument { id: string, title: string, href: string, slides?: string, description?: string, cover?: string, lang?: string, tags?: string[], pages?: number, parent?: string }
export interface SiteContent { schemaVersion: 1, title: string, base: string, lang: string, documents: SiteContentDocument[], theme?: { name: string, stylesheets: string[] } }

/** Prefetches what the presentation's page at `url` preloads, once. */
export function prefetchPresentation(url: string): Promise<void>
/** Calls `ready` once the presentation in `frame` has drawn its scene (and, with `lecture`, its lecture has settled). */
export function whenPresentationReady(frame: HTMLIFrameElement, ready: () => void, options?: { lecture?: boolean }): () => void
/** The address that embeds a document's page or slides at `url` in a frame: only the document. */
export function embedAddress(url: string, options?: EmbedOptions): string
/** Sends a command to the page in `frame`. */
export function commandEmbedded(frame: HTMLIFrameElement, command: Omit<EmbedCommand, 'type'>): void
/** Calls `change` with each state the page in `frame` sends; returns a function that stops watching. */
export function watchEmbedded(frame: HTMLIFrameElement, change: (state: EmbedState) => void): () => void
