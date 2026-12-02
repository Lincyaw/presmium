import { cpSync, mkdirSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { APP_MANIFEST, appPlugin, buildViewerApp, buildViewerServer, coreFingerprint, packageFingerprint, viewerAppCache } from './viewer-app.ts'

/** Prepares the viewer's browser and SSR assets for a distribution's installed plugin packages. */
export async function prepareViewerSeed(outDir: string, packages: Readonly<Record<string, string>>): Promise<void> {
  const plugins = await Promise.all(Object.entries(packages).map(([name, dir]) => appPlugin(name, dir)))
  const app = await buildViewerApp(viewerAppCache(), plugins, { exactPlugins: true })
  await buildViewerServer(app, plugins)
  const manifest = { ...app.manifest,
    source: { core: app.manifest.core, plugins: app.manifest.plugins },
    core: coreFingerprint(packageFingerprint),
    plugins: Object.fromEntries(plugins.map(plugin => [plugin.name, packageFingerprint(plugin.dir)])),
  }
  const temporary = `${outDir}-${process.pid}`
  rmSync(temporary, { recursive: true, force: true })
  try {
    mkdirSync(temporary, { recursive: true })
    cpSync(app.dir, join(temporary, manifest.key), { recursive: true })
    writeFileSync(join(temporary, manifest.key, APP_MANIFEST), `${JSON.stringify(manifest, null, 2)}\n`)
    rmSync(outDir, { recursive: true, force: true })
    renameSync(temporary, outDir)
  } finally { rmSync(temporary, { recursive: true, force: true }) }
}
