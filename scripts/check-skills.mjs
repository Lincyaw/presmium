#!/usr/bin/env node
import { execFileSync } from 'node:child_process'
import { existsSync, lstatSync, readdirSync, readFileSync, readlinkSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, relative, resolve } from 'node:path'

const emitWarning = process.emitWarning
process.emitWarning = (warning, ...args) => {
  const code = typeof args[0] === 'object' ? args[0]?.code : args[1]
  if (code !== 'DEP0040') emitWarning.call(process, warning, ...args)
}

const root = new URL('..', import.meta.url).pathname
const skillsDir = join(root, '.agents/skills')
const problems = []
const fail = message => problems.push(message)

const compilerRequire = createRequire(join(root, 'packages/compiler/package.json'))
const { createJiti } = compilerRequire('jiti')
const YAML = compilerRequire('yaml')
const jiti = createJiti(join(root, 'packages/kernel/src/document.ts'))

function checkLink(path, target) {
  const file = join(root, path)
  if (!existsSync(file) && !isLink(file)) return fail(`${path} is missing; it must be a symbolic link to ${target}`)
  if (!isLink(file)) return fail(`${path} must be a symbolic link to ${target}, not a copy`)
  if (readlinkSync(file) !== target) fail(`${path} links to ${readlinkSync(file)}, expected ${target}`)
}

function isLink(file) {
  try {
    return lstatSync(file).isSymbolicLink()
  } catch {
    return false
  }
}

checkLink('.claude/skills', '../.agents/skills')
checkLink('AGENTS.md', 'CLAUDE.md')

const NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const skills = existsSync(skillsDir) ? readdirSync(skillsDir, { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name).sort() : []
if (skills.length === 0) fail('.agents/skills holds no skill')

const skillFiles = name => readdirSync(join(skillsDir, name), { recursive: true, encoding: 'utf8' })
  .filter(f => f.endsWith('.md') && !f.split(/[\\/]/).some(part => ['node_modules', '.presmium', 'dist'].includes(part)))
  .map(f => join(skillsDir, name, f))

const bundledSkillsList = JSON.parse(readFileSync(join(root, 'packages/skills/package.json'), 'utf8')).presmium?.skills ?? []
const headingSlug = text => text.toLowerCase().trim().replace(/[`*_~]/g, '').replace(/[^\p{L}\p{N}\s-]/gu, '').replace(/\s+/g, '-').replace(/-+/g, '-')
const headingCache = new Map()
const headingsOf = file => {
  let set = headingCache.get(file)
  if (!set) {
    set = new Set()
    for (const line of readFileSync(file, 'utf8').split(/\r?\n/)) {
      const m = /^#{1,6}\s+(.+)$/.exec(line)
      if (m) set.add(headingSlug(m[1]))
    }
    headingCache.set(file, set)
  }
  return set
}
const stripFenced = text => text.replace(/^(`{3,}|~{3,})[^\n]*\n[\s\S]*?^\1[ \t]*$/gm, '')

const texts = new Map()
for (const name of skills) {
  const file = join(skillsDir, name, 'SKILL.md')
  const where = relative(root, file)
  if (!existsSync(file)) {
    fail(`${relative(root, join(skillsDir, name))} has no SKILL.md`)
    continue
  }
  const text = readFileSync(file, 'utf8')
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(text)
  let meta
  try {
    meta = match ? YAML.parse(match[1]) : undefined
  } catch (error) {
    fail(`${where}: invalid frontmatter: ${error.message}`)
    continue
  }
  if (!meta || typeof meta !== 'object') {
    fail(`${where}: missing frontmatter (--- name, description ---)`)
    continue
  }
  if (meta.name !== name) fail(`${where}: name is "${meta.name}", expected the directory name "${name}"`)
  if (!NAME.test(name) || name.length > 64) fail(`${where}: the name must be kebab-case, at most 64 characters`)
  if (typeof meta.description !== 'string' || !meta.description.trim()) fail(`${where}: description is empty`)
  else if (meta.description.length > 1024) fail(`${where}: description has ${meta.description.length} characters, at most 1024`)
  const isBundled = bundledSkillsList.includes(name)
  const ownRoot = join(skillsDir, name)
  for (const md of skillFiles(name)) {
    const content = readFileSync(md, 'utf8')
    texts.set(md, content)
    for (const [, owner, ref] of content.matchAll(/(?<![\w-])(?:([a-z0-9]+(?:-[a-z0-9]+)*)\/)?(references\/[\w./-]+\.md)\b/g)) {
      const dir = owner && skills.includes(owner) ? owner : name
      if (!existsSync(join(skillsDir, dir, ref))) fail(`${relative(root, md)}: refers to ${dir === name ? ref : `${dir}/${ref}`}, which does not exist`)
    }
    for (const [, href] of stripFenced(content).matchAll(/\[[^\]]+\]\(([^)\s]+)\)/g)) {
      if (/^(?:https?:\/\/|mailto:)/.test(href) || href.includes('<')) continue
      const [filePart, anchor] = href.split('#')
      const target = filePart ? resolve(dirname(md), filePart) : md
      if (!existsSync(target)) { fail(`${relative(root, md)}: broken relative link (${href})`); continue }
      if (anchor && target.endsWith('.md') && !headingsOf(target).has(anchor.toLowerCase())) {
        fail(`${relative(root, md)}: broken heading anchor (${href})`)
      }
      if (isBundled && filePart) {
        const insideOwn = relative(ownRoot, target).split(/[\\/]/)
        if (insideOwn[0] !== '..' && insideOwn[0] !== '' && insideOwn[0] !== 'SKILL.md' && !['references', 'gallery'].includes(insideOwn[0])) {
          fail(`${relative(root, md)}: links to ${relative(ownRoot, target)}, which is outside references/ and gallery/ so @lincyaw/skills will not bundle it`)
        }
      }
    }
  }
}

