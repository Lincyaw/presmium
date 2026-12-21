#!/usr/bin/env node
import { spawnSync } from 'node:child_process'
import { git, prereleaseTag, releasePackages, root } from './lib/release-packages.mjs'

function pnpm(args) {
  const result = spawnSync('pnpm', args, { cwd: root, stdio: 'inherit' })
  if (result.error) throw result.error
  if (result.status !== 0) throw new Error(`pnpm ${args[0]} failed (${result.status ?? result.signal})`)
}

const args = process.argv.slice(2)
if (args[0] !== 'publish') {
  if (args.includes('publish')) throw new Error('Use pnpm changeset publish [--dry-run].')
  pnpm(['exec', 'changeset', ...args])
} else {
  const dryRun = args.includes('--dry-run')
  if (args.slice(1).some(arg => arg !== '--dry-run')) throw new Error('Use pnpm changeset publish [--dry-run].')
  const packages = releasePackages()
  const tags = packages.map(pkg => pkg.name + '@' + pkg.version)
  console.log('Release scope\n' + tags.join('\n'))
  const existing = new Set(git('tag', '--list').split('\n'))
  for (const tag of tags) {
    if (existing.has(tag) && git('rev-list', '-1', 'refs/tags/' + tag) !== git('rev-parse', 'HEAD')) {
      throw new Error(`Tag ${tag} already belongs to a different commit.`)
    }
  }
  // Recursive publish skips already uploaded versions on a retry. Every filter is an exact name.
  pnpm(['-r', ...packages.flatMap(({ name }) => ['--filter', name]), 'publish',
    '--no-git-checks', '--tag', prereleaseTag() ?? 'latest', ...dryRun ? ['--dry-run'] : []])
  if (!dryRun) {
    for (const tag of tags) if (!existing.has(tag)) git('tag', '-a', tag, '-m', tag)
    console.log('git push origin ' + tags.map(tag => 'refs/tags/' + tag).join(' '))
  }
}
