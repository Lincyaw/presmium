import { createContext, useContext, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { BlockNoteSchema, createBlockSpec, createInlineContentSpec, defaultBlockSpecs, defaultInlineContentSpecs, defaultStyleSpecs } from '@blocknote/core'
import type { Block, BlockNoteEditor, PartialBlock, StyleConfig, StyleSpec } from '@blocknote/core'
import { createReactBlockSpec, createReactInlineContentSpec, useBlockNoteEditor, useEditorState } from '@blocknote/react'
import type { DefaultReactSuggestionItem } from '@blocknote/react'
import { DOCUMENT_IMAGE_MEDIA_TYPES } from '@lincyaw/kernel'
import type { ReferenceTarget } from '@lincyaw/kernel'
import { PmButton, PmTabs } from '../components.tsx'
import { chooseTab, editorTabs, tabPrefix } from './outline.ts'
import { tableIdentityExtension } from './table-identities.ts'
import { documentColorStyles } from './colors.ts'
import { DOCUMENT_EDITOR_MESSAGES } from './messages.ts'
import { DOCUMENT_EDITOR_LOCALE, mathBlock, mathInline } from './math.tsx'

export interface DocumentNodeViews {
  tabFor?(container: string, nativeId: string, active?: string): { value: string, label?: string }
  renderBlock?(id: string, kind: string): ReactNode
  renderInline?(id: string, kind: string, label: string): ReactNode
  /** An inline reference to a document, a page or a block: the current title, its preview and the way to it. */
  renderReference?(target: ReferenceTarget, label: string | undefined, fallback: string, replace: (target: ReferenceTarget, title: string) => void): ReactNode
  /** A synced block: the source's current content, read-only. */
  renderEmbed?(id: string, source: { document: string, block: string }, replace: (source: { document: string, block: string }) => void): ReactNode
  /** The link that inserts the native block's document block as a synced block elsewhere; none when it has none yet. */
  syncedLink?(nativeBlockId: string): string | undefined
  copySyncedLink?(link: string): void
  reportCopy?(success: boolean): void
  /** More slash menu items, controls rendered with the editor (suggestion menus, dialogs), and plain text pasted. */
  slashItems?(editor: NativeDocumentEditor): DefaultReactSuggestionItem[]
  editorChildren?(editor: NativeDocumentEditor): ReactNode
  pasteText?(text: string, editor: NativeDocumentEditor): boolean
  /** Where the host serves the visual formula editor (MathLive's module and its `fonts/`); formulas are LaTeX only without it. */
  mathEditor?: string
}
export const DOCUMENT_NODE_VIEWS = createContext<DocumentNodeViews>({})

const page = createBlockSpec({
  type: 'presmiumPage',
  propSchema: { sectionId: { default: '' }, level: { default: 1, values: [1, 2, 3, 4, 5, 6] as const } },
  content: 'inline',
}, {
  render: block => {
    const heading = document.createElement(`h${block.props.level}`)
    heading.className = 'pm-document-editor__page-title'
    heading.dataset.documentSection = block.props.sectionId
    return { dom: heading, contentDOM: heading }
  },
})()

interface DisclosureEditor {
  isEditable: boolean
  prosemirrorState: NativeDocumentEditor['prosemirrorState']
  onSelectionChange(callback: () => void): () => void
}

function useDisclosure(editor: DisclosureEditor, id: string, enabled: boolean, initial: boolean) {
  const [expanded, setExpanded] = useState(initial)
  const header = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const element = header.current
    if (!enabled || !element) return
    const update = (event: Event) => setExpanded((event as CustomEvent<boolean>).detail)
    element.addEventListener('pm-fold', update)
    return () => element.removeEventListener('pm-fold', update)
  }, [enabled])
  // Indenting a sibling or following a link can place the caret inside a closed group.
  useEffect(() => {
    if (expanded || !enabled || !editor.isEditable) return
    return editor.onSelectionChange(() => {
      const { $head } = editor.prosemirrorState.selection
      for (let depth = $head.depth - 1; depth > 0; depth--) {
        if ($head.node(depth).attrs.id === id) {
          setExpanded(true)
          break
        }
      }
    })
  }, [editor, id, expanded, enabled])
  return { expanded, setExpanded, header }
}

function ContainerTabs({ id, title }: { id: string, title: string }) {
  const editor = useBlockNoteEditor(documentEditorSchema)
  const t = DOCUMENT_EDITOR_MESSAGES[useContext(DOCUMENT_EDITOR_LOCALE)]
  const tabs = useEditorState({ editor, selector: ({ editor }) => editorTabs(editor.prosemirrorState, id) })
  return <div className="pm-document-editor__tabs" contentEditable={false}>
    {title}
    {tabs && <PmTabs label={title || t.tabs} idPrefix={tabPrefix(id)} value={encodeURIComponent(tabs.active)}
      tabs={tabs.choices.map(({ value, label }) => ({ value: encodeURIComponent(value), label }))}
      onValueChange={value => chooseTab(editor, id, decodeURIComponent(value))} />}
  </div>
}

