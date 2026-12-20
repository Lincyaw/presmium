import type { SceneContext, SceneDefinition } from '@lincyaw/addon-motion/scene'
import { escape, frame } from '../../kit/frame.ts'
import { pitfall } from './pitfalls.ts'

interface Lesson {
  heading?: string
  good: string
  bad?: string
  rule: string
  detail: string
}

// The live example owns the timeline. The explanation and counterexample stay put.
export function lesson(name: string, example: SceneDefinition): SceneDefinition {
  return {
    engine: example.engine,
    async create(ctx) {
      const p = ctx.parameters
      const text = p.lesson as Lesson | undefined
      if (!text) return example.create(ctx)
      const compare = !!text.bad
      const heading = text.heading ?? String(p.title)
      const page = frame(ctx.root, `
        .lesson { position: absolute; inset: 0 0 12%; }
        .lesson-heading { position: absolute; top: 5.8cqh; left: 5cqw; right: 5cqw;
          font: 790 4cqw/1.15 var(--pm-font-site); letter-spacing: -0.032em; }
        .example { position: absolute; left: 1.2cqw; top: 22cqh; width: 61cqw; aspect-ratio: 16/9; }
        .explain .example { top: 21cqh; }
        .example[data-kind="diff"] { top: 27cqh; }
        .example[data-kind="definition"] { transform: scale(1.48); pointer-events: none; }
        .example[data-kind="spotlight"] { top: 26cqh; }
        .guide { position: absolute; inset: 21cqh 4.5cqw 2cqh 62.5cqw;
          padding-left: 3cqw; display: flex; flex-direction: column; gap: 2.4cqh;
          font: 450 1.8cqw/1.32 var(--pm-font-sans); text-wrap: pretty; }
        .judgment { font: 740 2.12cqw/1.15 var(--pm-font-site); letter-spacing: -0.015em; display: flex;
          align-items: center; gap: 0.85cqw; }
        .judgment::before { width: 1.65cqw; height: 1.65cqw; content: ''; background: currentColor;
          clip-path: polygon(6% 51%, 17% 39%, 39% 61%, 85% 15%, 97% 27%, 39% 85%); }
        .good { position: absolute; top: 21cqh; left: 5cqw; color: var(--c-accent); }
        .bad { color: var(--pm-color-danger); }
        .bad::before { clip-path: polygon(11% 23%, 23% 11%, 50% 38%, 77% 11%, 89% 23%, 62% 50%, 89% 77%, 77% 89%, 50% 62%, 23% 89%, 11% 77%, 38% 50%); }
        .pitfall { background: var(--c-sunk); padding: 0.65cqw; border-radius: 0.6cqw;
          height: 16.5cqh; flex: none; display: grid; align-items: center; }
        .pitfall svg { display: block; min-height: 0; }
        .rule { font-weight: 630; }
        .explain .guide { inset: 24cqh 6cqw 11cqh 61cqw; gap: 3.2cqh; justify-content: center;
          font-size: 1.95cqw; }
        .takeaway { font: 760 2.7cqw/1.1 var(--pm-font-site); color: var(--c-accent); text-wrap: balance; }
        .lesson[data-topic="heatmap"] .pitfall { height: 23cqh; }
        .lesson[data-topic="quote"] .example { left: 6cqw; width: 84cqw; top: 11.5cqh; }
        .lesson[data-topic="quote"] .guide { inset: 61cqh 6cqw 2cqh; padding: 0; display: grid;
          grid-template-columns: 1fr 1.35fr 1.4fr; gap: 3cqw; align-items: start; }
        .lesson[data-topic="statement"] .example { left: 34cqw; width: 63cqw; top: 20cqh; }
        .lesson[data-topic="statement"] .guide { inset: 22cqh 64cqw 8cqh 5cqw; padding: 0; }
      `, `<div class="lesson ${compare ? 'compare' : 'explain'}">
        <div class="lesson-heading">${escape(heading)}</div>
        ${compare ? `<div class="judgment good">${escape(text.good)}</div>` : ''}
        <div class="example"></div>
        <div class="guide">
          ${text.bad ? `<div class="judgment bad">${escape(text.bad)}</div>
            <div class="pitfall">${pitfall(name)}</div>` :
            `<div class="takeaway">${escape(text.good)}</div>`}
          <div class="rule">${escape(text.rule)}</div><div>${escape(text.detail)}</div>
        </div>
      </div>`)
      const root = page.querySelector<HTMLElement>('.example')!
      root.dataset.kind = name
      root.parentElement!.dataset.topic = name
      // Inherit live state accessors without eagerly reading the step. Show the title only once.
      const inner: SceneContext = {
        root,
        parameters: { ...p, title: '' },
        get state() { return ctx.state },
        get width() { return root.clientWidth },
        get height() { return root.clientHeight },
        durations: ctx.durations,
        at: ctx.at,
        total: ctx.total,
        color: ctx.color,
      }
      return example.create(inner)
    },
  }
}