const { DOCUMENT_ENTRY, DOCUMENT_JSON_SCHEMA, validateDocument } = await jiti.import(join(root, 'packages/kernel/src/document.ts'))
const reference = join(skillsDir, 'presmium-author/references/document.md')
const guide = existsSync(reference) ? readFileSync(reference, 'utf8') : ''
if (!guide) fail(`${relative(root, reference)} is missing`)
else {
  if (!guide.includes(DOCUMENT_ENTRY)) fail(`${relative(root, reference)} must identify the sole ${DOCUMENT_ENTRY} authority`)
  for (const field of DOCUMENT_JSON_SCHEMA.required ?? []) {
    if (!guide.includes(`\`${field}\``)) fail(`${relative(root, reference)} must describe the authored field ${field}`)
  }
  for (const contract of ['validateDocument', 'baseDocumentVersion', 'production', 'snapshot']) {
    if (!guide.includes(contract)) fail(`${relative(root, reference)} must describe ${contract}`)
  }
}
for (const name of ['presmium-author', 'presmium-animate', 'presmium-develop']) {
  const content = readFileSync(join(skillsDir, name, 'SKILL.md'), 'utf8')
  if (!content.includes(DOCUMENT_ENTRY)) fail(`${name} must use the sole ${DOCUMENT_ENTRY} entry`)
}
const template = join(root, 'packages/workspace/templates/document/default', DOCUMENT_ENTRY)
try {
  const validation = validateDocument(JSON.parse(readFileSync(template, 'utf8')))
  if (!validation.document) for (const issue of validation.issues) fail(`default document template: ${issue.path}: ${issue.message}`)
} catch (error) { fail(`default document template: ${error.message}`) }
const gallery = join(skillsDir, 'presmium-animate/gallery')
for (const entry of readdirSync(gallery, { withFileTypes: true }).filter(entry => entry.isDirectory() && !['node_modules', '.presmium', 'dist'].includes(entry.name))) {
  // A directory with a document is a gallery document; one without is a source of scenes that documents forward to.
  const dir = join(gallery, entry.name), file = join(dir, DOCUMENT_ENTRY)
  if (!existsSync(file)) continue
  try {
    const validation = validateDocument(JSON.parse(readFileSync(file, 'utf8')))
    if (!validation.document) { for (const issue of validation.issues) fail(`animation gallery ${entry.name}: ${issue.path}: ${issue.message}`); continue }
    for (const definition of Object.values(validation.document.definitions)) {
      if (definition.implementation.type !== 'file') continue
      const scene = join(dir, definition.implementation.path)
      if (!existsSync(scene)) { fail(`animation gallery ${entry.name}: ${definition.implementation.path} does not exist`); continue }
      const forwarded = /export \{ default \} from '([^']+)'/.exec(readFileSync(scene, 'utf8'))?.[1]
      if (forwarded && !existsSync(join(dirname(scene), forwarded))) fail(`animation gallery ${entry.name}: ${definition.implementation.path} forwards to a missing ${forwarded}`)
    }
  } catch (error) { fail(`animation gallery ${entry.name}: ${error.message}`) }
}

