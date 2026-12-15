import { randomUUID } from '@lincyaw/kernel'
import { foldedSection } from './outline.ts'
import type { DocumentEditorBlock, DocumentEditorInput, NativeDocumentEditor } from './schema.tsx'

/** The handle operates on complete sibling blocks, even for a partial text selection. */
export function handleBlocks(editor: NativeDocumentEditor, id: string): DocumentEditorBlock[] {
  const selected = editor.getSelection()?.blocks ?? []
  const ids = selected.some(item => item.id === id) ? selected.map(item => item.id) : [id]
  const last = ids.at(-1)!
  if (editor.getBlock(last)?.type === 'heading') ids.push(...foldedSection(editor, last))
  const parent = editor.getParentBlock(id)
  const blocks = ids.flatMap(key => editor.getBlock(key) ?? [])
  if (blocks.length !== ids.length || blocks.some(item => item.type === 'presmiumPage' || editor.getParentBlock(item)?.id !== parent?.id)) return []
  return blocks
}

export async function copyBlocks(editor: NativeDocumentEditor, blocks: DocumentEditorBlock[]) {
  const text = editor.blocksToMarkdownLossy(blocks)
  if (typeof ClipboardItem === 'undefined' || !navigator.clipboard.write) return navigator.clipboard.writeText(text)
  await navigator.clipboard.write([new ClipboardItem({
    'text/html': new Blob([editor.blocksToFullHTML(blocks)], { type: 'text/html' }),
    'text/plain': new Blob([text], { type: 'text/plain' }),
  })])
}

export function duplicateBlocks(editor: NativeDocumentEditor, blocks: DocumentEditorBlock[]) {
  const copy = (block: DocumentEditorBlock): DocumentEditorInput => ({
    ...block, id: randomUUID(), children: block.children.map(copy),
  })
  if (blocks.length) editor.insertBlocks(blocks.map(copy), blocks.at(-1)!, 'after')
}

type Target = { id: string, side: 'before' | 'after' | 'inside', element: HTMLElement }

/** A handle drag stays local to its editor. External files, text and cross-editor drops remain native. */
export function beginMove(editor: NativeDocumentEditor, id: string, event: DragEvent) {
  const root = editor.domElement, transfer = event.dataTransfer
  if (!root || !transfer || !editor.isEditable) return
  const blocks = handleBlocks(editor, id)
  if (!blocks.length) return
  const ids = new Set(blocks.map(block => block.id))
  const doc = root.ownerDocument, abort = new AbortController()
  // Keep the guide outside contenteditable: mutating a block's attributes during a
  // native drag makes ProseMirror reconcile the node and can cancel the drag.
  const guide = doc.createElement('div')
  guide.className = 'pm-document-editor__drop'
  guide.hidden = true
  doc.body.append(guide)
  function mark(next?: Target) {
    guide.hidden = !next
    if (!next) return
    const rect = next.element.getBoundingClientRect()
    const left = next.side === 'inside' ? next.element.querySelector('.pm-ui-disclosure__title, .bn-inline-content')?.getBoundingClientRect().left ?? rect.left : rect.left
    guide.style.left = left + 'px'
    guide.style.top = (next.side === 'before' ? rect.top : rect.bottom) + 'px'
    guide.style.width = (rect.right - left) + 'px'
  }
  function finish() { guide.remove(); abort.abort() }
  function locate(e: DragEvent): Target | undefined {
    let outer = (e.target as Element)?.closest<HTMLElement>('.bn-block-outer')
    if (!outer || !root?.contains(outer)) return
    // Moving left of a nested row targets the end of its parent.
    while (e.clientX < outer.getBoundingClientRect().left) {
      const parent: HTMLElement | null | undefined = outer.parentElement?.closest('.bn-block-outer')
      if (!parent) break
      outer = parent
    }
    for (let at: HTMLElement | null = outer; at; at = at.parentElement?.closest('.bn-block-outer') ?? null) {
      if (ids.has(at.dataset.id!)) return
    }
    const target = editor.getBlock(outer.dataset.id!)
    if (!target) return
    const owner = editor.getParentBlock(target)
    if (owner && owner.type !== 'presmiumContainer' && blocks.some(item => !['paragraph', 'heading', 'quote', 'bulletListItem', 'numberedListItem', 'checkListItem'].includes(item.type))) return
    const rect = outer.getBoundingClientRect()
    const list = ['bulletListItem', 'numberedListItem', 'checkListItem'].includes(target.type)
      && blocks.every(item => ['bulletListItem', 'numberedListItem', 'checkListItem'].includes(item.type))
    const header = outer.querySelector<HTMLElement>(list ? ':scope > .bn-block > .bn-block-content' : ':scope > .bn-block > .node-presmiumContainer .pm-ui-disclosure')
    if (header && e.clientX > header.getBoundingClientRect().left + header.getBoundingClientRect().height && e.clientY >= header.getBoundingClientRect().top) {
      return { id: target.id, side: 'inside', element: header }
    }
    const before = target.type !== 'presmiumPage' && e.clientY < rect.top + rect.height / 2
    const anchor = before ? target.id : foldedSection(editor, target.id).at(-1) ?? target.id
    return { id: anchor, side: before ? 'before' : 'after', element: outer }
  }
  const options = { capture: true, signal: abort.signal }
  doc.addEventListener('dragover', e => {
    if (!root.contains(e.target as Node)) { mark(); return }
    e.preventDefault()
    e.stopImmediatePropagation()
    const current = locate(e)
    mark(current)
    if (e.dataTransfer) e.dataTransfer.dropEffect = current ? 'move' : 'none'
  }, options)
  doc.addEventListener('drop', e => {
    const target = root.contains(e.target as Node) ? locate(e) : undefined
    finish()
    if (!root.contains(e.target as Node)) return
    e.preventDefault()
    e.stopImmediatePropagation()
    if (!target || editor.prosemirrorView.isDestroyed) return
    const moving = blocks.flatMap(item => editor.getBlock(item.id) ?? [])
    if (moving.length !== blocks.length) return
    editor.transact(() => {
      editor.removeBlocks(moving)
      if (target.side === 'inside') {
        const parent = editor.getBlock(target.id)!
        editor.updateBlock(parent, { children: [...moving, ...parent.children] })
      } else editor.insertBlocks(moving, target.id, target.side)
    })
    if (target.side === 'inside') {
      root.querySelector(`[data-id="${CSS.escape(target.id)}"] .pm-ui-disclosure`)?.dispatchEvent(new CustomEvent('pm-fold', { detail: true }))
    }
    requestAnimationFrame(() => {
      if (!editor.prosemirrorView.isDestroyed) editor.focus()
    })
  }, options)
  doc.addEventListener('dragend', finish, options)
}
