import { createExtension } from '@blocknote/core'
import { Plugin, PluginKey } from '@tiptap/pm/state'
import { Decoration, DecorationSet } from '@tiptap/pm/view'
import type { EditorView } from '@tiptap/pm/view'
import type { AgentActivity, PresmiumDocument } from '@lincyaw/kernel'
import type { DocumentProjection } from './projection.ts'
import { pageId } from './projection.ts'

type ActivityState = AgentActivity['state']
interface Targets { blocks: Map<string, ActivityState>, root?: ActivityState }
const key = new PluginKey<Targets>('presmiumAgentTargets')

/** ProseMirror owns these attributes so its DOM observer never treats presence as a document edit. */
export const documentAgentTargets = createExtension({
  key: 'presmiumAgentTargets',
  prosemirrorPlugins: [new Plugin<Targets>({
    key,
    state: {
      init: () => ({ blocks: new Map() }),
      apply: (transaction, before) => transaction.getMeta(key) ?? before,
    },
    props: {
      attributes(state): Record<string, string> {
        const root = key.getState(state)?.root
        return root ? { 'data-pm-agent-target': root } : {}
      },
      decorations(state) {
        const targets = key.getState(state)
        if (!targets?.blocks.size) return DecorationSet.empty
        const marks: Decoration[] = []
        state.doc.descendants((node, position) => {
          const value = targets.blocks.get(node.attrs.id)
          if (value) marks.push(Decoration.node(position, position + node.nodeSize, { 'data-pm-agent-target': value }))
        })
        return DecorationSet.create(state.doc, marks)
      },
    },
  })],
})

export function markAgentTargets(view: EditorView, projection: DocumentProjection, document: PresmiumDocument, activities: readonly AgentActivity[]): void {
  if (view.isDestroyed) return
  const root = view.dom, targets: Targets = { blocks: new Map() }
  const mark = (id: string, state: ActivityState) => {
    if (!targets.blocks.has(id)) targets.blocks.set(id, state)
  }
  for (const activity of [...activities].sort((a, b) => Number(b.state === 'running') - Number(a.state === 'running'))) {
    let found = false
    for (const target of activity.targets) {
      let targetFound = false
      if (target.block) for (const [native, owner] of projection.owners) {
        if (owner !== target.block) continue
        const element = root.querySelector<HTMLElement>(`[data-id="${CSS.escape(native)}"]`)
        if (element) { mark(native, activity.state); targetFound = true }
      }
      if (target.step) {
        const field = root.querySelector<HTMLElement>(`[data-step-narration="${CSS.escape(target.step)}"]`)
        if (field) targetFound = true // The shared narration component owns its decorative attribute.
      }
      const section = target.section ?? (target.step ? document.steps[target.step]?.sectionId : undefined)
      if (!targetFound && section) {
        const heading = root.querySelector<HTMLElement>(`[data-document-section="${CSS.escape(section)}"]`)
        if (heading) { mark(pageId(section), activity.state); targetFound = true }
      }
      found ||= targetFound
    }
    if (!found) targets.root ??= activity.state
  }
  const before = key.getState(view.state)
  if (!before || before.root === targets.root && before.blocks.size === targets.blocks.size
    && [...targets.blocks].every(([id, state]) => before.blocks.get(id) === state)) return
  view.dispatch(view.state.tr.setMeta(key, targets).setMeta('addToHistory', false))
}
