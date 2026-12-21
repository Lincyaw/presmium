import { createExtension } from '@blocknote/core'
import { Plugin, PluginKey, TextSelection } from '@tiptap/pm/state'
import { Decoration, DecorationSet } from '@tiptap/pm/view'
import type { Node } from '@tiptap/pm/model'
import type { EditorState } from '@tiptap/pm/state'
import type { DocumentNodeViews, NativeDocumentEditor } from './schema.tsx'
import type { DOCUMENT_EDITOR_MESSAGES } from './messages.ts'

type Labels = (typeof DOCUMENT_EDITOR_MESSAGES)['en' | 'zh-CN']
type Panel = { group: string, value: string }
type Action = { all: boolean } | { toggle: string } | { reveal: string } | Panel
interface Outline {
  closed: Set<string>
  ancestors: Map<string, string[]>
  headings: Set<string>
  tabs: Map<string, { active: string, choices: { value: string, label: string }[] }>
  panels: Map<string, Panel[]>
  decorations: DecorationSet
}
const outline = new PluginKey<Outline>('documentOutline')

// Page boundaries always win. A nested group's headings never own siblings outside that group.
function build(doc: Node, closed: Set<string>, labels: Labels, tabFor: DocumentNodeViews['tabFor'], chosen = new Map<string, string>()): Outline {
  const marks: Decoration[] = [], ancestors = new Map<string, string[]>(), headings = new Set<string>()
  const tabs: Outline['tabs'] = new Map(), panels: Outline['panels'] = new Map()
  function visit(group: Node, start: number, parents: string[], enclosing: Panel[], tabGroup?: string) {
    const stack: { id: string, level: number }[] = []
    const owners = tabGroup ? new Map<string, string>() : undefined
    if (tabGroup && owners) {
      const choices = new Map<string, string>()
      const selected = chosen.get(tabGroup)
      group.forEach(child => {
        const { value, label } = tabFor?.(tabGroup, child.attrs.id, selected) ?? { value: child.attrs.id }
        owners.set(child.attrs.id, value)
        if (!choices.has(value)) choices.set(value, label || labels.tab(choices.size + 1))
      })
      const active = selected && choices.has(selected) ? selected : choices.keys().next().value
      if (active) {
        tabs.set(tabGroup, { active, choices: Array.from(choices, ([value, label]) => ({ value, label })) })
        const prefix = tabPrefix(tabGroup) + '-' + encodeURIComponent(active)
        marks.push(Decoration.node(start - 1, start - 1 + group.nodeSize, { role: 'tabpanel', id: prefix + '-panel', 'aria-labelledby': prefix + '-tab' }))
      }
    }
    let lastOwner: string | undefined
    group.forEach((block, offset) => {
      const content = block.firstChild, id: string = block.attrs.id, pos = start + offset
      if (!content || !id) return
      const value = owners?.get(id)
      if (value !== lastOwner) stack.length = 0
      lastOwner = value
      const trail = tabGroup && value ? [...enclosing, { group: tabGroup, value }] : enclosing
      if (trail.length) panels.set(id, trail)
      const level = content.type.name === 'presmiumPage' ? 0 : content.type.name === 'heading' ? content.attrs.level ?? 1 : undefined
      if (level !== undefined) while (stack.length && stack.at(-1)!.level >= level) stack.pop()
      const path = [...parents, ...stack.map(entry => entry.id)]
      ancestors.set(id, [...path])
      if (tabGroup && value !== tabs.get(tabGroup)?.active || path.some(owner => closed.has(owner))) marks.push(Decoration.node(pos, pos + block.nodeSize, { 'data-outline-hidden': 'true' }))
      if (level !== undefined) {
        headings.add(id)
        const open = !closed.has(id)
        marks.push(Decoration.widget(pos + 2, view => {
          const button = view.dom.ownerDocument.createElement('button')
          button.type = 'button'
          button.className = 'pm-ui-disclosure__toggle pm-document-editor__outline'
          button.setAttribute('aria-expanded', String(open))
          button.setAttribute('aria-label', open ? labels.collapse : labels.expand)
          button.onclick = () => {
            const tr = view.state.tr
            // Never leave the typing caret in a paragraph about to be hidden.
            const head = tr.selection.$head
            const owner = head.node(Math.max(0, head.depth - 1)).attrs.id
            if (open && outline.getState(view.state)?.ancestors.get(owner)?.includes(id)) {
              const at = view.posAtDOM(button.parentNode!, 0)
              tr.setSelection(TextSelection.near(tr.doc.resolve(at)))
            }
            view.dispatch(tr.setMeta(outline, { toggle: id }))
          }
          return button
        }, { key: JSON.stringify([id, open]), side: -1, stopEvent: () => true, ignoreSelection: true }))
        stack.push({ id, level })
        path.push(id)
      }
      if (block.childCount > 1) visit(block.child(1), pos + 2 + content.nodeSize, path, trail,
        content.type.name === 'presmiumContainer' && content.attrs.layout === 'tabs' ? id : undefined)
    })
  }
  if (doc.firstChild) visit(doc.firstChild, 1, [], [])
  for (const id of closed) if (!headings.has(id)) closed.delete(id)
  return { closed, ancestors, headings, tabs, panels, decorations: DecorationSet.create(doc, marks) }
}

