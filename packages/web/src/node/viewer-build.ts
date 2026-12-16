import { errorMessage } from '@lincyaw/kernel'
import { buildDocumentBundle } from './document-bundle.ts'
import type { DocumentBundleInput } from './document-bundle.ts'
import { buildViewerApp } from './viewer-app.ts'
import type { AppPlugin } from './viewer-app.ts'

/** The process that builds the viewer app or a document's bundle, apart from the workspace service, which stays responsive. */

// Its dependencies' deprecation notes are not the author's to act on.
process.noDeprecation = true

export type ViewerBuildRequest =
  | { kind: 'app', cacheDir: string, plugins: AppPlugin[] }
  | { kind: 'document', input: DocumentBundleInput }

process.on('message', ({ id, ...request }: ViewerBuildRequest & { id: number }) => {
  const building = request.kind === 'app' ? buildViewerApp(request.cacheDir, request.plugins) : buildDocumentBundle(request.input)
  building.then(
    result => process.send!({ id, ok: true, result, rss: process.memoryUsage.rss() }),
    (error: unknown) => process.send!({ id, ok: false, error: errorMessage(error), rss: process.memoryUsage.rss() }),
  )
})
process.on('disconnect', () => process.exit(0))
