import JSZip from 'jszip'
import { archive } from './workspace.ts'
import type { Workspace } from './workspace.ts'

export async function example(): Promise<Workspace> {
  const files = import.meta.glob(['../../examples/gallery/cases/fourier/index.pmd', '../../examples/gallery/cases/fourier/scenes/*.ts'], {
    query: '?raw', import: 'default', eager: true,
  }) as Record<string, string>
  const zip = new JSZip()
  for (const [path, text] of Object.entries(files)) zip.file(path.split('/fourier/')[1]!, text)
  const workspace = await archive(new File([await zip.generateAsync({ type: 'blob' })], 'fourier.zip'))
  return { ...workspace, example: true }
}