export const tabPrefix = (id: string) => 'pm-tabs-' + encodeURIComponent(id)
export const editorTabs = (state: EditorState, id: string) => outline.getState(state)?.tabs.get(id)
export function chooseTab(editor: NativeDocumentEditor, group: string, value: string) {
  editor.prosemirrorView.dispatch(editor.prosemirrorState.tr.setMeta(outline, { group, value }))
}

export const documentOutline = (labels: Labels, tabFor?: DocumentNodeViews['tabFor']) => createExtension({
  key: 'documentOutline',
  prosemirrorPlugins: [new Plugin<Outline>({
    key: outline,
    state: {
      init: (_, state) => build(state.doc, new Set(), labels, tabFor),
      apply(tr, previous) {
        const action: Action | undefined = tr.getMeta(outline)
        if (!action && !tr.docChanged && (!tr.selectionSet || !previous.closed.size && !previous.tabs.size)) return previous
        const closed = new Set(previous.closed)
        const chosen = new Map(Array.from(previous.tabs, ([id, tab]) => [id, tab.active]))
        if (action && 'group' in action) {
          chosen.set(action.group, action.value)
        } else if (action && 'all' in action) {
          closed.clear()
          if (!action.all) for (const id of previous.headings) closed.add(id)
        } else if (action && 'toggle' in action) {
          if (!closed.delete(action.toggle)) closed.add(action.toggle)
        } else {
          const id = action?.reveal ?? tr.selection.$head.node(Math.max(0, tr.selection.$head.depth - 1)).attrs.id
          if (action?.reveal) closed.delete(id)
          for (const owner of previous.ancestors.get(id) ?? []) closed.delete(owner)
          const panels = action?.reveal || tr.selectionSet ? previous.panels.get(id) ?? [] : []
          if (!tr.docChanged && closed.size === previous.closed.size && panels.every(panel => chosen.get(panel.group) === panel.value)) return previous
          for (const panel of panels) chosen.set(panel.group, panel.value)
        }
        return build(tr.doc, closed, labels, tabFor, chosen)
      },
    },
    props: { decorations: state => outline.getState(state)?.decorations },
  })],
})

export function foldedSection(editor: NativeDocumentEditor, id: string) {
  const state = outline.getState(editor.prosemirrorState)
  if (!state?.closed.has(id)) return []
  const siblings = editor.getParentBlock(id)?.children ?? editor.document
  const start = siblings.findIndex(block => block.id === id)
  const result: string[] = []
  for (const sibling of siblings.slice(start + 1)) {
    if (!state.ancestors.get(sibling.id)?.includes(id)) break
    result.push(sibling.id)
  }
  return result
}

export function showAll(editor: NativeDocumentEditor, open: boolean) {
  editor.prosemirrorView.dispatch(editor.prosemirrorState.tr.setMeta(outline, { all: open }))
  editor.domElement?.querySelectorAll('.pm-ui-disclosure[data-expanded], .pm-document-editor__atom[data-expanded]').forEach(element =>
    element.dispatchEvent(new CustomEvent('pm-fold', { detail: open })))
}

export function revealTarget(editor: NativeDocumentEditor, target: Element) {
  const id = target.closest<HTMLElement>('.bn-block-outer')?.dataset.id
  if (id) editor.prosemirrorView.dispatch(editor.prosemirrorState.tr.setMeta(outline, { reveal: id }))
  const own = target.closest('.bn-block-outer')
  for (let block = own; block; block = block.parentElement?.closest('.bn-block-outer') ?? null) {
    block.querySelector(':scope > .bn-block > .node-presmiumAtom .pm-document-editor__atom[data-expanded]')?.dispatchEvent(new CustomEvent('pm-fold', { detail: block !== own }))
    block.querySelector(':scope > .bn-block > .node-presmiumContainer .pm-ui-disclosure')?.dispatchEvent(new CustomEvent('pm-fold', { detail: true }))
  }
}
