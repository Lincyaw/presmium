export interface PresmiumViteOptions {
  /** The workspace's directory (holding `presmium.workspace.yaml`), relative to the Vite root or absolute. */
  root: string
  /** The path below the site's `base` that the workspace is published at; default `presmium/`. */
  path?: string
}

/** A published document of the workspace, as `virtual:presmium/documents` lists it. */
export interface PresmiumDocument {
  /** The document's ID (`index.pmd`'s `id`). */
  id: string
  /** Its directory in the workspace, with `/` between the parts. */
  dir: string
  title: string
  description?: string
  lang: string
  tags: string[]
  /** The address of its web page, below the site's `base`. */
  web: string
  /** The address of its slides, when it has them. */
  slides?: string
  /** The size of its slide canvas, in pixels. */
  shape: { width: number, height: number }
  sections: { id: string, title: string, depth: number }[]
}

/**
 * Builds the workspace into the site's output at `<base><path>`, one viewer app for all its documents, and serves it
 * there while Vite serves the site, building again when a source of the workspace changes. The documents are listed in
 * the module `virtual:presmium/documents` (`export const documents: PresmiumDocument[]`).
 */
export function presmium(options: PresmiumViteOptions): Promise<PresmiumVitePlugin>

/** The plugin, typed apart from Vite's own types so that any Vite the site has accepts it. */
export interface PresmiumVitePlugin {
  name: 'presmium'
}
