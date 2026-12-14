import type { PresmiumDocument } from '@lincyaw/kernel'
import type { Files } from './workspace.ts'

// Store data only. Never persist access tokens or a directory's write capability.
export interface Draft {
  id: string
  source: string
  path: string
  original: string
  document: PresmiumDocument
  additions: Files
  updated: number
}

async function transaction<T>(mode: IDBTransactionMode, run: (store: IDBObjectStore) => IDBRequest<T>) {
  const database = await new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open('presmium.pages.editor', 1)
    request.onupgradeneeded = () => request.result.createObjectStore('drafts', { keyPath: 'id' })
    request.onerror = () => reject(request.error)
    request.onsuccess = () => resolve(request.result)
  })
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = database.transaction('drafts', mode)
      const result = run(tx.objectStore('drafts'))
      tx.oncomplete = () => resolve(result.result)
      tx.onabort = () => reject(tx.error)
    })
  } finally { database.close() }
}

export const list = async (): Promise<Draft[]> => (await transaction('readonly', store => store.getAll())).sort((a, b) => b.updated - a.updated)
let pending = Promise.resolve()
export function persist(id: string, draft?: Draft) {
  const work = pending.then(async () => {
    if (draft) await transaction('readwrite', store => store.put(draft))
    else await transaction('readwrite', store => store.delete(id))
  })
  pending = work.catch(() => {})
  return work
}
