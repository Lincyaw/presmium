import { escape, TYPE } from '../frame.ts'
import { stage } from './stage.ts'

interface Milestone { time: string, label: string, detail?: string }

// origin → milestones. Equally spaced ordinal stops, suitable for either dates or named phases.
export default stage<{ events: Milestone[] }>(({ events }, { draw, beat }) => {
  draw(`
    .history { --progress: 1; display: grid; height: 100%; align-items: center; grid-template-columns: repeat(${events.length}, 1fr); }
    .event { display: grid; text-align: center; align-items: center; grid-template-rows: 6cqh 8cqh 7cqh 6cqh; }
    .event-time { font-size: ${TYPE.label}cqw; color: var(--c-muted); font-weight: 650; }
    .stop { position: relative; display: grid; place-items: center; }
    .stop i { display: block; height: 0.32cqw; width: 100%; background: var(--c-line); position: absolute; right: 50%; }
    .event + .event .pin, .event + .event b, .event + .event .event-detail { opacity: var(--progress); }
    .event:first-child .stop::after { content: ''; height: 0.32cqw; width: ${(events.length - 1) * 100}%;
      position: absolute; left: 50%; background: var(--atom-tone); z-index: 1;
      transform-origin: left; transform: scaleX(var(--progress)); }
    .pin { position: relative; z-index: 2; width: 1.55cqw; height: 1.55cqw; background: var(--atom-tone);
      border-radius: 50%; box-shadow: 0 0 0 0.34cqw var(--c-surface), 0 0 0 0.52cqw var(--atom-tone); }
    .event:last-child .pin { box-shadow: 0 0 0 0.8cqw var(--atom-tone-soft); }
    .event b { font-size: ${TYPE.lead}cqw; }
    .event:last-child b { color: var(--atom-tone); }
    .event-detail { color: var(--c-muted); font-size: ${TYPE.label}cqw; }
  `, `<div class="history">${events.map((e, i) => `<div class="event">
    <span class="event-time">${escape(e.time)}</span>
    <div class="stop">${i ? '<i></i>' : ''}<div class="pin"></div></div>
    <b>${escape(e.label)}</b>
    <span class="event-detail">${escape(e.detail ?? '')}</span>
  </div>`).join('')}</div>`)

  beat(0, '.history', { autoAlpha: 0 })
  beat(1, '.history', { '--progress': 0 })
})
