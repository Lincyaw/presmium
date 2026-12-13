import type { BlockId, DocumentId, SectionId } from './document.ts'
import type { DocumentLinks, DocumentPreview, DocumentSearchHit, DocumentTree, EmbedSource, TreeOperation, TreeOperationResult } from './document-tree.ts'
import type { Member } from './server.ts'
import type { CanonicalSource } from '../ir.ts'

export interface DocumentSplit {
  source: CanonicalSource
  sections: string[]
  title: string
  parent: DocumentId | null
  after?: DocumentId | null
}

/** The workspace's document tree as the workspace service offers it to MCP and its other in-process clients. */
export interface DocumentTreeService {
  candidate?: boolean
  split?(dir: string, request: DocumentSplit, member: Member, preview: boolean): Promise<{
    directory: string, moved: number, remaining: number, created?: DocumentId, revision?: string
  }>
  tree(): Promise<DocumentTree>
  /** Applies one tree operation atomically; `origin` marks the revisions as the author's or an agent's. */
  apply(operation: TreeOperation, member: Member, origin: 'editor' | 'agent'): Promise<TreeOperationResult>
  links(id: DocumentId): Promise<DocumentLinks>
  search(query: string, limit: number): Promise<DocumentSearchHit[]>
  preview(id: DocumentId, target: { section?: SectionId, block?: BlockId }): Promise<DocumentPreview>
  embedSource(document: DocumentId, block: BlockId): Promise<EmbedSource>
}
