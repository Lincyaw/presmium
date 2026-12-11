/**
 * A page embedded by another page in a frame. The page tells its embedder, as `postMessage` to its parent, whether its
 * current slide is drawn (no component is still loading), where the reader is and the state of its lecture; an
 * embedding page (a site's home page playing a document's presentation, an article showing a document) keeps its own
 * cover until `drawn`, offers Play when the lecture is `waiting`, and can keep the reader's place in its own address.
 * The embedder sends commands back (`EMBED_COMMAND`): go to a place, change the appearance.
 */
export const EMBED_MESSAGE = 'presmium:state'

export const EMBED_COMMAND = 'presmium:command'

/**
 * `?presmium-embed` asks a page to show only its content: a document's page without the site's header, sidebar and
 * footer, a presentation without the links that would leave the frame. The page then follows `EMBED_COMMAND`s.
 */
export const EMBED_PARAM = 'presmium-embed'

export type EmbeddedLecture = 'loading' | 'waiting' | 'playing' | 'paused' | 'failed'

export interface EmbedState {
  type: typeof EMBED_MESSAGE
  drawn: boolean
  section?: string
  step?: number
  /** Absent when the page plays no lecture. `waiting`: the browser refused autoplay; the reader's Play starts it. */
  lecture?: EmbeddedLecture
}

export interface EmbedCommand {
  type: typeof EMBED_COMMAND
  /** The place to show: a section, at a step (default its first). */
  go?: { section: string, step?: number }
  appearance?: 'dark' | 'light'
}

let last: EmbedState = { type: EMBED_MESSAGE, drawn: false }

/** Sends the page's state, merged with what was sent before, to the embedding page; nothing when not in a frame. */
export function notifyEmbedder(change: Partial<Omit<EmbedState, 'type'>>): void {
  if (typeof window === 'undefined' || window.parent === window) return
  last = { ...last, ...change }
  window.parent.postMessage(last, '*')
}

/** Whether the page was asked to show only its content (`EMBED_PARAM`). */
export function isEmbedded(): boolean {
  return typeof window !== 'undefined' && window.parent !== window && new URL(window.location.href).searchParams.has(EMBED_PARAM)
}

/** Calls `run` with each command the embedding page sends; returns the function that stops listening. */
export function onEmbedCommand(run: (command: EmbedCommand) => void): () => void {
  const listen = (event: MessageEvent<Partial<EmbedCommand>>) => {
    if (event.source !== window.parent || event.data?.type !== EMBED_COMMAND) return
    run(event.data as EmbedCommand)
  }
  window.addEventListener('message', listen)
  return () => window.removeEventListener('message', listen)
}
