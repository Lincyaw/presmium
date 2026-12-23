#!/usr/bin/env node
import { spawn } from 'node:child_process'

const GRACE_MS = 5000

const [command, ...args] = process.argv.slice(2)
if (!command) {
  process.stderr.write('usage: watchdog.mjs <command> [args...]\n')
  process.exit(2)
}

const windowsJob = process.platform === 'win32' ? (await import('./watchdog-windows.mjs')).ownedWindowsJob() : undefined

const group = (signal) => {
  if (windowsJob) { windowsJob(); return }
  try {
    process.kill(-process.pid, signal)
  } catch {
  }
}

// A workspace service understands EOF. Do not interrupt its Git processes or send a
// second termination signal while it drains writes and releases the workspace lease.
const workspace = process.env.PRESMIUM_SERVICE_PARENT_PIPE === 'studio'
const child = spawn(command, args, { stdio: [workspace ? 'pipe' : 'ignore', 'inherit', 'inherit'] })
child.stdin?.on('error', () => {})
let ending = false
const end = () => {
  if (ending) return
  ending = true
  if (workspace) child.stdin.end()
  else group('SIGTERM')
  setTimeout(() => group('SIGKILL'), GRACE_MS).unref()
}

process.on('SIGTERM', end)
process.on('SIGINT', end)
process.stdin.on('end', end).on('close', end).on('error', end)
process.stdin.resume()
child.on('error', (error) => {
  process.stderr.write(`watchdog: ${error.message}\n`)
  process.exit(1)
})
child.on('exit', () => group('SIGKILL'))
