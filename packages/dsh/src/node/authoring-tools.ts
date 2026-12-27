import type { DocumentBinding } from './bindings.ts'
import type { DshAgent, DshContext } from './dsh-types.ts'

interface AgentPresets {
  composedPreset(ctx: DshContext): string | undefined
  serviceFor(agent: DshAgent, name: 'planMode'): {
    get(agent: DshAgent): { active: boolean, pending?: boolean }
  } | undefined
}

type Selection = Pick<DocumentBinding, 'editor'> | undefined
export type AuthoringMode = 'workspace' | 'document' | 'plan'
const installed = new WeakMap<DshAgent, AuthoringMode>()

/** A new session can already have an active preset before its first turn records that selection. */
export function selectedAuthoringMode(agent: DshAgent, binding: Selection): AuthoringMode {
  if (!binding?.editor?.clientId) return 'workspace'
  const presets = agent.ctx.get('agentPresets') as AgentPresets | undefined
  if (presets?.composedPreset(agent.ctx) !== 'authoring') return 'workspace'
  // The plan service is isolated in the preset. A queued choice applies to its next model request.
  const mode = presets.serviceFor(agent, 'planMode')?.get(agent)
  return (mode?.pending ?? mode?.active) ? 'plan' : 'document'
}

/** Keep prompts and dispatch on the installed schema through idle candidate suspension and in-flight calls. */
export function isDocumentAuthor(agent: DshAgent, binding: Selection): boolean {
  return (installed.get(agent) ?? selectedAuthoringMode(agent, binding)) !== 'workspace'
}

export function documentReadOnly(agent: DshAgent, binding: Selection): boolean {
  return (installed.get(agent) ?? selectedAuthoringMode(agent, binding)) === 'plan'
}

const PLAN = 'You are in plan mode. Inspect the open document with presmium__read and look up components with presmium__find. Do not modify the document. When ready, call exit_plan_mode with the complete plan in Markdown, starting with a # heading, as the only and final call of this response. Wait for approval or an explicit mode change. If review is unavailable, ask the author to switch modes.'

export function installAuthoringTools(agent: DshAgent, mode: AuthoringMode): () => void {
  installed.set(agent, mode)
  if (mode === 'workspace') return () => installed.delete(agent)
  // These plugins publish standalone instructions even when DSH has removed their tool declarations.
  const { tools, systemPrompt } = agent.ctx
  const dispose = [
    tools.restrict({ allow: mode === 'plan' ? ['skill', 'exit_plan_mode'] : ['skill'] }),
    systemPrompt.section({ name: 'plan:policy', order: 120, text: mode === 'plan' ? PLAN : '' }),
    ...['tool:bash', 'tool:pwsh', 'tool:web_fetch', 'tool:web_search', 'timeline:planning'].map(name =>
      systemPrompt.section({ name, order: 120, text: '' })),
    ...['timeline:state', 'timeline:maintenance'].map(name =>
      systemPrompt.context({ name, order: 120, text: '' })),
  ]
  return () => {
    installed.delete(agent)
    for (const stop of dispose) stop()
  }
}
