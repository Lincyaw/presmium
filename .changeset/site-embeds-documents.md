---
'@lincyaw/kernel': patch
'@lincyaw/design': patch
'@lincyaw/web': patch
'@lincyaw/workspace': patch
'@lincyaw/presmium': patch
---

Another site can publish and show Presmium documents. `@lincyaw/presmium/vite` is a Vite plugin that builds a workspace into the site at `<base>presmium/` (one viewer app for all its documents), serves it while Vite serves the site and builds again when a source changes, and lists the documents in `virtual:presmium/documents` (types: `@lincyaw/presmium/vite-client`). `buildWorkspace` takes a `base` that replaces `site.base`. A document's page or slides opened with `?presmium-embed` in a frame show only the document, tell the embedding page where the reader is, and follow its `presmium:command` messages (go to a section and step, change the appearance); `@lincyaw/presmium/site` gives the embedding page `embedAddress`, `commandEmbedded` and `watchEmbedded`, and ships its own type declarations. An embedded page gives its outline the left column's room (`--pm-site-embed-outline-width`) and scrolls without a scrollbar of its own.
