// Run on a hoisted desktop deploy, never the workspace installation. `--editor` refreshes just
// editor.mjs after editing runtime/editor.ts; run without arguments after changing deployed packages.
import { existsSync, mkdirSync, readdirSync, readFileSync, realpathSync, renameSync, statSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { build, transform } from 'esbuild'

const runtime = fileURLToPath(new URL('../build/runtime', import.meta.url))
const editor = fileURLToPath(new URL('../runtime/editor.ts', import.meta.url))
const read = file => readFileSync(file, 'utf8')
const posix = path => path.split(sep).join('/')
const compiled = file => file.replace(/\.ts$/, '.mjs')
const source = file => file.replace(/\.mjs$/, '.ts')
const node = { platform: 'node', target: 'node24', format: 'esm', bundle: true, logLevel: 'warning' }

// Deploy can leave hard links to the checkout or pnpm store. Never write through an installed file.
function write(file, contents) {
  const temp = `${file}.${process.pid}.tmp`
  writeFileSync(temp, contents, { mode: statSync(file, { throwIfNoEntry: false })?.mode })
  renameSync(temp, file)
}

// Discover the editor's public imports from this deployment, not desktop/node_modules. Their
// compiled siblings belong to the same split graph as the CLI, plugins and DSH rows.
async function compileEditor(target, files) {
  const require = createRequire(join(target, 'package.json'))
  const result = await build({
    ...node,
    stdin: { contents: read(editor), loader: 'ts', resolveDir: dirname(editor), sourcefile: 'editor.ts' },
    packages: 'external', write: false,
    plugins: [{
      name: 'desktop-entries',
      setup(ctx) {
        ctx.onResolve({ filter: /^@lincyaw\// }, ({ path }) => {
          const entry = require.resolve(path)
          if (!entry.startsWith(join(target, 'node_modules') + sep)) throw new Error(`${path} is not deployed`)
          const file = compiled(entry)
          if (files && entry.endsWith('.ts')) files.add(entry)
          else if (!existsSync(file)) throw new Error(`Missing compiled entry for ${path}; rebuild the runtime first`)
          return { path: `./${posix(relative(target, file))}`, external: true }
        })
      },
    }],
  })
  return result.outputFiles[0].contents
}

export async function buildEditor(target = runtime) {
  target = realpathSync(target)
  write(join(target, 'editor.mjs'), await compileEditor(target))
}

// Node plugins are discovered by reading package.json, including in a separate viewer worker.
// Keep the package layout and browser sources; only redirect the Node exports and command wrappers.
function entries(target) {
  const modules = join(target, 'node_modules')
  const scope = join(modules, '@lincyaw')
  const require = createRequire(join(target, 'package.json'))
  // Also keep public service entry points available for editor-only rebuilds.
  const files = new Set([require.resolve('@lincyaw/workspace'), require.resolve('@lincyaw/kernel/node'),
    join(scope, 'web/src/node/viewer-build.ts')])
  const updates = new Map()
  const commands = new Map([['@lincyaw/cli', '.'], ['@lincyaw/studio', '.'], ['@lincyaw/mcp', './cli'], ['create-presmium', '.']])
  const packages = readdirSync(scope, { withFileTypes: true }).filter(entry => entry.isDirectory())
  for (const name of ['create-presmium', ...packages.map(entry => `@lincyaw/${entry.name}`)]) {
    const dir = join(modules, name)
    const manifest = join(dir, 'package.json')
    const pkg = JSON.parse(read(manifest))
    const key = commands.get(name) ?? './presmium'
    if (pkg.exports?.[key]) {
      const entry = pkg.exports[key]
      files.add(join(dir, source(entry)))
      pkg.exports[key] = compiled(entry)
      updates.set(manifest, `${JSON.stringify(pkg, null, 2)}\n`)
    }
    for (const bin of Object.values(pkg.bin ?? {})) {
      const file = join(dir, bin)
      const code = read(file)
      for (const [, entry] of code.matchAll(/(?:jiti\.)?import\('(\.\.\/src\/[^']+\.(?:ts|mjs))'\)/g)) {
        files.add(resolve(dirname(file), source(entry)))
      }
      const wrapper = code.replace(/import { createJiti } from 'jiti'\r?\n/, '')
        .replace(/const jiti = createJiti\(import.meta.url\)\r?\n/, '')
        .replace("createJiti(import.meta.url).import('@lincyaw/cli')", "import('@lincyaw/cli')")
        .replace(/jiti\.import\('(\.\.\/src\/[^']+)\.ts'\)/g, "import('$1.mjs')")
      if (/\b(?:createJiti|jiti)\b/.test(wrapper)) throw new Error(`Unexpected TypeScript loader in ${file}`)
      updates.set(file, wrapper)
    }
  }
  const rows = join(scope, 'dsh/entries')
  for (const row of readdirSync(rows)) {
    const entry = /load\('([^']+\.ts)'\)/.exec(read(join(rows, row)))?.[1]
    if (entry) files.add(join(scope, 'dsh/src/node', entry))
  }
  updates.set(join(rows, 'load.mjs'), "export function load(file) { return import(`../src/node/${file.replace(/\\.ts$/, '.mjs')}`) }\n")
  return { files, updates }
}