const atom = createReactBlockSpec({
  type: 'presmiumAtom',
  propSchema: { entityId: { default: '' }, kind: { default: '' }, label: { default: '' }, mediaAsset: { default: '' } },
  content: 'none',
}, {
  render: function Atom({ block, editor }) {
    const views = useContext(DOCUMENT_NODE_VIEWS)
    const t = DOCUMENT_EDITOR_MESSAGES[useContext(DOCUMENT_EDITOR_LOCALE)]
    const nested = block.props.kind === 'component' && block.children.length > 0
    const { expanded, setExpanded, header } = useDisclosure(editor, block.id, nested, false)
    const preview = views.renderBlock?.(block.props.kind === 'figure' ? block.id : block.props.entityId, block.props.kind) ?? (block.props.label || block.props.kind)
    return <div ref={header} className="pm-document-editor__atom" contentEditable={false} data-expanded={nested ? expanded : undefined}>
      {nested && <PmButton variant="ghost" icon={expanded ? 'chevron-down' : 'chevron-right'} aria-expanded={expanded}
        onClick={() => setExpanded(!expanded)}>{t.componentContent}</PmButton>}
      {nested ? <div hidden={expanded}>{preview}</div> : preview}
    </div>
  },
})()

const container = createReactBlockSpec({
  type: 'presmiumContainer',
  propSchema: { entityId: { default: '' }, layout: { default: 'stack', values: ['stack', 'columns', 'tabs'] as const }, title: { default: '' },
    fold: { default: 'none', values: ['none', 'closed', 'open'] as const } },
  content: 'none',
}, {
  render: function Container({ block, editor }) {
    const t = DOCUMENT_EDITOR_MESSAGES[useContext(DOCUMENT_EDITOR_LOCALE)]
    const { title, fold } = block.props
    const { expanded, setExpanded, header } = useDisclosure(editor, block.id, fold !== 'none', editor.isEditable || fold === 'open')
    if (block.props.layout === 'tabs') return <ContainerTabs id={block.id} title={title} />
    if (fold === 'none') return <div className="pm-document-editor__container-label" contentEditable={false}>{title || block.props.layout}</div>
    return <div ref={header} className="pm-ui-disclosure" contentEditable={false} data-expanded={expanded}>
      <button type="button" className="pm-ui-disclosure__toggle" aria-label={expanded ? t.collapse : t.expand}
        aria-expanded={expanded} onClick={() => setExpanded(!expanded)} />
      {editor.isEditable ? <input className="pm-ui-disclosure__title" aria-label={t.foldTitle} placeholder={t.details}
        value={title} onChange={event => editor.updateBlock(block, { props: { title: event.target.value } })}
        onKeyDown={event => {
          event.stopPropagation()
          if (event.nativeEvent.isComposing || event.key !== 'Enter') return
          event.preventDefault()
          setExpanded(true)
          // An empty partial block uses the document schema’s default paragraph.
          const child = block.children[0] ?? editor.updateBlock(block, { children: [{}] }).children[0]
          if (child) requestAnimationFrame(() => {
            editor.setTextCursorPosition(child, 'start')
            editor.focus()
          })
        }} /> : title || t.details}
    </div>
  },
})()

const inline = createReactInlineContentSpec({
  type: 'presmiumInline',
  propSchema: { entityId: { default: '' }, kind: { default: '' }, label: { default: '' } },
  content: 'none',
}, {
  render: ({ inlineContent }) => {
    const views = useContext(DOCUMENT_NODE_VIEWS)
    const { entityId, kind, label } = inlineContent.props
    return <span className="pm-document-editor__inline" contentEditable={false}>
      {views.renderInline?.(entityId, kind, label) ?? label}
    </span>
  },
})

const reference = createReactInlineContentSpec({
  type: 'presmiumReference',
  propSchema: { document: { default: '' }, section: { default: '' }, block: { default: '' }, label: { default: '' }, fallback: { default: '' } },
  content: 'none',
}, {
  render: ({ inlineContent, updateInlineContent, editor }) => {
    const views = useContext(DOCUMENT_NODE_VIEWS)
    const { document, section, block, label, fallback } = inlineContent.props
    const target: ReferenceTarget = { document, ...section ? { section } : {}, ...block ? { block } : {} }
    return <span className="pm-document-editor__reference" contentEditable={false}>{views.renderReference?.(target, label || undefined, fallback, (next, title) => {
      if (editor.isEditable) updateInlineContent({ type: 'presmiumReference', props: { document: next.document, section: next.section ?? '', block: next.block ?? '', label, fallback: title } })
    }) ?? (label || fallback)}</span>
  },
})

const embed = createReactBlockSpec({
  type: 'presmiumEmbed',
  propSchema: { document: { default: '' }, block: { default: '' } },
  content: 'none',
}, {
  render: ({ block, editor }) => {
    const views = useContext(DOCUMENT_NODE_VIEWS)
    return <div className="pm-document-editor__embed" contentEditable={false}>{views.renderEmbed?.(block.id, { document: block.props.document, block: block.props.block }, source => {
      const current = editor.getBlock(block.id)
      if (editor.isEditable && current?.type === 'presmiumEmbed' && current.props.document === block.props.document && current.props.block === block.props.block)
        editor.updateBlock(current, { type: 'presmiumEmbed', props: source })
    })}</div>
  },
})()

