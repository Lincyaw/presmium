import { escape, TYPE } from '../frame.ts'
import { stage } from './stage.ts'

interface Milestone { time: string, label: string, detail?: string }

// origin → milestones. Equally spaced ordinal stops, suitable for either dates or named phases.
export default stage<{ events: Milestone[] }>(({ events }, { draw, a, T, D }) => {
  draw(`
    .history { display: grid; height: 100%; align-items: center; grid-template-columns: repeat(${events.length}, 1fr); }
    .event { display: grid; text-align: center; align-items: center; grid-template-rows: 6cqh 8cqh 7cqh 6cqh; }
    .event-time { font-size: ${TYPE.label}cqw; color: var(--c-muted); font-weight: 650; }
    .stop { position: relative; display: grid; place-items: center; }
    .stop i { display: block; height: 0.32cqw; width: 100%; background: var(--c-line); position: absolute; right: 50%; }
    .stop .elapsed { background: var(--atom-tone); }
    .pin { position: relative; z-index: 1; width: 1.55cqw; height: 1.55cqw; background: var(--atom-tone);
      border-radius: 50%; box-shadow: 0 0 0 0.34cqw var(--c-surface), 0 0 0 0.52cqw var(--atom-tone); }
    .event:last-child .pin { box-shadow: 0 0 0 0.8cqw var(--atom-tone-soft); }
    .event b { font-size: ${TYPE.lead}cqw; }
    .event:last-child b { color: var(--atom-tone); }
    .event-detail { color: var(--c-muted); font-size: ${TYPE.label}cqw; }
  `, `<div class="history">${events.map((e, i) => `<div class="event event-${i}">
    <span class="event-time">${escape(e.time)}</span>
    <div class="stop">${i ? '<i></i><i class="elapsed"></i>' : ''}<div class="pin"></div></div>
    <b>${escape(e.label)}</b>
    <span class="event-detail">${escape(e.detail ?? '')}</span>
  </div>`).join('')}</div>`)

  const slot = 0.8 / (events.length - 1)
  events.forEach((_, i) => {
    const step = i ? 1 : 0
    const event = `.event-${i}`
    const start = i ? 0.02 + slot * (i - 1) : 0.02
    const beat = i ? slot : 0.52
    const duration = beat * D(step)
    if (i) a.reveal(`${event} .elapsed`, T(step, start), { duration: duration * 0.5 })
    a.enter(`${event} .pin`, T(step, start + (i ? beat * 0.44 : 0)), { from: 'scale', duration: duration * 0.32 })
    a.enter(`${event} b, ${event} .event-detail`, T(step, start + beat * 0.55), { duration: duration * 0.35, stagger: duration * 0.1 })
  })
})
