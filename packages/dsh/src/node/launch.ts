import { spawn } from 'node:child_process'
import type { ChildProcess } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, lstatSync, mkdirSync, readFileSync, realpathSync, renameSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { delimiter, dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { machineState, NODE_RESOURCE_ARGS, nodeResourceArgs, resourceEnvironment } from '@lincyaw/kernel/node'
export { bracketIPv6, systemLocale } from '@lincyaw/kernel/node'

export type Carrier = 'web' | 'headless' | 'acp'

const PACKAGE_DIR = fileURLToPath(new URL('../..', import.meta.url))
const PACKAGE_NAME = '@lincyaw/dsh'
const WATCHDOG = join(PACKAGE_DIR, 'src', 'node', 'watchdog.mjs')
const READY_MS = 180_000
const STOP_MS = 15_000

const CARRIERS: Record<Carrier, string> = {
  web: '@deepseek-ai/dsh-web-app',
  headless: '@deepseek-ai/dsh-headless',
  acp: '@deepseek-ai/dsh-acp-app',
}

export function launchPatches(carrier: Carrier): string[] {
  return [...carrier === 'web' ? [join(PACKAGE_DIR, 'web.patch.yml')] : [], join(PACKAGE_DIR, 'profile.patch.yml')]
}

export function launchArgs(name: string, carrier: Carrier): string[] {
  return ['--profile', name, ...launchPatches(carrier).flatMap(file => ['--patch', file])]
}

export const WEB_READY = /^dsh web: (https?:\/\/\S+)$/m
/** The two lines `presmium serve` prints when it is ready: its address and the workspace root. */
export const SERVE_READY = /^serve {2}(http\S+)$/m
const SERVE_RESULT = new RegExp(`${SERVE_READY.source}|^service-busy {2}advertised$`, 'm')
export const WORKSPACE_READY = /^workspace {2}(.+)$/m

export function dshBin(from = PACKAGE_DIR): string {
  const manifest = createRequire(join(from, 'package.json')).resolve('@deepseek-ai/dsh/package.json')
  const { bin } = JSON.parse(readFileSync(manifest, 'utf8')) as { bin: string | Record<string, string> }
  return join(dirname(manifest), typeof bin === 'string' ? bin : bin.dsh!)
}

/**
 * The conversations and the host records (the workspace registry, pins, the list's cache) of one workspace:
 * `<home>/workspaces/<hash of the workspace's real path>/{sessions,storages}`. Harness lists and opens every session
 * of its session root, so a root shared by the workspaces of one home would show and reopen one workspace's chats in
 * another. The first time, this workspace's chats kept in the shared root before move into its own root, where
 * Harness's first start of the new records takes them into the workspace.
 */
export function workspaceState(dshHome: string, workspace: string): { sessions: string, storages: string } {
  const real = realpathSync(workspace)
  const dir = join(dshHome, 'workspaces', createHash('sha256').update(real).digest('hex').slice(0, 32))
  const sessions = join(dir, 'sessions')
  const storages = join(dir, 'storages')
  if (!existsSync(storages)) {
    mkdirSync(sessions, { recursive: true, mode: 0o700 })
    // Harness names a session root's project directory after the session's working directory.
    const project = `-${real.replace(/[\\/:]/g, '-')}--`
    const shared = join(dshHome, 'sessions', project)
    if (existsSync(shared) && !existsSync(join(sessions, project))) {
      try { renameSync(shared, join(sessions, project)) } catch { /* The earlier chats stay in the shared root. */ }
    }
    mkdirSync(storages, { recursive: true, mode: 0o700 })
  }
  return { sessions, storages }
}

export function launchEnv(dshHome: string, env: NodeJS.ProcessEnv = process.env, workspace?: string): Record<string, string> {
  // The native addon's shared CJS loader resolves its optional platform package from its own directory.
  // Strict pnpm installs keep that package beside the entry package instead; expose its declared dependencies.
  const nativeModules = dirname(dirname(createRequire(import.meta.url).resolve('node-addon-require-builtin/package.json')))
  const state = workspace === undefined ? undefined : workspaceState(dshHome, workspace)
  return resourceEnvironment({ DSH_HOME: dshHome, DSH_AGENTS_HOME: join(dshHome, 'agents'), DSH_TELEMETRY_MODE: 'DISABLED', PRESMIUM_MAX_THREADS: env.PRESMIUM_MAX_THREADS,
    NODE_PATH: [nativeModules, env.NODE_PATH].filter(Boolean).join(delimiter),
    ...state ? { PRESMIUM_DSH_SESSIONS: state.sessions, PRESMIUM_DSH_STORAGES: state.storages } : {},
  }, 'interactive')
}

/** The variables a launcher sets for the processes it starts; they are never inherited from its own environment. */
export function isLauncherVariable(name: string): boolean {
  return /^(?:DSH_|PRESMIUM_DSH_|PRESMIUM_MODEL_|PRESMIUM_SERVICE_|PRESMIUM_MCP_)/.test(name) || ['PRESMIUM_WORKSPACE', 'PRESMIUM_COMMAND', 'NODE_ENV', 'PORT'].includes(name)
}

export function inheritedEnv(env: NodeJS.ProcessEnv, drop: (name: string) => boolean): Record<string, string> {
  return Object.fromEntries(Object.entries(env).filter((entry): entry is [string, string] => entry[1] !== undefined && !drop(entry[0])))
}

/** The environment of the workspace server: the launcher's, without the variables of DeepSeek Harness, of its model and of the launcher, with the service token. */
export function workspaceServerEnv(env: NodeJS.ProcessEnv, serviceToken: string): Record<string, string> {
  return { ...inheritedEnv(env, name => isLauncherVariable(name) || name.startsWith('DEEPSEEK_')), PRESMIUM_SERVICE_TOKEN: serviceToken }
}

export interface LaunchedProcess {
  child: ChildProcess
  /** The first match of `pattern` in the output, once it is printed; rejects when the process ends first or takes over 3 minutes. */
  ready(pattern: RegExp): Promise<RegExpExecArray>
  /** Stops keeping the output for `ready`, once the process is ready. */
  stopBuffering(): void
  exited: Promise<void>
  /** Stop the owned watchdog: Unix signals its process group; Windows closes its process-tree job. */
  stop(): Promise<void>
}

/**
 * Starts `node <args>` under the watchdog, with the interactive thread budget at normal priority.
 * Unix descendants belong to its process group; Windows descendants inherit an owned native job.
 * Closing the launcher pipe ends that tree, including when the launcher is forcibly terminated.
 */
export function launchNode(name: string, args: string[], options: { cwd: string, env: Record<string, string>, onOutput?(text: string): void }): LaunchedProcess {
  const machine = machineState()
  const node = nodeResourceArgs('interactive', options.env, machine)
  const child = spawn(process.execPath, [...NODE_RESOURCE_ARGS, WATCHDOG, process.execPath, ...node, ...args], { cwd: options.cwd, env: resourceEnvironment(options.env, 'interactive', machine), detached: true, stdio: ['pipe', 'pipe', 'pipe'] })
  child.stdin!.on('error', () => {})
  let output: string | undefined = ''
  const waiting = new Set<() => void>()
  const read = (chunk: Buffer) => {
    const text = chunk.toString()
    options.onOutput?.(text)
    if (output === undefined) return
    output = (output + text).slice(-20_000)
    for (const check of waiting) check()
  }
  child.stdout!.on('data', read)
  child.stderr!.on('data', read)
  let ended = false
  const exited = new Promise<void>(done => child.once('exit', () => {
    ended = true
    done()
  }))
  return {
    child,
    exited,
    ready(pattern) {
      return new Promise((resolveReady, reject) => {
        const tail = () => (output ?? '').trimEnd().split('\n').slice(-12).map(line => `  ${line}`).join('\n')
        const timer = setTimeout(() => finish(new Error(`${name} did not start within ${READY_MS / 1000} s:\n${tail()}\n`)), READY_MS)
        const check = () => {
          const match = pattern.exec(output ?? '')
          if (match) finish(match)
        }
        const finish = (result: RegExpExecArray | Error) => {
          clearTimeout(timer)
          waiting.delete(check)
          if (result instanceof Error) reject(result)
          else resolveReady(result)
        }
        waiting.add(check)
        void exited.then(() => finish(new Error(`${name} ended before it was ready:\n${tail()}\n`)))
        check()
      })
    },
    stopBuffering() {
      output = undefined
    },
    async stop() {
      if (ended) return
      // The workspace must release its lease before a quick reopen. Closing the pipe lets
      // the watchdog stop it gracefully, including on Windows where kill is immediate.
      if (options.env.PRESMIUM_SERVICE_PARENT_PIPE === 'studio') child.stdin!.end()
      else child.kill('SIGTERM')
      const timer = setTimeout(() => {
        try {
          process.kill(-child.pid!, 'SIGKILL')
        } catch {
        }
      }, STOP_MS)
      await exited
      clearTimeout(timer)
    },
  }
}

export interface LaunchedWorkspaceServer {
  process: LaunchedProcess
  /** The server's address and the workspace root, once `presmium serve` printed them. */
  ready: Promise<{ url: string, root: string }>
}

/** Starts `presmium serve <dir> --port <port, default 0: a free one> [args]` with `launchNode`, in `workspaceServerEnv`. */
export function launchWorkspaceServer(options: { presmium: string, dir: string, serviceToken: string, mcpToken?: string, port?: number, args?: string[], env?: NodeJS.ProcessEnv, desktopHistoryRecovery?: boolean, onOutput?(text: string): void }): LaunchedWorkspaceServer {
  const server = launchNode('presmium serve', [options.presmium, 'serve', options.dir, '--port', String(options.port ?? 0), ...options.args ?? []], {
    cwd: options.dir,
    env: {
      ...workspaceServerEnv(options.env ?? process.env, options.serviceToken), PRESMIUM_SERVICE_PARENT_PIPE: 'studio',
      ...options.desktopHistoryRecovery ? { PRESMIUM_SERVICE_DESKTOP: '1' } : {},
      ...options.mcpToken ? { PRESMIUM_MCP_TOKEN: options.mcpToken } : {},
    },
    ...options.onOutput ? { onOutput: options.onOutput } : {},
  })
  const ready = (async () => {
    const url = (await server.ready(SERVE_RESULT))[1]
    if (!url) throw Object.assign(new Error('workspace-service-already-running'), { code: 'workspace-service-already-running' })
    const root = (await server.ready(WORKSPACE_READY))[1]!.trim()
    server.stopBuffering()
    return { url, root }
  })()
  return { process: server, ready }
}

const SIDECHAT = '@deepseek-ai/dsh-client-ui-sidechat'
const WEB_BUNDLES = [
  '@deepseek-ai/dsh-session-auto-resume',
  '@deepseek-ai/dsh-experimental-voice-input-bundle',
  '@deepseek-ai/dsh-client-ui-connectors',
  SIDECHAT,
  '@deepseek-ai/dsh-timeline',
]

export function writeProfile(dshHome: string, name: string, carrier: Carrier, bundle = PACKAGE_DIR): string {
  const dir = join(dshHome, 'profiles', name)
  mkdirSync(join(dir, 'node_modules', '@lincyaw'), { recursive: true })
  mkdirSync(join(dshHome, 'agents'), { recursive: true })
  const writeChanged = (file: string, content: string) => {
    if (!existsSync(file) || readFileSync(file, 'utf8') !== content) writeFileSync(file, content)
  }
  const manifestFile = join(dir, 'package.json')
  const saved = existsSync(manifestFile) ? JSON.parse(readFileSync(manifestFile, 'utf8')) : {}
  if (!saved || typeof saved !== 'object' || Array.isArray(saved)) throw new TypeError('Invalid profile package manifest')
  const required = ['@deepseek-ai/dsh-base', CARRIERS[carrier], PACKAGE_NAME, ...(carrier === 'web' ? WEB_BUNDLES : [])]
  // Drop the legacy execution bundle on existing installations. Leave other installed plugins alone.
  const managed = new Set(['dsh-deltabox', ...required, ...Object.values(CARRIERS)])
  const extra = Array.isArray(saved.dsh?.profile?.bundles)
    ? saved.dsh.profile.bundles.filter((name: unknown) => typeof name === 'string' && !managed.has(name))
    : []
  writeChanged(manifestFile, `${JSON.stringify({
    ...saved,
    name: `dsh-profile-${name}`,
    private: true,
    dependencies: saved.dependencies ?? {},
    dsh: { ...saved.dsh, profile: { ...saved.dsh?.profile, bundles: [...required, ...extra] } },
  }, null, 2)}\n`)
  const root = join(dir, 'cordis.yml')
  // The Host normalizes this root's comments; keep its file and the author's installed plugins intact.
  if (!existsSync(root)) writeFileSync(root, '# The profile root: an empty entry list; the tree is composed from the bundles and the patches.\n[]\n')
  if (!existsSync(join(dir, 'cordis.patch.yml'))) writeFileSync(join(dir, 'cordis.patch.yml'), '# Your patch layer for this profile (Presmium\'s settings are passed with --patch after it).\n[]\n')
  const link = join(dir, 'node_modules', PACKAGE_NAME)
  const target = realpathSync(bundle)
  let current: string | undefined
  try { current = realpathSync(link) } catch {}
  if (current !== target) {
    rmSync(link, { force: true, recursive: true })
    symlinkSync(target, link, 'junction')
  }
  if (carrier === 'web') {
    const sidechat = join(dir, 'node_modules', SIDECHAT)
    mkdirSync(dirname(sidechat), { recursive: true })
    const target = dirname(createRequire(join(bundle, 'package.json')).resolve(SIDECHAT + '/package.json'))
    let linked: string | undefined
    try { linked = realpathSync(sidechat) } catch {}
    // A manually installed package can already own this directory. Only maintain our junction.
    const entry = lstatSync(sidechat, { throwIfNoEntry: false })
    if (!entry || (entry.isSymbolicLink() && linked !== target && !saved.dependencies?.[SIDECHAT])) {
      if (entry) rmSync(sidechat, { force: true })
      symlinkSync(target, sidechat, 'junction')
    }
  }
  return dir
}
