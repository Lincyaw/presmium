import { createRequire } from 'node:module'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createJiti } from 'jiti'
import { resolveInstalled } from './installation.ts'
import { COMMAND_OPTIONS, parseCommandArgs } from './command.ts'
import type { MainOptions } from './cli.ts'
export type { MainOptions } from './cli.ts'

/** Starting the editor does not need to import the compiler, exporters or MCP tool tree first. */
export async function main(argv: string[], options: MainOptions = {}): Promise<number> {
  const bundled = options.bundled ?? fileURLToPath(new URL('..', import.meta.url))
  if (argv.length === 1 && (argv[0] === '--version' || argv[0] === '-v')) {
    process.stdout.write(`${(JSON.parse(await readFile(join(bundled, 'package.json'), 'utf8')) as { version: string }).version}\n`)
    return 0
  }
  if (Object.hasOwn(COMMAND_OPTIONS, argv[0] ?? '') || argv[0]?.startsWith('-')) {
    try {
      if (parseCommandArgs(argv).values.help) {
        const { CLI_MESSAGES, systemLocale } = await import('./messages.ts')
        process.stdout.write(`${CLI_MESSAGES[systemLocale()].usage}\n`)
        return 0
      }
    } catch (error) {
      const { CLI_MESSAGES, systemLocale } = await import('./messages.ts')
      process.stderr.write(`presmium: ${error instanceof Error ? error.message : String(error)}\n\n${CLI_MESSAGES[systemLocale()].usage}\n`)
      return 2
    }
  }
  if (argv[0] === 'new') {
    const entry = resolveInstalled('create-presmium', bundled)
    if (!entry) {
      const { CLI_MESSAGES, systemLocale } = await import('./messages.ts')
      process.stderr.write(`${CLI_MESSAGES[systemLocale()].newMissing}\n`)
      return 2
    }
    const { main } = await createJiti(import.meta.url).import<{ main(argv: string[]): Promise<number> }>(entry)
    return main(argv.slice(1))
  }
  if (argv[0] === 'mcp') return (await import('./mcp-workspace.ts')).runMcpCommand(argv.slice(1), bundled)
  if (argv[0] === 'skills') return (await import('@lincyaw/skills')).main(argv.slice(1))
  if (argv[0] !== 'studio') return (await import('./cli.ts')).main(argv, options)
  let entry: string
  try { entry = createRequire(join(bundled, 'package.json')).resolve('@lincyaw/studio') }
  catch {
    const { CLI_MESSAGES, systemLocale } = await import('./messages.ts')
    process.stderr.write(`${CLI_MESSAGES[systemLocale()].studioMissing}\n`)
    return 2
  }
  const studio = await createJiti(import.meta.url).import<{ main(argv: string[], options: { presmium: string }): Promise<number> }>(entry)
  return studio.main(argv.slice(1), { presmium: options.bin ?? fileURLToPath(new URL('../bin/presmium.mjs', import.meta.url)) })
}
