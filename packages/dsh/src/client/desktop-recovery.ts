export const unsynced = 'presmium.desktop.pending:'

/** Read-only bridge for the browser-origin storage used by earlier desktop releases. */
async function previousDrafts(root: string, workspaceId: string) {
  const quote = (value: string) => JSON.stringify(value).slice(0, -1)
  const identity = quote(`[${JSON.stringify(root)},`)
  const scope = quote(`[${identity}`)
  const prefixes = [
    `presmium.document.v2:${identity}`, `presmium.document-settled.v1:[${identity}`,
    `presmium.comment-draft.v1:${scope}`, `presmium.comment-draft-settled.v1:[${scope}`,
    `presmium.component-properties.v1:[${identity}`, `presmium.component-properties-settled.v1:[${identity}`,
  ]
  const preferences: [string, string][] = []
  const keys = new Set(['presmium.desktop.locale', 'presmium.desktop.appearance', `presmium.desktop.document.v1:${workspaceId}`,
    `presmium.desktop.layout.v1:${workspaceId}`, `presmium.recent-documents:${workspaceId}`,
    `presmium.favorite-documents:${workspaceId}`, `presmium.sidebar-expanded:${workspaceId}`, `presmium.sidebar-by-folder:${workspaceId}`])
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i)
    if (key && (keys.has(key) || key.startsWith(prefixes[0]!) || key.startsWith(prefixes[1]!)
      || key.startsWith(`presmium.transcription.v1:[${identity}`) || key.startsWith(`presmium.transcription-draft.v1:[${identity}`))) {
      // A newer app may already have edited this origin after an interrupted migration.
      // Its pending changes must pass the profile's version check, never the legacy merge.
      if (localStorage.getItem(unsynced + key) !== null) continue
      const value = localStorage.getItem(key)
      if (value !== null) preferences.push([key, value])
    }
  }
  const entries: [string, string][] = []
  const db = await new Promise<IDBDatabase | undefined>((resolve, reject) => {
    const request = indexedDB.open('presmium.document-drafts.v1')
    request.onupgradeneeded = () => { request.transaction?.abort(); resolve(undefined) }
    request.onblocked = request.onerror = () => reject(new Error('draft-import-unavailable'))
    request.onsuccess = () => resolve(request.result)
  })
  if (db) {
    try {
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction('backups', 'readonly')
        tx.oncomplete = () => resolve()
        tx.onabort = () => reject(tx.error)
        for (const prefix of prefixes) {
          const request = tx.objectStore('backups').openCursor(IDBKeyRange.bound(prefix, `${prefix}\uffff`))
          request.onsuccess = () => {
            const cursor = request.result
            if (!cursor) return
            if (typeof cursor.value !== 'string') return tx.abort()
            entries.push([String(cursor.key), cursor.value])
            cursor.continue()
          }
        }
      })
    } finally { db.close() }
  }
  return { entries, preferences }
}

/** The original is untouched. Mark the origin complete only after all its batches commit. */
export async function importDrafts(root: string, workspaceId: string, endpoint: string) {
  const { entries, preferences } = await previousDrafts(root, workspaceId)
  async function send(body: object) {
    const response = await fetch(endpoint, {
      method: 'POST', redirect: 'error', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ origin: location.origin, ...body }),
    })
    if (!response.ok) throw new Error('draft-import-unavailable')
  }
  let batch: [string, string][] = [], size = 0
  for (const row of entries) {
    if (size >= 1 << 20) {
      await send({ action: 'import', entries: batch, preferences: [] })
      batch = []; size = 0
    }
    batch.push(row)
    size += row[1].length
  }
  if (batch.length || preferences.length) await send({ action: 'import', entries: batch, preferences })
  await send({ action: 'imported' })
}

const { next, root, workspaceId } = document.documentElement.dataset
if (next && root && workspaceId && window === top) {
  const proceed = () => location.replace(next)
  const timer = setTimeout(proceed, 10_000)
  void importDrafts(root, workspaceId, location.pathname).catch(() => {}).finally(() => {
    clearTimeout(timer)
    proceed()
  })
}
