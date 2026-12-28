import { execFile } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, lstatSync, readFileSync, rmSync } from 'node:fs'
import { mkdir, mkdtemp, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path'
import { promisify } from 'node:util'
import { gitConfigArgs, gitEnvironment } from '@lincyaw/kernel'
import { Git } from './git.ts'
import { leavesRoot } from '../domain/paths.ts'

/** Editing history owns its index and refs; project commits remain an explicit author action. */
const historyDirectory = (root: string, env: NodeJS.ProcessEnv) => join(env.XDG_STATE_HOME || join(homedir(), '.local', 'state'), 'presmium', 'history', createHash('sha256').update(root).digest('hex'))

const privateExcludes = '.presmium/\nnode_modules/\ndist/\n.deltabox/\n.deltabox-lite-state/\n'

/**
 * Removes the index lock a git command of an earlier service left in the workspace's local history when that service
 * was ended in the middle of it; every later command would fail on it. Only the workspace's host (which holds the
 * workspace's lease, so no other service uses this history) may call this. Answers whether there was one.
 */
export function clearStaleHistoryLock(root: string, env: NodeJS.ProcessEnv = process.env): boolean {
  const lock = join(historyDirectory(root, env), 'index.lock')
  if (!existsSync(lock)) return false
  rmSync(lock, { force: true })
  return true
}

export async function openLocalHistory(root: string, env: NodeJS.ProcessEnv = process.env): Promise<Git> {
  const { git, ready } = startLocalHistory(root, env, false)
  await ready
  return git
}

/** Only the host synchronizes on reopen. Give it a gated handle while a separate, private handle builds the baseline. */
export function startLocalHistory(root: string, env: NodeJS.ProcessEnv, synchronize = true, host?: {
  removedLock(): void
  failed(error: unknown): Error
}): { git: Git, ready: Promise<void> } {
  let prepared: ReturnType<typeof prepareHistory>
  try {
    if (host && clearStaleHistoryLock(root, env)) host.removedLock()
    prepared = prepareHistory(root, env, synchronize)
  } catch (error) {
    if (!host) throw error
    // Even unreadable history metadata must leave the host with a permanently gated handle.
    prepared = { history: { directory: historyDirectory(root, env), top: root }, ready: Promise.reject(error) }
  }
  const ready = host ? prepared.ready.catch((error: unknown) => { throw host.failed(error) }) : prepared.ready
  return { git: new Git(root, prepared.history, ready), ready }
}

function prepareHistory(root: string, env: NodeJS.ProcessEnv, synchronize: boolean) {
  const directory = historyDirectory(root, env)
  const existing = existsSync(join(directory, 'HEAD'))
  const project = (!existing || synchronize) && Git.isRepository(root) ? new Git(root) : undefined
  const top = existing ? readFileSync(join(directory, 'presmium-worktree'), 'utf8').trim() : project?.top ?? root
  const history = { directory, top }
  const ready = existing
    ? synchronize ? reopenHistory(new Git(root, history), directory, project) : Promise.resolve()
    : initializeHistory(root, env, directory, project)
  return { history, ready }
}

/** Earlier versions prefixed the private rules with a copy of the project's info/exclude.
 * Upgrade only that exact generated file, leaving independently edited history rules intact. */
async function reopenHistory(git: Git, directory: string, project?: Git): Promise<void> {
  if (project) {
    const file = join(directory, 'info', 'exclude')
    const current = await readFile(file, 'utf8').catch(error => { if (error.code === 'ENOENT') return ''; throw error })
    if (current.endsWith(`\n${privateExcludes}`)) {
      const path = (await project.output(['rev-parse', '--git-path', 'info/exclude'])).trim()
      const previous = await readFile(resolve(project.root, path), 'utf8').catch(error => { if (error.code === 'ENOENT') return ''; throw error })
      if (current === `${previous}\n${privateExcludes}`) await writeFile(file, privateExcludes)
    }
  }
  await captureLocalBaseline(git, ['.'], false, project)
}

async function initializeHistory(root: string, env: NodeJS.ProcessEnv, directory: string, project?: Git): Promise<void> {
  const base = dirname(directory)
  await mkdir(base, { recursive: true })
  const temporary = await mkdtemp(join(base, '.prepare-'))
  try {
    const top = project?.top ?? root
    await promisify(execFile)('git', [...gitConfigArgs(), 'init', '--bare', '--quiet', '--initial-branch=main', temporary], { env: gitEnvironment(env) })
    const git = new Git(root, { directory: temporary, top })
    await git.output(['config', 'core.bare', 'false'])
    await git.output(['config', 'core.worktree', top])
    await writeFile(join(temporary, 'presmium-worktree'), `${top}\n`)
    if (project) {
      const head = await project.run(['rev-parse', '--verify', '--quiet', 'HEAD'])
      if (head.code === 0) {
        const source = (await project.output(['rev-parse', '--absolute-git-dir'])).trim()
        await git.output(['fetch', '--quiet', '--no-tags', source, 'HEAD'])
        await git.output(['update-ref', 'refs/heads/main', (await git.output(['rev-parse', 'FETCH_HEAD'])).trim()])
        await git.output(['read-tree', 'HEAD'])
      }
      for (const key of ['user.name', 'user.email', 'core.autocrlf', 'core.eol', 'core.safecrlf', 'core.filemode', 'core.symlinks', 'core.excludesfile']) {
        const value = await project.tryOutput(['config', '--get', key])
        if (value.ok) await git.output(['config', key, value.output.trimEnd()])
      }
    }
    await writeFile(join(temporary, 'info', 'exclude'), privateExcludes)
    // Capture existing files, including unsaved project changes, as a real baseline before the first edit.
    await captureLocalBaseline(git, ['.'], true, project)
    await rename(temporary, directory)
  } finally { await rm(temporary, { recursive: true, force: true }) }
}

/** Caller owns the history queue. External edits become an explicit undo boundary before a new save. */
export async function captureLocalBaseline(git: Git, paths: string[], initial = false, project?: Git): Promise<void> {
  if (paths.some(path => isAbsolute(path) || leavesRoot(relative(git.root, resolve(git.root, path)).split(sep).join('/')) || path.split(/[\\/]/).includes('.git'))) throw new Error('history-path-outside-workspace')
  const literal = { GIT_LITERAL_PATHSPECS: '1' }
  if (!initial && !(await git.output(['status', '--porcelain=v1', '-z', '--no-renames', '--untracked-files=all', '--', ...paths], { ...literal, GIT_OPTIONAL_LOCKS: '0' }))) return
  const tracked = new Set((await git.output(['ls-files', '-z', '--', ...paths], literal)).split('\0').filter(Boolean))
  const ignored = await git.ignoredPaths(paths)
  const selected = paths.filter(path => !ignored.has(path) && (tracked.has(path) || lstatSync(join(git.root, path), { throwIfNoEntry: false })))
  if (selected.length) await git.addAll(selected, project)
  const tree = (await git.output(['write-tree'])).trim()
  const parent = await git.tryOutput(['rev-parse', '--verify', '--quiet', 'HEAD'])
  if (!initial && parent.ok && tree === (await git.output(['rev-parse', 'HEAD^{tree}'])).trim()) return
  const message = 'Synchronize local editing baseline\n\nPresmium-Baseline: true\n'
  const commit = (await git.output(['-c', 'user.name=Presmium', '-c', 'user.email=history@presmium.invalid', 'commit-tree', tree, ...parent.ok ? ['-p', parent.output.trim()] : [], '-m', message])).trim()
  await git.output(['update-ref', 'refs/heads/main', commit, parent.ok ? parent.output.trim() : '0'.repeat(commit.length)])
}
