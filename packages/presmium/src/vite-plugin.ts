import { cpSync, existsSync, readFileSync } from 'node:fs'
import { join, relative, resolve, sep } from 'node:path'
import { errorMessage, slideShape } from '@lincyaw/kernel'
import type { IRDocument } from '@lincyaw/kernel'
import { buildWorkspace } from '@lincyaw/workspace'
import send from 'send'
import type { Plugin, ViteDevServer } from 'vite'
import type { PresmiumDocument, PresmiumViteOptions } from './vite.mjs'

const MODULE = 'virtual:presmium/documents'
const RESOLVED = `\0${MODULE}`
const DEFAULT_PATH = 'presmium/'
// Where the workspace is built, inside it, as its other builds are (`.presmium/`).
const WORK_DIR = join('.presmium', 'vite')
// Markdown in the workspace's directory is the host site's own content, not a source of the workspace.
const HOST_CONTENT = /\.mdx?$/

/** A published document, as its built IR describes it. */
function describe(web: string, dir: string, mount: string): PresmiumDocument {
  const path = dir.split(sep).join('/')
  const doc = JSON.parse(readFileSync(join(web, dir, 'ir.json'), 'utf8')) as IRDocument
  const { documentId, description, tags } = doc.meta as { documentId?: string, description?: string, tags?: string[] }
  const own = `${mount}${path}/`
  return {
    id: documentId ?? path,
    dir: path,
    title: doc.meta.title,
    ...description ? { description } : {},
    lang: doc.meta.lang ?? 'zh-CN',
    tags: tags ?? [],
    web: own,
    ...existsSync(join(web, dir, 'slides', 'index.html')) ? { slides: `${own}slides/` } : {},
    shape: slideShape(doc),
    sections: doc.sections.map(section => ({ id: section.id, title: section.title, depth: section.depth })),
  }
}

export function presmiumPlugin(options: PresmiumViteOptions, bundled: string): Plugin {
  const path = `${(options.path ?? DEFAULT_PATH).replace(/^\/+|\/+$/g, '')}/`
  let root = ''
  let mount = ''
  let outDir = ''
  let documents: PresmiumDocument[] = []
  const work = () => join(root, WORK_DIR)
  const web = () => join(work(), 'web')

  /** Builds the workspace; a finding of severity `error` fails the build. */
  const buildSite = async () => {
    const report = await buildWorkspace(root, { outDir: work(), bundled, base: mount })
    const errors = report.findings.filter(finding => finding.severity === 'error')
    if (errors.length > 0) throw new Error(`the Presmium workspace ${root} did not build:\n${errors.map(finding => `  ${finding.message}`).join('\n')}`)
    documents = report.documents.map(({ dir }) => describe(web(), dir, mount))
  }

  /** While Vite serves the site: one build at a time, and one more when a source changed during it. */
  const rebuilds = (server: ViteDevServer) => {
    let running: Promise<void> | undefined
    let again = false
    const run = async (): Promise<void> => {
      try {
        await buildSite()
        const module = server.moduleGraph.getModuleById(RESOLVED)
        if (module) server.moduleGraph.invalidateModule(module)
        server.ws.send({ type: 'full-reload' })
      } catch (error) {
        server.config.logger.error(errorMessage(error))
        server.ws.send({ type: 'error', err: { message: errorMessage(error), stack: '' } })
      }
      if (again) {
        again = false
        return await run()
      }
      running = undefined
    }
    return (file: string) => {
      const inside = relative(root, file)
      if (inside.startsWith('..') || inside.startsWith('.presmium') || HOST_CONTENT.test(file)) return
      if (running) again = true
      else running = run()
    }
  }

  return {
    name: 'presmium',
    // The builds under `.presmium/` change thousands of files; the plugin watches the workspace's sources itself.
    config: () => ({ server: { watch: { ignored: ['**/.presmium/**'] } } }),
    configResolved(config) {
      root = resolve(config.root, options.root)
      mount = `${config.base}${path}`
      outDir = resolve(config.root, config.build.outDir)
    },
    async buildStart() {
      await buildSite()
    },
    resolveId: id => (id === MODULE ? RESOLVED : undefined),
    load: id => (id === RESOLVED ? `export const documents = ${JSON.stringify(documents)}\n` : undefined),
    configureServer(server) {
      const changed = rebuilds(server)
      server.watcher.add(root)
      server.watcher.on('all', (_event, file) => changed(file))
      // The built pages as a static host serves them: a directory's `index.html`, and a directory's address ending in `/`.
      server.middlewares.use(mount, (req, res, next) => {
        send(req, new URL(req.url ?? '/', 'http://site').pathname, { root: web(), dotfiles: 'allow' })
          .on('error', () => next())
          .on('directory', () => {
            res.writeHead(301, { Location: `${req.originalUrl?.replace(/\?.*$/, '')}/` }).end()
          })
          .pipe(res)
      })
    },
    writeBundle() {
      cpSync(web(), join(outDir, path), { recursive: true })
    },
  }
}
