#!/usr/bin/env node
import { assembleReleasePlan } from '@changesets/assemble-release-plan'
import { readConfig } from '@changesets/config'
import { readPreState } from '@changesets/pre'
import { readChangesets } from '@changesets/read'
import { getPackages } from '@manypkg/get-packages'
import { root } from './lib/release-packages.mjs'

// Include pending changesets that have already reached main. A branch diff would miss them.
const workspace = await getPackages(root)
const { config, errors, warnings } = await readConfig(root, workspace)
for (const warning of warnings ?? []) console.warn(warning)
if (errors?.length) throw new Error(errors.join('\n'))
const changesets = await readChangesets(root)
const { releases } = assembleReleasePlan(changesets, workspace, config, await readPreState(root))
const changes = releases.filter(r => r.newVersion && r.oldVersion !== r.newVersion)
for (const { name, oldVersion, newVersion, changesets } of changes) {
  console.log(`${name}  ${oldVersion} → ${newVersion}  ${changesets.join(', ') || 'dependency update'}`)
}
console.log(`Planned version changes: ${changes.length}`)
