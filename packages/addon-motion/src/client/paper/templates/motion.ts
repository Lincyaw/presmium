import { escape } from '../frame.ts'
import { stage } from './stage.ts'

interface Moves { first: string, second: string, label: string, value: number }

// The readout is one persistent object. The two endpoints stay fixed as it moves.
export default stage<Moves>(({ first, second, label, value }, { draw, beat }) => {
  draw(`
    .rail { position: absolute; inset: 45% 16% auto; height: 0.38cqw; background: var(--c-line-strong); }
    .stop { position: absolute; top: 50%; translate: -50% -50%; width: 1.6cqw; height: 1.6cqw;
      border: 0.35cqw solid var(--atom-tone); background: var(--c-surface); border-radius: 50%; }
    .stop b { position: absolute; left: 50%; top: 6cqw; translate: -50%; white-space: nowrap; font-size: 2.4cqw; }
    .stop:last-child { left: 100%; }
    .marker { --position: 1; position: absolute; left: calc(16% + 68% * var(--position)); top: 45%; translate: -50% -50%; background: var(--atom-tone-soft);
      border: 0.22cqw solid var(--atom-tone); border-radius: 8cqw; min-width: 18cqw; text-align: center;
      padding: 1.3cqw 2cqw; font-size: 3.8cqw; font-weight: 750; color: var(--atom-tone); white-space: nowrap; }
    .marker small { font-size: 1.8cqw; }
  `, `<div class="rail"><div class="stop"><b>${escape(first)}</b></div><div class="stop"><b>${escape(second)}</b></div></div>
    <div class="marker">${Number(value)} <small>${escape(label)}</small></div>`)
  beat(0, '.rail', { opacity: 0.28 })
  beat(1, '.marker', { '--position': 0 })
})
