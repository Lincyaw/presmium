import { randomUUID } from '@lincyaw/kernel'
import type { AuthoringClientAction, FigureNode, PageInstruction } from '@lincyaw/kernel'
import type { Locale } from '../messages.ts'
import { PAGE_STREAM_MESSAGES } from './page-stream-messages.ts'

const colors = ['ok', 'accent', 'warn', 'danger', 'accent', 'ok'] as const

function jelly(value: number, x: number): FigureNode {
  return { type: 'actor', x, y: 245, width: 110, height: 110 + value * 4, fontSize: 34, label: String(value), color: colors[value - 1] }
}

/** The local example uses the same batches and offset checks as a conversation. */
export function pageSample(locale: Locale): Extract<AuthoringClientAction, { type: 'pages.append' }>[] {
  const t = PAGE_STREAM_MESSAGES[locale], streamId = randomUUID(), pair = randomUUID(), row = randomUUID()
  const order = [2, 5, 1, 4, 6, 3]
  const x = (i: number) => 105 + 150 * i
  const batches: PageInstruction[][] = [
    [{ op: 'page', id: randomUUID(), title: t.intro }, { op: 'script', text: t.rule },
      { op: 'component', definitionId: 'presmium.figure', id: pair, parameters: { name: pair, title: t.before, nodes: {
        large: jelly(5, 360), small: jelly(1, 600),
        comparison: { type: 'text', x: 480, y: 245, width: 88, height: 96, label: '>', fontSize: 64, color: 'muted' },
      } } }],
    [{ op: 'step', id: randomUUID(), title: t.after, changes: { [pair]: { large: { x: 600 }, small: { x: 360 }, comparison: { label: '<' } } } }],
    [{ op: 'page', id: randomUUID(), title: t.lineup },
      { op: 'component', definitionId: 'presmium.figure', id: row, parameters: { name: row, title: t.lineup, nodes: Object.fromEntries(order.map((n, i) => [n, jelly(n, x(i))])) } },
      { op: 'script', text: t.start }],
  ]
  for (let end = order.length - 1; end > 0; --end) {
    for (let i = 0; i < end; i++) {
      const a = order[i]!, b = order[i + 1]!
      if (a <= b) continue
      batches.push([{ op: 'step', id: randomUUID(), title: t.swap(a, b), changes: { [row]: { [a]: { x: x(i + 1) }, [b]: { x: x(i) } } } }])
      order[i] = b
      order[i + 1] = a
    }
  }
  batches.push([{ op: 'step', id: randomUUID(), title: t.sorted, changes: {
    [row]: Object.fromEntries(order.map(n => [n, { y: 215 }])),
  } }])
  let offset = 0
  return batches.map((operations, index) => {
    const start = offset
    offset += operations.length
    return { type: 'pages.append', streamId, offset: start, operations, done: index === batches.length - 1 }
  })
}
