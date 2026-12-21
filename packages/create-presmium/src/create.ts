import { skillDirectory } from '@lincyaw/skills'
import { randomUUID } from 'node:crypto'
import { DOCUMENT_ENTRY } from '@lincyaw/kernel/contracts/document'
import { ranksAfter } from '@lincyaw/kernel/document-tree'
import type { PresmiumDocument } from '@lincyaw/kernel'
import { spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, symlinkSync, writeFileSync } from 'node:fs'
import { basename, dirname, join } from 'node:path'
import type { Locale, Messages } from './messages.ts'
import { projectPath, projectVersions, templateDir, templateFiles } from './templates.ts'

export type ProjectKind = 'document' | 'workspace' | 'plugin' | 'site'
export type SiteTheme = 'course' | 'docs' | 'showcase'

export const KINDS: readonly ProjectKind[] = ['document', 'workspace', 'plugin', 'site']
export const SITE_THEMES: readonly SiteTheme[] = ['course', 'docs', 'showcase']

export const VERSION = (JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')) as { version: string }).version

const SKILLS: Record<ProjectKind, string[]> = {
  document: ['presmium-author', 'presmium-animate', 'presmium-figure'],
  workspace: ['presmium-author', 'presmium-animate', 'presmium-figure'],
  site: ['presmium-author', 'presmium-animate', 'presmium-figure'],
  plugin: ['presmium-develop', 'presmium-author'],
}

export const FIRST_DOCUMENT = 'intro'

const PACKAGE_NAME = /^(?:@[a-z0-9][a-z0-9._~-]*\/)?[a-z0-9][a-z0-9._~-]*$/

export interface ProjectOptions {
  kind: ProjectKind
  dir: string
  title: string
  name: string
  git: boolean
  theme?: SiteTheme
  t: Messages
  /** The messages the project's own files are written in, and their language; the command's messages when absent. */
  content?: Messages
  lang?: Locale
}

export class CreateError extends Error {
  usage: boolean

  constructor(message: string, usage = false) {
    super(message)
    this.usage = usage
  }
}

export function isValidPackageName(name: string): boolean {
  return name.length <= 214 && PACKAGE_NAME.test(name)
}

export function packageNameFor(dir: string): string {
  const name = basename(dir).toLowerCase().replace(/[^a-z0-9._~-]+/g, '-').replace(/^[._~-]+/, '')
  return name || 'presmium-project'
}

export function pluginIdFor(packageName: string): string {
  return packageName.replace(/^@/, '').replace('/', '.')
}

export function assertEmpty(dir: string, t: Messages): void {
  if (existsSync(dir) && readdirSync(dir).length > 0) throw new CreateError(t.notEmpty(dir))
}

export function createProject(options: ProjectOptions): void {
  const { kind, dir, title, name, t } = options
  const c = options.content ?? t
  assertEmpty(dir, t)
  if (!isValidPackageName(name)) throw new CreateError(t.badName(name))
  mkdirSync(dir, { recursive: true })
  const versions = projectVersions()
  const devDependencies = { '@lincyaw/presmium': `^${versions['@lincyaw/presmium']}` }
  const document = (to: string, documentTitle: string) => {
    copyTemplate('document/default', to, (path, text) => {
      if (path !== DOCUMENT_ENTRY) return text
      const value = JSON.parse(text) as PresmiumDocument
      value.id = randomUUID()
      // The project's first document, at the top level of its document tree.
      value.placement = { parent: null, rank: ranksAfter(null, 1)[0]! }
      value.metadata.title = documentTitle
      if (options.lang) value.metadata.lang = options.lang
      for (const section of Object.values(value.sections)) if (section.title === '{{title}}') section.title = documentTitle
      return `${JSON.stringify(value, null, 2)}\n`
    })
  }
  if (kind === 'document') {
    document(dir, title)
    copyTemplate('workspace', dir, unchanged, path => path === '.gitignore' || path === 'pnpm-workspace.yaml')
    writePackage(dir, { name, private: true, type: 'module', scripts: { dev: 'presmium dev', check: 'presmium check', build: 'presmium build' }, devDependencies })
  } else if (kind === 'workspace') {
    copyTemplate('workspace', dir, (path, text) => path === 'presmium.workspace.yaml' ? text.replace(/^title: .*$/m, () => `title: ${JSON.stringify(title)}`) : text)
    document(join(dir, FIRST_DOCUMENT), c.firstDocument)
    writePackage(dir, { name, private: true, type: 'module', scripts: { serve: 'presmium serve', check: `presmium check ${FIRST_DOCUMENT}`, build: 'presmium build' }, devDependencies })
  } else if (kind === 'site') {
    copyTemplate('workspace', dir, unchanged, path => path === '.gitignore' || path === 'pnpm-workspace.yaml')
    const theme = options.theme ?? 'course'
    const params = theme === 'showcase'
      ? { accent: 'violet', typography: 'sans', contentWidth: 'wide' }
      : { accent: 'blue', typography: 'sans', contentWidth: 'comfortable' }
    const strings: Record<string, string> = { ...c.site, title, theme, ...params }
    copyTemplate('site', dir, (path, text) => {
      if (path.endsWith('.json') || path.endsWith(DOCUMENT_ENTRY)) {
        const value = JSON.parse(text, (_key, value: unknown) => typeof value === 'string' ? value.replace(/\{\{(\w+)\}\}/g, (token, key: string) => strings[key] ?? token) : value) as Record<string, unknown>
        if (path.endsWith(DOCUMENT_ENTRY)) { value.id = randomUUID(); value.placement = { parent: null, rank: ranksAfter(null, 1)[0]! } }
        return `${JSON.stringify(value, null, 2)}\n`
      }
      if (path === 'presmium.workspace.yaml') return text.replace(/\{\{(\w+)\}\}/g, (token, key: string) => key in strings ? JSON.stringify(strings[key]) : token)
      return text
    })
    writePackage(dir, { name, private: true, type: 'module', scripts: { serve: 'presmium serve', check: 'presmium check intro', build: 'presmium build' }, devDependencies })
  } else {
    copyTemplate('plugin', dir, (_, text) => text
      .replaceAll('{{name}}', () => name)
      .replaceAll('{{id}}', () => pluginIdFor(name))
      .replace(/\{\{version:([\w-]+)\}\}/g, (_, key) => versions['@lincyaw/' + key]!))
  }
  if (kind !== 'plugin') {
    writeFileSync(join(dir, 'README.md'), c.readme(kind, title))
    writeFileSync(join(dir, 'AGENTS.md'), c.agentsFile(kind, title))
  }
  agentFiles(dir, SKILLS[kind])
  // Claude Code reads a project's MCP servers from .mcp.json; `presmium mcp` finds the running studio or serve itself.
  if (kind !== 'plugin') writeFileSync(join(dir, '.mcp.json'), `${JSON.stringify({ mcpServers: { presmium: { command: 'presmium', args: ['mcp'] } } }, null, 2)}\n`)
  if (options.git) gitInit(dir, title)
}

const unchanged = (_path: string, text: string): string => text

const TEXT = /(?:\.(?:md|tsx?|mts|jsx?|mjs|json|pmd|ya?ml|css|html|txt)|(?:^|[\\/])\.gitignore)$/

function copyTemplate(template: string, to: string, edit: (path: string, text: string) => string, only: (path: string) => boolean = () => true): void {
  const from = template.startsWith('skills/') ? skillDirectory(template.slice(7)) : templateDir(template)
  if (!existsSync(from)) throw new Error(`${from} is missing`)
  for (const stored of templateFiles(from)) {
    const path = projectPath(stored)
    if (!only(path)) continue
    const content = readFileSync(join(from, stored))
    mkdirSync(dirname(join(to, path)), { recursive: true })
    writeFileSync(join(to, path), TEXT.test(path) ? edit(path, content.toString('utf8')) : content)
  }
}

function writePackage(dir: string, pkg: Record<string, unknown>): void {
  writeFileSync(join(dir, 'package.json'), `${JSON.stringify(pkg, null, 2)}\n`)
}

function agentFiles(dir: string, skills: string[]): void {
  for (const skill of skills) copyTemplate('skills/' + skill, join(dir, '.agents/skills', skill), unchanged)
  mkdirSync(join(dir, '.claude'), { recursive: true })
  try {
    symlinkSync('../.agents/skills', join(dir, '.claude/skills'), 'dir')
  } catch {
    cpSync(join(dir, '.agents/skills'), join(dir, '.claude/skills'), { recursive: true })
  }
  try {
    symlinkSync('AGENTS.md', join(dir, 'CLAUDE.md'))
  } catch {
    writeFileSync(join(dir, 'CLAUDE.md'), '@AGENTS.md\n')
  }
}

function gitInit(dir: string, title: string): void {
  const inside = spawnSync('git', ['rev-parse', '--is-inside-work-tree'], { cwd: dir, encoding: 'utf8' })
  if (inside.error || inside.stdout.trim() === 'true') return
  // The Pages workflow publishes on pushes to main, whatever the machine's default branch is.
  if (spawnSync('git', ['init', '--quiet', '--initial-branch=main'], { cwd: dir, stdio: 'ignore' }).status !== 0) return
  // The project as made is the first version, so the history starts from it; without the person's git identity the
  // commit is Presmium's, as the studio's versions are.
  const email = spawnSync('git', ['config', 'user.email'], { cwd: dir, encoding: 'utf8' })
  const identity = email.status === 0 && email.stdout.trim() ? [] : ['-c', 'user.name=Presmium', '-c', 'user.email=presmium@presmium.invalid']
  spawnSync('git', ['add', '-A'], { cwd: dir, stdio: 'ignore' })
  spawnSync('git', [...identity, '-c', 'commit.gpgSign=false', 'commit', '--quiet', '--no-verify', '-m', title], { cwd: dir, stdio: 'ignore' })
}
