// Read the live catalogue. Only --new writes, and only to a new paper directory.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { generateKeyBetween } from 'fractional-indexing'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const read = path => JSON.parse(readFileSync(join(root, path, 'index.pmd'), 'utf8'))
const catalog = read('materials')
const templates = new Map()
const modules = new Set(readdirSync(join(root, 'kit/templates')))
for (const id of catalog.sectionOrder) {
  const section = catalog.sections[id]
  const block = catalog.blocks[section.children[0]]
  const definition = catalog.definitions[block.definitionId]
  const name = block.parameters.scene
  if (modules.has(name + '.ts')) {
    // Tutorial instructions belong to the catalogue, never to a standalone slide.
    delete block.parameters.lesson
    delete block.parameters.context
    delete definition.parameterSchema.properties.lesson
    templates.set(name, { section, block, definition })
  }
}

const { values, positionals } = parseArgs({ allowPositionals: true, options: {
  new: { type: 'string' }, schema: { type: 'boolean' }, help: { type: 'boolean', short: 'h' },
} })
function fail(message) {
  console.error(message)
  process.exit(2)
}
function template(name) {
  return templates.get(name) ?? fail(`Unknown template ${name}. Run pnpm material to list templates.`)
}

if (values.help || !positionals.length && values.new === undefined) {
  console.log('pnpm material [template] [--schema]\npnpm material --new <slug> <template> ...\n')
  for (const [name, { definition, section }] of templates) {
    const label = section.title.split(' · ')[0].replace(/^Appendix \/ /, '')
    console.log(name.padEnd(16), label, '   ', definition.states.map(s => s.id).join(' → '))
  }
} else if (values.new === undefined) {
  if (positionals.length !== 1) fail('Choose one template.')
  const { block, definition } = template(positionals[0])
  console.log(JSON.stringify(values.schema ? definition.parameterSchema : block.parameters, null, 2))
} else {
  const slug = values.new
  if (values.schema || !positionals.length || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
    fail('Usage  pnpm material --new <lowercase-slug> <template> ...')
  }
  const papers = join(root, 'papers')
  const existing = [catalog]
  for (const entry of readdirSync(papers, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue
    try { existing.push(read(join('papers', entry.name))) }
    catch (error) { if (error.code !== 'ENOENT') throw error }
  }
  if (existing.some(d => d.id === slug)) fail(`Document ${slug} already exists.`)
  const last = existing.filter(d => d.placement.parent === null).map(d => d.placement.rank).sort().at(-1)
  const doc = {
    schemaVersion: 2, id: slug, placement: { parent: null, rank: generateKeyBetween(last ?? null, null) },
    metadata: { title: slug, lang: catalog.metadata.lang, plugins: catalog.metadata.plugins, renderers: catalog.metadata.renderers },
    sectionOrder: [], sections: {}, blocks: {}, definitions: {}, steps: {}, narrations: {}, assets: {},
    production: { defaults: {}, stepOverrides: {}, mediaClips: [] },
  }
  // Instances share one implementation and definition but have independent data and step IDs.
  for (const [i, name] of positionals.entries()) {
    const { section, block, definition } = template(name)
    const id = `p-${i + 1}-${name}`, blockId = id + '-scene'
    doc.definitions[definition.id] = definition
    doc.sectionOrder.push(id)
    const parameters = { ...block.parameters }
    doc.blocks[blockId] = { ...block, id: blockId, parameters }
    const stepOrder = section.stepOrder.map((sourceId, j) => {
      const step = catalog.steps[sourceId]
      const stepId = `${id}-step-${j}`
      doc.steps[stepId] = { ...step, id: stepId, sectionId: id, narrationIds: [],
        visuals: step.visuals.map(v => ({ ...v, blockId })) }
      return stepId
    })
    const title = parameters.title?.replace(/\s*\n\s*/g, ' ') ?? name
    doc.sections[id] = { ...section, id, title, stepOrder, children: [blockId] }
  }
  const dest = join(papers, slug)
  mkdirSync(dest)
  mkdirSync(join(dest, 'scenes'))
  for (const name of new Set(positionals)) {
    writeFileSync(join(dest, 'scenes', name + '.ts'), `export { default } from '../../../kit/templates/${name}.ts'\n`, { flag: 'wx' })
  }
  writeFileSync(join(dest, 'index.pmd'), JSON.stringify(doc, null, 1) + '\n', { flag: 'wx' })
  console.log(`papers/${slug}/index.pmd`)
}
