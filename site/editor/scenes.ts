import type { SceneDefinition } from '@lincyaw/addon-motion/scene'

// The static host supplies the same lazy scene registry as the Node motion plugin.
const scenes: Record<string, () => Promise<{ default: SceneDefinition }>> = Object.create(null)
export default scenes
