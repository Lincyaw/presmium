import type { JsonObject } from '@lincyaw/kernel'
import { PAPER_TEMPLATES, paperName, validPaperParameters } from '@lincyaw/kernel'
import scenes from 'virtual:presmium-motion/scenes'
import type { SceneDefinition } from './scene.ts'

function isScene(value: unknown): value is SceneDefinition {
  return typeof value === 'object' && value !== null && typeof (value as SceneDefinition).create === 'function'
}

let preloading = false

/** Starts loading every scene of the deck while the page is idle, so a scene the presenter goes to is drawn at once. */
export function preloadScenes(): void {
  if (preloading || typeof window === 'undefined') return
  preloading = true
  const idle = window.requestIdleCallback ?? ((run: () => void) => setTimeout(run, 200))
  idle(() => {
    for (const load of Object.values(scenes)) void load().catch(() => undefined)
  })
}

/** The scene `name` of the deck's `scenes/`; undefined when there is no such file. */
export async function loadScene(name: string): Promise<SceneDefinition | undefined> {
  const template = paperName(name)
  if (template) {
    const { default: scene } = await import(`./paper/templates/${template}.ts`)
    if (!isScene(scene)) throw new Error('stream-definition-unsupported')
    // A live preview can arrive before its document exists on disk. Check the shipped contract here too.
    return { engine: scene.engine, async create(ctx) {
      const { scene: _binding, ...parameters } = ctx.parameters
      const { states } = PAPER_TEMPLATES[template]!
      if (ctx.durations.length !== states.length || !validPaperParameters(template, parameters as JsonObject)) {
        throw new Error('stream-parameters-invalid')
      }
      return scene.create(ctx)
    } }
  }
  const load = scenes[name]
  if (!load) return undefined
  const { default: scene } = await load()
  if (!isScene(scene)) throw new Error(`scenes/${name} has no scene as its default export, e.g. export default gsapScene(...)`)
  return scene
}
