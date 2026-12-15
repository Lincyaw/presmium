import { createExtension } from '@blocknote/core'
import { Plugin, PluginKey, TextSelection } from '@tiptap/pm/state'
import { Decoration, DecorationSet } from '@tiptap/pm/view'
import type { Node } from '@tiptap/pm/model'
import type { NativeDocumentEditor } from './schema.tsx'
import type { DOCUMENT_EDITOR_MESSAGES } from './messages.ts'

type Labels = (typeof DOCUMENT_EDITOR_MESSAGES)['en' | 'zh-CN']
type Action = { all: boolean } | { toggle: string } | { reveal: string }
interface Outline {
  closed: Set<string>
  ancestors: Map<string, string[]>
  headings: Set<string>
  decorations: DecorationSet
}
const outline = new PluginKey<Outline>('documentOutline')

// Page boundaries always win. A nested group's headings never own siblings outside that group.
function build(doc: Node, closed: Set<string>, labels: Labels): Outline {
  const marks: Decoration[] = [], ancestors = new Map<string, string[]>(), headings = new Set<string>()
  function visit(group: Node, start: number, parents: string[]) {
    const stack: { id: string, level: number }[] = []
    group.forEach((block, offset) => {
      const content = block.firstChild, id: string = block.attrs.id, pos = start + offset
      if (!content || !id) return
      const level = content.type.name === 'presmiumPage' ? 0 : content.type.name === 'heading' ? content.attrs.level ?? 1 : undefined
      if (level !== undefined) while (stack.length && stack.at(-1)!.level >= level) stack.pop()
      const path = [...parents, ...stack.map(entry => entry.id)]
      ancestors.set(id, [...path])
      if (path.some(owner => closed.has(owner))) marks.push(Decoration.node(pos, pos + block.nodeSize, { 'data-outline-hidden': 'true' }))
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
      if (block.childCount > 1) visit(block.child(1), pos + 2 + content.nodeSize, path)
    })
  }
  if (doc.firstChild) visit(doc.firstChild, 1, [])
  for (const id of closed) if (!headings.has(id)) closed.delete(id)
  return { closed, ancestors, headings, decorations: DecorationSet.create(doc, marks) }
}

export const documentOutline = (labels: Labels) => createExtension({
  key: 'documentOutline',
  prosemirrorPlugins: [new Plugin<Outline>({
    key: outline,
    state: {
      init: (_, state) => build(state.doc, new Set(), labels),
      apply(tr, previous) {
        const action: Action | undefined = tr.getMeta(outline)
        if (!action && !tr.docChanged && (!tr.selectionSet || !previous.closed.size)) return previous
        const closed = new Set(previous.closed)
        if (action && 'all' in action) {
          closed.clear()
          if (!action.all) for (const id of previous.headings) closed.add(id)
        } else if (action && 'toggle' in action) {
          if (!closed.delete(action.toggle)) closed.add(action.toggle)
        } else {
          const id = action?.reveal ?? tr.selection.$head.node(Math.max(0, tr.selection.$head.depth - 1)).attrs.id
          if (action?.reveal) closed.delete(id)
          for (const owner of previous.ancestors.get(id) ?? []) closed.delete(owner)
          if (!tr.docChanged && closed.size === previous.closed.size) return previous
        }
        return build(tr.doc, closed, labels)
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
  editor.domElement?.querySelectorAll('.pm-ui-disclosure[data-expanded]').forEach(element =>
    element.dispatchEvent(new CustomEvent('pm-fold', { detail: open })))
}

export function revealTarget(editor: NativeDocumentEditor, target: Element) {
  const id = target.closest<HTMLElement>('.bn-block-outer')?.dataset.id
  if (id) editor.prosemirrorView.dispatch(editor.prosemirrorState.tr.setMeta(outline, { reveal: id }))
  for (let block = target.closest('.bn-block-outer'); block; block = block.parentElement?.closest('.bn-block-outer') ?? null) {
    block.querySelector(':scope > .bn-block > .node-presmiumContainer .pm-ui-disclosure')?.dispatchEvent(new CustomEvent('pm-fold', { detail: true }))
  }
}
