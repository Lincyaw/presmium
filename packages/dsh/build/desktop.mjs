#!/usr/bin/env node
import { writeFile } from 'node:fs/promises'
import { basename, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'

if (!process.argv[2]) throw new Error('Usage: node packages/dsh/build/desktop.mjs <outdir>')
const outdir = resolve(process.argv[2])
const common = {
  absWorkingDir: fileURLToPath(new URL('..', import.meta.url)),
  bundle: true, minify: true, legalComments: 'none', metafile: true, outdir,
  entryNames: '[name]-[hash]', chunkNames: 'chunk-[hash]', assetNames: '[name]-[hash]',
  target: 'es2022', logLevel: 'warning',
}
const [script, styles] = await Promise.all([
  build({
    ...common, entryPoints: ['src/client/desktop-boot.ts'], platform: 'browser', format: 'esm',
    splitting: true, jsx: 'automatic', define: { 'process.env.NODE_ENV': '"production"' },
    plugins: [{
      name: 'standalone-only',
      setup(context) {
        context.onResolve({ filter: /^@deepseek-ai\// }, ({ path }) => ({
          errors: [{ text: `Desktop must not depend on Harness: ${path}` }],
        }))
      },
    }],
  }),
  build({
    ...common, entryPoints: ['src/client/desktop.css'], conditions: ['style'],
    loader: { '.woff2': 'file', '.woff': 'file', '.ttf': 'file' },
  }),
  build({
    ...common, entryPoints: ['src/client/desktop-recovery.ts'], platform: 'browser', format: 'iife',
    entryNames: 'recovery',
  }),
])

const files = { ...script.metafile.outputs, ...styles.metafile.outputs }
const entry = source => {
  const file = Object.keys(files).find(path => files[path].entryPoint === `src/client/${source}`)
  if (!file) throw new Error(`Missing desktop entry: ${source}`)
  return file
}
// Request the workbench and its static dependencies alongside the tiny boot module.
// Settings and other asynchronous branches stay off this path.
const preload = new Set()
function include(file) {
  if (preload.has(file)) return
  preload.add(file)
  for (const imported of files[file].imports) if (imported.kind === 'import-statement') include(imported.path)
}
include(entry('desktop.tsx'))
const boot = entry('desktop-boot.ts')
include(boot)
preload.delete(boot)
// The host substitutes a stable workspace hash and serves the HTML uncached; all other names are immutable.
await writeFile(join(outdir, 'index.html'), `<!doctype html>
<html data-workspace-id="__PM_WORKSPACE__">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="referrer" content="no-referrer">
<title>Presmium</title>
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/${basename(entry('desktop.css'))}">
${[...preload].map(path => `<link rel="modulepreload" href="/${basename(path)}">`).join('\n')}
<script type="module" src="/${basename(boot)}"></script>
</head>
<body><div id="root"><div class="pm-startup pm-ui"><div class="pm-startup__content">
<h1 class="pm-startup__brand">Presmium</h1><p class="pm-startup__status" role="status" id="pm-status"></p>
</div></div></div></body>
</html>
`)
