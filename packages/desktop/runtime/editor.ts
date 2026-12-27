// One native window owns the full Studio, including its document, assistant and workspace service.
import { realpathSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { startStudio } from '@lincyaw/studio/desktop'

const runtime = dirname(process.argv[1]!)
const root = realpathSync(process.argv[2]!)
const presmium = join(runtime, 'node_modules/@lincyaw/presmium/bin/presmium.mjs')
const parent = process.env.PRESMIUM_STUDIO_PARENT_PIPE === '1'
delete process.env.PRESMIUM_STUDIO_PARENT_PIPE
const studio = startStudio({ dir: root, presmium, env: { ...process.env, PRESMIUM_DESKTOP_RECOVERY: join(runtime, 'editor/recovery.js') } })

let stopping = false
function stop(code = 0) {
  if (stopping) return
  stopping = true
  // Exiting also closes the workspace and assistant watchdog pipes during a pending launch.
  setTimeout(() => process.exit(code), 6000).unref()
  void studio.then(running => running.close()).finally(() => process.exit(code))
}
process.once('SIGTERM', () => stop())
process.once('SIGINT', () => stop())
if (parent) process.stdin.once('end', () => stop()).once('error', () => stop()).resume()

try {
  const running = await studio
  if (!stopping) {
    console.log(`studio  ${running.url}`)
    console.log(`editor-ready ${Math.round(performance.now())}ms`)
    await running.ended
    stop(1)
  }
} catch {
  console.error('Studio startup failed')
  stop(1)
}
