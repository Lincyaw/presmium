import type { Workbench } from '@lincyaw/workbench'
import { CLIENT_MESSAGES } from './messages.ts'

/** Only attribute work with an explicit session owner. Workspace activity also includes other MCP clients. */
export function registerSessionActivities(ctx: DshClientContext, workbench: Workbench) {
  ctx.inject(['sessions', 'sessionPanelActivities'], inner => inner.effect(() => inner.sessionPanelActivities.register({
    id: 'presmium-authoring',
    title: () => CLIENT_MESSAGES[workbench.state.locale].authoringActivity,
    order: 150,
    observe(sessionId) {
      const sessions = inner.sessions.list
      const snapshot = () => {
        const { locale, review, materialWriting } = workbench.state
        const t = CLIENT_MESSAGES[locale]
        const items: DshActivity[] = []
        const active = sessions.getSnapshot().byId[sessionId]?.running
        if (materialWriting?.session === sessionId && materialWriting.stage === 'sent' && active) {
          items.push({ id: 'draft', status: 'running', text: t.materialProgress[2]! })
        } else if (active) {
          items.push({ id: 'turn', status: 'running', text: t.generating })
        }
        if (review?.session === sessionId) {
          if (!review.running && review.changes.length) items.push({ id: 'review', status: 'attention', text: t.reviewFiles(review.changes.length) })
          for (const step of review.steps) items.push({ id: step.id, status: 'done', text: step.label, time: Date.parse(step.at) })
        }
        return items
      }
      let items = snapshot()
      return {
        getSnapshot: () => items,
        subscribe(notify) {
          const update = () => {
            const next = snapshot()
            if (items.length === next.length && items.every((item, i) => {
              const other = next[i]!
              return item.id === other.id && item.status === other.status && item.text === other.text && item.time === other.time
            })) return
            items = next
            notify()
          }
          const offState = workbench.subscribe(update)
          const offSessions = sessions.subscribe(update)
          update()
          return () => { offState(); offSessions() }
        },
      }
    },
  }), 'presmium: authoring progress in the session panel'))
}
