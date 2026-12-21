import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { lte } from 'semver'
import { workspaceDirs } from './workspace-packages.mjs'

export const root = fileURLToPath(new URL('../..', import.meta.url))
export const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim()
const read = path => JSON.parse(readFileSync(join(root, path), 'utf8'))

export function prereleaseTag() {
  const pre = '.changeset/pre.json'
  const state = existsSync(join(root, pre)) && read(pre)
  return state.mode === 'pre' ? state.tag : undefined
}

// Use the same immutable version commit for preflight, upload and tags, including retries.
// A registry cache miss or an unrelated unpublished workspace must never widen the batch.
export function releasePackages() {
  if (git('rev-list', '--parents', '-n', '1', 'HEAD').split(' ').length !== 2) {
    throw new Error('Check out the version commit with a single parent before releasing.')
  }
  const changed = new Set(git('diff', '--name-only', '--no-renames', 'HEAD^', 'HEAD').split('\n'))
  const packages = []
  for (const dir of workspaceDirs(root)) {
    const file = dir + '/package.json'
    if (!changed.has(file)) continue
    const { name, version, private: hidden } = JSON.parse(git('show', 'HEAD:' + file))
    if (hidden) continue
    const old = git('ls-tree', '--name-only', 'HEAD^', '--', file) && JSON.parse(git('show', 'HEAD^:' + file))
    if (old && old.name === name && !old.private) {
      if (old.version === version) continue
      if (lte(version, old.version)) throw new Error(`Refusing to release ${name} from ${old.version} to ${version}`)
    }
    packages.push({ name, version })
  }
  if (!packages.length) throw new Error('No public version changes in HEAD. Nothing to release.')
  if (git('status', '--porcelain')) throw new Error('Run from a clean checkout of the version commit.')
  return packages
}
