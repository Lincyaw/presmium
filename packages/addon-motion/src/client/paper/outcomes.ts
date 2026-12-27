export interface Outcome { label: string, count: number, a: boolean, b: boolean, weight: number }

/** A repeated check counts once per copy in the raw result, once per group in the weighted result. */
export function scores(rows: Outcome[]) {
  const total = rows.reduce((n, r) => n + r.count, 0)
  const count = (key: 'a' | 'b') => rows.reduce((n, r) => n + (r[key] ? r.count : 0), 0)
  const reward = (key: 'a' | 'b') => rows.reduce((n, r) => n + (r[key] ? r.weight : 0), 0)
  const fraction = (key: 'a' | 'b') => count(key) + ' / ' + total
  return { total, count, reward, fraction }
}
