// Read the live catalogue. Only --new writes, and only to a new paper directory.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { PAPER_PREFIX, PAPER_TEMPLATES, streamDocumentPages } from '@lincyaw/kernel'
import { generateKeyBetween } from 'fractional-indexing'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const read = path => JSON.parse(readFileSync(join(root, path, 'index.pmd'), 'utf8'))
const { values, positionals } = parseArgs({ allowPositionals: true, options: {
  new: { type: 'string' }, schema: { type: 'boolean' }, help: { type: 'boolean', short: 'h' },
} })
function fail(message) {
  console.error(message)
  process.exit(2)
}
function template(name) {
  if (!Object.hasOwn(PAPER_TEMPLATES, name)) fail(`Unknown template ${name}. Run pnpm material to list templates.`)
  return PAPER_TEMPLATES[name]
}

if (values.help || !positionals.length && values.new === undefined) {
  console.log('pnpm material [template] [--schema]\npnpm material --new <slug> <template> ...\n')
  for (const [name, { parameterSchema, states }] of Object.entries(PAPER_TEMPLATES)) {
    const [parameters] = parameterSchema.examples
    const label = parameters.title?.replace(/\s*\n\s*/g, ' ') ?? parameters.label ?? parameters.term ?? name
    console.log(name.padEnd(16), label, '   ', states.map(s => s.id).join(' → '))
  }
} else if (values.new === undefined) {
  if (positionals.length !== 1) fail('Choose one template.')
  const { parameterSchema } = template(positionals[0])
  console.log(JSON.stringify(values.schema ? parameterSchema : parameterSchema.examples[0], null, 2))
} else {
  const slug = values.new
  if (values.schema || !positionals.length || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
    fail('Usage  pnpm material --new <lowercase-slug> <template> ...')
  }
  const papers = join(root, 'papers')
  const catalog = read('materials')
  const existing = [catalog]
  for (const entry of readdirSync(papers, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue
    try { existing.push(read(join('papers', entry.name))) }
    catch (error) { if (error.code !== 'ENOENT') throw error }
  }
  if (existing.some(d => d.id === slug)) fail(`Document ${slug} already exists.`)
  const last = existing.filter(d => d.placement.parent === null).map(d => d.placement.rank).sort().at(-1)
  let doc = {
    schemaVersion: 2, id: slug, placement: { parent: null, rank: generateKeyBetween(last ?? null, null) },
    metadata: { title: slug, lang: catalog.metadata.lang, plugins: catalog.metadata.plugins, renderers: catalog.metadata.renderers },
    sectionOrder: [], sections: {}, blocks: {}, definitions: {}, steps: {}, narrations: {}, assets: {},
    production: { defaults: {}, stepOverrides: {}, mediaClips: [] },
  }
  // Instances share one implementation and definition but have independent data and step IDs.
  for (const [i, name] of positionals.entries()) {
    const { parameterSchema: { examples }, states } = template(name)
    const id = `p-${i + 1}-${name}`, blockId = id + '-scene'
    const title = examples[0].title?.replace(/\s*\n\s*/g, ' ') ?? name
    doc = streamDocumentPages(doc, doc.sectionOrder, [
      { op: 'page', id, title, firstStepId: id + '-step-0' },
      { op: 'component', id: blockId, definitionId: PAPER_PREFIX + name, parameters: examples[0], state: states[0].id },
      ...states.slice(1).map((state, j) => ({
        op: 'step', id: id + '-step-' + (j + 1), title: state.title, states: { [blockId]: state.id },
      })),
    ]).document
  }
  const dest = join(papers, slug)
  mkdirSync(dest)
  writeFileSync(join(dest, 'index.pmd'), JSON.stringify(doc, null, 1) + '\n', { flag: 'wx' })
  console.log(`papers/${slug}/index.pmd`)
}
