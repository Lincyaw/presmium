import type { DraftStorage } from '@lincyaw/workbench'
import { importDrafts, unsynced } from './desktop-recovery.ts'

const endpoint = '/api/presmium/desktop-profile'
async function profile<T>(body?: object, signal?: AbortSignal): Promise<T> {
  const response = await fetch(endpoint, {
    cache: 'no-store', redirect: 'error', signal,
    ...body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : {},
  })
  if (!response.ok) throw new Error('desktop-profile-unavailable')
  return response.json()
}

export const desktopDrafts: DraftStorage = {
  async read(prefixes, signal, maxEntries) {
    return new Map(await profile<[string, string][]>({ action: 'read', prefixes, maxEntries }, signal))
  },
  commit: (change, signal) => profile({ action: 'commit', ...change }, signal),
  remember: rememberPreference,
}

const pending = new Map<string, string | null>()
const versions = new Map<string, number>()
const transcription = (key: string) => key.startsWith('presmium.transcription-draft.v1:') || key.startsWith('presmium.transcription.v1:')
interface Preference { key: string, value: string | null, version: number }
interface Saved { version: number, conflict?: boolean, value?: string | null }
let saving = false
export function rememberPreference(key: string, value: string | null) {
  // The input itself already lives in localStorage. Keep a small receipt until SQLite commits it.
  if (transcription(key)) localStorage.setItem(unsynced + key, String(versions.get(key) ?? 0))
  // Coalesce resize/selection events while preserving write order for each key.
  pending.set(key, value)
  if (!saving) void flushPreferences()
}

async function flushPreferences() {
  saving = true
  for (const [key, value] of pending) {
    pending.delete(key)
    try {
      const result = await profile<Saved>({ action: 'preference', key, value, version: versions.get(key) ?? 0 })
      if (!transcription(key) || result.conflict) continue
      versions.set(key, result.version)
      if (pending.has(key)) localStorage.setItem(unsynced + key, String(result.version))
      else if (localStorage.getItem(key) === value) localStorage.removeItem(unsynced + key)
    }
    catch { /* Keep the WebView copy. Strict document commits use a separate channel. */ }
  }
  saving = false
}

interface Profile {
  root: string
  workspaceId: string
  recover?: string
  migrate: boolean
  incomplete: boolean
  preferences: Preference[]
}

/** An unavailable legacy store must not block editing or be recorded as successfully imported. */
export async function openDesktopProfile() {
  const initial = await profile<Profile>()
  if (initial.recover) {
    const url = new URL(initial.recover)
    if (url.protocol !== 'http:' || url.hostname !== '127.0.0.1' || !url.pathname.startsWith('/recover/')) throw new Error('invalid-recovery-address')
    location.replace(url.href)
    return
  }
  return { workspaceId: initial.workspaceId, incomplete: await restoreProfile(initial.workspaceId, initial) }
}

export async function restoreProfile(workspaceId: string, initial?: Profile) {
  let state = initial ?? await profile<Profile>()
  if (state.migrate) {
    try {
      await importDrafts(state.root, workspaceId, endpoint)
      state = await profile<Profile>()
    } catch { /* Retry next launch, retaining the earlier profile. */ }
  }
  const preferences = new Map(state.preferences.map(item => [item.key, item]))
  const retry: string[] = []
  try {
    const identity = JSON.stringify(`[${JSON.stringify(state.root)},`).slice(0, -1)
    for (let i = 0; i < localStorage.length; i++) {
      const receipt = localStorage.key(i)
      if (!receipt?.startsWith(unsynced)) continue
      const key = receipt.slice(unsynced.length)
      if (transcription(key) && key.startsWith(`[${identity}`, key.indexOf(':') + 1)) retry.push(key)
    }
  } catch { state.incomplete = true }
  await Promise.all(retry.map(async key => {
    let version = 0
    try {
      version = Number(localStorage.getItem(unsynced + key))
      const value = localStorage.getItem(key)
      const result = await profile<Saved>({ action: 'preference', key, value, version })
      preferences.set(key, { key, value: result.conflict ? result.value ?? null : value, version: result.version })
      localStorage.removeItem(unsynced + key)
    } catch {
      preferences.delete(key)
      versions.set(key, version)
      state.incomplete = true
    }
  }))
  for (const { key, value, version } of preferences.values()) {
    if (transcription(key)) versions.set(key, version)
    try {
      if (value === null) localStorage.removeItem(key)
      else if (localStorage.getItem(key) !== value) localStorage.setItem(key, value)
    } catch { state.incomplete = true }
  }
  return state.incomplete
}
