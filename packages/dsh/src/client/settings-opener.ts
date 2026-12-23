import { MODEL_SETTINGS } from './contract.ts'
import { MODELS_FRAGMENT } from './launch-target.ts'

type OpenSection = (id: string) => void

let remembered: OpenSection | undefined
let modelsAvailable = false
let modelsRequested = false

/** The onboarding shell and the real Models contribution can mount in either order. */
function showRequestedModels(): void {
  if (!remembered || !modelsAvailable || (!modelsRequested && location.hash !== MODELS_FRAGMENT)) return
  modelsRequested = false
  if (location.hash === MODELS_FRAGMENT) history.replaceState(history.state, '', '#presmium?assistant=1')
  remembered(MODEL_SETTINGS.section)
}

export function setModelsAvailable(available: boolean): void {
  modelsAvailable = available
  if (available) queueMicrotask(showRequestedModels)
  else modelsRequested = false
}

export function requestModelSettings(): void {
  modelsRequested = true
  showRequestedModels()
}

/**
 * Keeps the settings shell's `openSection`, which it hands only to the onboarding steps it mounts (Presmium's welcome
 * notice and the step in place of the DeepSeek sign-in, both at every page load), so other places can open a section.
 */
export function rememberOpenSection(openSection: OpenSection | undefined): void {
  if (openSection) {
    remembered = openSection
    queueMicrotask(showRequestedModels)
  }
}

export function openSpeechSettings(): boolean {
  if (!remembered) return false
  remembered('presmium-speech')
  return true
}

export function openMcpSettings(): boolean {
  if (!remembered) return false
  remembered('presmium-mcp')
  return true
}
