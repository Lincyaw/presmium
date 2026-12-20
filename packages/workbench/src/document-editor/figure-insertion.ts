import { effectiveComponentParameters, figureDefinition, fnv1a64, randomUUID, readDocumentFigure } from '@lincyaw/kernel'
import type { ComponentBlock, FigurePicture, PresmiumDocument } from '@lincyaw/kernel'
import { FIGURE_MESSAGES } from './figure-messages.ts'
import type { DocumentEditorInput, NativeDocumentEditor } from './schema.tsx'

export function insertFigure(editor: NativeDocumentEditor, label: string) {
  if (!editor.isEditable) return
  const id = randomUUID(), current = editor.getTextCursorPosition().block
  const block: DocumentEditorInput = { id, type: 'presmiumAtom', props: { kind: 'figure', entityId: id, label } }
  if (current.type === 'paragraph' && !current.content.length && !current.children.length) editor.replaceBlocks([current], [block])
  else editor.insertBlocks([block], current, 'after')
}

const messages = (document: PresmiumDocument) => FIGURE_MESSAGES[document.metadata.lang?.startsWith('en') ? 'en' : 'zh-CN']
export const figureName = (id: string) => 'figure-' + fnv1a64(id)

export function newFigureBlock(document: PresmiumDocument, id: string): ComponentBlock {
  const definition = figureDefinition(randomUUID())
  const signature = ({ id: _, ...fields }: typeof definition) => JSON.stringify(fields)
  const previous = Object.values(document.definitions).find(item => signature(item) === signature(definition))
  if (!previous) document.definitions[definition.id] = definition
  return { id, type: 'component', definitionId: previous?.id ?? definition.id, parameters: { name: figureName(id), title: messages(document).name } }
}

/** Seed a real picture at each step. A moved or duplicated figure keeps its pictures by step position. */
export function initialPicture(document: PresmiumDocument, original: string, sectionId: string | undefined, index: number): FigurePicture {
  const order = sectionId && document.sections[sectionId]?.stepOrder
  if (order?.length) {
    const step = order[Math.min(index, order.length - 1)]!
    const picture = readDocumentFigure(effectiveComponentParameters(document, original, step).parameters)
    if (picture) return { nodes: picture.nodes, edges: picture.edges }
  }
  const labels = messages(document).initial
  return {
    nodes: {
      input: { type: 'rect', label: labels[0]!, x: 160, y: 216, width: 192, height: 96, color: 'muted' },
      process: { type: 'rect', label: labels[1]!, x: 480, y: 216, width: 208, height: 112, color: 'accent' },
      output: { type: 'ellipse', label: labels[2]!, x: 800, y: 216, width: 192, height: 112, color: 'ok' },
    },
    edges: { first: { from: 'input', to: 'process' }, second: { from: 'process', to: 'output' } },
  }
}
