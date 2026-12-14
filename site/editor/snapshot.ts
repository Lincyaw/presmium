import { IR_VERSION, PREVIEW_REVISION } from '@lincyaw/kernel'
import type { IRDocument, PresmiumDocument } from '@lincyaw/kernel'
import { lowerDocument } from '../../packages/compiler/src/document-lowering.ts'

export function snapshot(doc: PresmiumDocument, revision: string): IRDocument {
  return {
    ir: IR_VERSION, meta: { title: doc.metadata.title, entry: 'index.pmd', lang: doc.metadata.lang ?? 'zh-CN', [PREVIEW_REVISION]: revision },
    config: { plugins: doc.metadata.plugins ?? [], presmium: doc.metadata.presmium ?? {}, renderers: doc.metadata.renderers ?? {} },
    sections: lowerDocument(doc, '/index.pmd', '/', () => {}, () => {}),
    diagnostics: [], production: doc.production, productionAssets: doc.assets,
  }
}
