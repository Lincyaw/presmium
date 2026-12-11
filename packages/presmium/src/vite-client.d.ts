/** The module the Vite plugin (`@lincyaw/presmium/vite`) provides: add `@lincyaw/presmium/vite-client` to `types`. */
declare module 'virtual:presmium/documents' {
  /** The workspace's published documents, in the workspace's order. */
  export const documents: import('./vite.mjs').PresmiumDocument[]
}