const table = { ...defaultBlockSpecs.table, extensions: [...defaultBlockSpecs.table.extensions ?? [], tableIdentityExtension] }
const image: typeof defaultBlockSpecs.image = { ...defaultBlockSpecs.image, implementation: { ...defaultBlockSpecs.image.implementation,
  meta: { ...defaultBlockSpecs.image.implementation.meta, fileBlockAccept: [...DOCUMENT_IMAGE_MEDIA_TYPES] },
  render(block, editor) {
    const nativeRender = defaultBlockSpecs.image.implementation.render!
    if (block.props.url) return nativeRender.call(this, block, editor)
    const host = document.createElement('div')
    let rendered = nativeRender.call(this, block, editor)
    host.appendChild(rendered.dom)
    // The native empty-image view starts a loader but does not restore its
    // picker after failure. Own this render boundary, retaining native controls.
    const stopUpload = editor.onUploadEnd(blockId => {
      if (blockId !== block.id) return
      const current = editor.getBlock(block.id)
      if (!current || current.type !== 'image' || current.props.url) return
      rendered.destroy?.()
      rendered = nativeRender.call(this, { ...block, props: current.props }, editor)
      host.replaceChildren(rendered.dom)
    })
    return { dom: host, destroy: () => { stopUpload(); rendered.destroy?.() } }
  },
} }

function clipboardStyle<Config extends StyleConfig>(spec: StyleSpec<Config>): StyleSpec<Config> {
  return { ...spec, implementation: { ...spec.implementation, mark: spec.implementation.mark.extend({ addPasteRules: () => [] }) } }
}

// The document format allows inline code to coexist with other text marks.
const inlineCode: typeof defaultStyleSpecs.code = { ...defaultStyleSpecs.code, implementation: {
  ...defaultStyleSpecs.code.implementation,
  mark: defaultStyleSpecs.code.implementation.mark.extend({ excludes: 'code' }),
} }

// HTML already carries formatting; its literal text must not run through inline Markdown paste rules again.
const clipboardStyles = {
  ...defaultStyleSpecs, ...documentColorStyles,
  bold: clipboardStyle(defaultStyleSpecs.bold), italic: clipboardStyle(defaultStyleSpecs.italic),
  strike: clipboardStyle(defaultStyleSpecs.strike), code: clipboardStyle(inlineCode),
}

// A source newline occupies one cursor position, distinct from Shift+Enter's hard break.
const softBreak = createInlineContentSpec({ type: 'presmiumSoftBreak', propSchema: {}, content: 'none' } as const, {
  render: () => ({ dom: document.createElement('br') }),
})

/** An editing projection. The product document schema remains owned by the kernel. */
export const documentEditorSchema = BlockNoteSchema.create({
  blockSpecs: {
    paragraph: defaultBlockSpecs.paragraph, heading: defaultBlockSpecs.heading,
    bulletListItem: defaultBlockSpecs.bulletListItem, numberedListItem: defaultBlockSpecs.numberedListItem,
    checkListItem: defaultBlockSpecs.checkListItem, quote: defaultBlockSpecs.quote,
    codeBlock: defaultBlockSpecs.codeBlock, table, image,
    presmiumPage: page, presmiumAtom: atom, presmiumContainer: container, presmiumMath: mathBlock, presmiumEmbed: embed,
  },
  inlineContentSpecs: { ...defaultInlineContentSpecs, presmiumInline: inline, presmiumMathInline: mathInline, presmiumReference: reference, presmiumSoftBreak: softBreak },
  styleSpecs: clipboardStyles,
})
export const commentEditorSchema = BlockNoteSchema.create({
  blockSpecs: {
    paragraph: defaultBlockSpecs.paragraph, heading: defaultBlockSpecs.heading,
    bulletListItem: defaultBlockSpecs.bulletListItem, numberedListItem: defaultBlockSpecs.numberedListItem,
    checkListItem: defaultBlockSpecs.checkListItem, quote: defaultBlockSpecs.quote,
    codeBlock: defaultBlockSpecs.codeBlock, table, presmiumAtom: atom, presmiumMath: mathBlock,
  },
  inlineContentSpecs: { ...defaultInlineContentSpecs, presmiumInline: inline, presmiumMathInline: mathInline, presmiumSoftBreak: softBreak }, styleSpecs: { ...defaultStyleSpecs, ...documentColorStyles, code: inlineCode },
})
export type DocumentEditorBlock = Block<typeof documentEditorSchema.blockSchema, typeof documentEditorSchema.inlineContentSchema, typeof documentEditorSchema.styleSchema>
export type DocumentEditorInput = PartialBlock<typeof documentEditorSchema.blockSchema, typeof documentEditorSchema.inlineContentSchema, typeof documentEditorSchema.styleSchema>
export type NativeDocumentEditor = BlockNoteEditor<typeof documentEditorSchema.blockSchema, typeof documentEditorSchema.inlineContentSchema, typeof documentEditorSchema.styleSchema>
