/** An approved live preview can continue only at the offset just acknowledged by that editor.
 * The owner is the Studio session binding or the local workspace's editor service. */
const nextBatch = new WeakMap<object, { scope: string, offset: number, expiresAt: number }>()
const IDLE_MS = 120_000

export function takePagePreviewApproval(owner: object, scope: string, offset: unknown): boolean {
  const next = nextBatch.get(owner)
  if (!next || next.scope !== scope || next.offset !== offset || next.expiresAt <= Date.now()) return false
  nextBatch.delete(owner)
  return true
}

export function continuePagePreview(owner: object, scope: string, done: unknown, receipt?: Record<string, unknown>): void {
  if (done !== false || receipt?.state !== 'done' || receipt.acknowledged !== true || receipt.current !== true
    || typeof receipt.nextOffset !== 'number' || receipt.nextOffset <= 0) return
  nextBatch.set(owner, { scope, offset: receipt.nextOffset, expiresAt: Date.now() + IDLE_MS })
}