// An entry's code may end up in any shared chunk. Bind its original URL before bundling (including
// createRequire, templates, fonts and worker paths), then supply the relocatable root in each output.
function sourceUrls(target) {
  return {
    name: 'desktop-source-urls',
    setup(ctx) {
      ctx.onLoad({ filter: /\.ts$/ }, async ({ path }) => {
        let input = read(path)
        if (!input.includes('import.meta.url')) return { contents: input, loader: 'ts' }
        if (path.endsWith('site-server.ts')) input = input.replace("new URL('./viewer-build.ts'", "new URL('./viewer-build.mjs'")
        const url = JSON.stringify(posix(relative(target, path)))
        const { code } = await transform(input, {
          loader: 'ts', target: node.target, format: node.format,
          define: { 'import.meta.url': '__sourceURL' },
          banner: `const __sourceURL = new URL(${url}, __desktopRoot).href;`,
        })
        return { contents: code, loader: 'js' }
      })
    },
  }
}

export async function bundleRuntime(target = runtime) {
  target = realpathSync(target)
  const { files, updates } = entries(target)
  const editorModule = await compileEditor(target, files)
  const result = await build({
    ...node,
    absWorkingDir: target, entryPoints: [...files], outbase: target, outdir: target,
    outExtension: { '.js': '.mjs' }, chunkNames: 'chunks/[name]-[hash]',
    splitting: true, write: false, metafile: true, plugins: [sourceUrls(target)],
    // Leave native, optional and tool packages with their own loaders and package-relative assets.
    external: ['jiti', 'jsonc-parser', '@deepseek-ai/*', '@ast-grep/*', '@volcengine/*', 'sharp', 'vite', 'playwright-chromium',
      'koffi', 'mediabunny', 'pyodide', 'pptxgenjs', 'pdf-lib', 'msedge-tts', 'simple-git', 'ws', '@yarnpkg/*'],
    banner: { js: "import { createRequire as __createRequire } from 'node:module'; const require = __createRequire(import.meta.url);" },
  })
  for (const input of Object.keys(result.metafile.inputs)) {
    if (!input.startsWith('node_modules/')) throw new Error(`Runtime dependency outside the deploy: ${input}`)
  }
  for (const output of result.outputFiles) {
    const dir = dirname(output.path)
    const root = JSON.stringify(`./${posix(relative(dir, target))}/`)
    mkdirSync(dir, { recursive: true })
    const code = output.text
    write(output.path, code.includes('__desktopRoot') ? `const __desktopRoot = new URL(${root}, import.meta.url);\n${code}` : code)
  }
  for (const [file, contents] of updates) if (read(file) !== contents) write(file, contents)
  write(join(target, 'editor.mjs'), editorModule)
}

if (import.meta.main) {
  if (process.argv[2] === '--editor') await buildEditor()
  else await bundleRuntime()
}