// Every canonical animation gallery scene must appear once in presmium-animate/references/gallery-index.md (one read_skill page).
const galleryIndexFile = join(skillsDir, 'presmium-animate/references/gallery-index.md')
if (!existsSync(galleryIndexFile)) fail('presmium-animate/references/gallery-index.md is missing')
else {
  const indexText = readFileSync(galleryIndexFile, 'utf8')
  const charCount = Array.from(indexText).length
  if (charCount > 12000) fail(`presmium-animate/references/gallery-index.md has ${charCount} Unicode characters; keep <= 12000 so read_skill loads it in one page`)
  const canonicalScenes = new Set()
  const walkGallery = (dir, prefix = '') => {
    for (const ent of readdirSync(dir, { withFileTypes: true })) {
      if (['node_modules', '.presmium', 'dist'].includes(ent.name)) continue
      const rel = prefix ? `${prefix}/${ent.name}` : ent.name
      const full = join(dir, ent.name)
      if (ent.isDirectory()) { walkGallery(full, rel); continue }
      if (!/\.(?:ts|tsx)$/.test(ent.name)) continue
      if (/\/(?:lib|kit|data)\//.test(rel)) continue
      const src = readFileSync(full, 'utf8').trim()
      if (/export \{ default \} from /.test(src) && src.split('\n').length <= 5) continue
      const scenesPos = rel.indexOf('/scenes/')
      if (scenesPos < 0) continue
      const parts = rel.split('/')
      const group = parts[0] === 'catalog' ? `catalog/${parts[1]}` : parts[0]
      canonicalScenes.add(`${group}:${rel.slice(scenesPos + 8).replace(/\.tsx?$/, '')}`)
    }
  }
  walkGallery(gallery)
  const indexBody = indexText.split('## 2. Find an effect')[1]?.split('\n## 3.')[0] ?? ''
  const indexedScenes = new Set()
  for (const m of indexBody.matchAll(/\b(gsap|anime|motion|d3|three|remotion|lengths|story|timeline|catalog\/[a-z0-9-]+)((?:,?\s*`[a-z0-9/-]+`)+)/g)) {
    for (const n of m[2].matchAll(/`([a-z0-9/-]+)`/g)) {
      const key = `${m[1]}:${n[1]}`
      if (indexedScenes.has(key)) fail(`presmium-animate/references/gallery-index.md lists ${key} more than once`)
      indexedScenes.add(key)
    }
  }
  for (const key of canonicalScenes) if (!indexedScenes.has(key)) fail(`presmium-animate/references/gallery-index.md is missing canonical scene ${key}`)
  for (const key of indexedScenes) if (!canonicalScenes.has(key)) fail(`presmium-animate/references/gallery-index.md lists non-existent scene ${key}`)
}

function cliCommands() {
  const usage = execFileSync(process.execPath, [join(root, 'packages/cli/bin/presmium.mjs'), '--help'], { encoding: 'utf8' })
  const commands = new Map()
  let current
  for (const line of usage.split('\n')) {
    const command = /^ {2}([a-z][\w-]*) {2,}/.exec(line)
    if (command) {
      current = new Set(['help'])
      commands.set(command[1], current)
      continue
    }
    const option = /^ {4,}--([\w-]+)/.exec(line)
    if (option && current) current.add(option[1])
    if (!line.trim()) current = undefined
  }
  return commands
}

const commands = cliCommands()
const expandedHelp = new Set()
if (commands.size === 0) fail('could not read the commands from `presmium --help`')
const MENTION = /(?<![\w@/.-])presmium[ \t]+([a-z][\w-]*)([^`|;&，。）)\n]*)/g
for (const [file, text] of texts) {
  for (const [, command, rest] of text.matchAll(MENTION)) {
    const where = relative(root, file)
    const options = commands.get(command)
    if (!options) {
      fail(`${where}: "presmium ${command}" is not a CLI command (commands: ${[...commands.keys()].join(', ')})`)
      continue
    }
    for (const [, option] of rest.matchAll(/(?:^|\s)--([\w-]+)/g)) {
      if (!options.has(option) && !expandedHelp.has(command)) {
        const usage = execFileSync(process.execPath, [join(root, 'packages/presmium/bin/presmium.mjs'), command, '--help'], { encoding: 'utf8' })
        for (const [, flag] of usage.matchAll(/^\s+--([\w-]+)/gm)) options.add(flag)
        expandedHelp.add(command)
      }
      if (!options.has(option)) fail(`${where}: "presmium ${command}" has no option --${option}`)
    }
  }
}

for (const packagePath of ['packages/skills/package.json', 'packages/dsh/package.json']) {
  const bundle = join(root, packagePath)
  if (!existsSync(bundle)) continue
  const bundled = JSON.parse(readFileSync(bundle, 'utf8')).presmium?.skills ?? []
  if (bundled.length === 0) fail(`${packagePath} names no skill (presmium.skills)`)
  for (const name of bundled) {
    if (!skills.includes(name)) fail(`${packagePath}: the bundle registers the skill ${name}, which is not in .agents/skills`)
  }
}

// The Claude Code plugin (`plugins/presmium`) links the bundled skills, so installing it gives the same skills.
const pluginSkills = join(root, 'plugins/presmium/skills')
const bundledSkills = JSON.parse(readFileSync(join(root, 'packages/skills/package.json'), 'utf8')).presmium?.skills ?? []
const linked = existsSync(pluginSkills) ? readdirSync(pluginSkills).sort() : []
for (const name of bundledSkills) if (!linked.includes(name)) fail(`plugins/presmium/skills lacks ${name}, a bundled skill`)
for (const name of linked) {
  if (!bundledSkills.includes(name)) fail(`plugins/presmium/skills/${name} is not a bundled skill (packages/skills presmium.skills)`)
  else checkLink(`plugins/presmium/skills/${name}`, `../../../.agents/skills/${name}`)
}

if (problems.length) {
  console.error(`skill problems:\n${problems.join('\n')}`)
  process.exit(1)
}
console.log(`skills ok: ${skills.length} skills, normalized document contract and gallery valid, commands ${[...commands.keys()].join(', ')}`)
