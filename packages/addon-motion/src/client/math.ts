import katex from 'katex'
import 'katex/dist/katex.min.css'

/** Options for rendering LaTeX inside a Presmium animation scene. */
export interface MathOptions {
  /** Render in display (block) mode (`\displaystyle`). Default: `false` (inline). */
  display?: boolean
  /** Extra KaTeX macro definitions, e.g. `{ '\\R': '\\mathbb{R}' }`. */
  macros?: Record<string, string>
}

/** A pair of tagged formula terms matched between two rendered equations. */
export interface MatchedMathTerm {
  key: string
  from: HTMLElement
  to: HTMLElement
  /** Horizontal travel (CSS px in unscaled scene space) from `from`'s centre to `to`'s centre. */
  dx: number
  /** Vertical travel (CSS px in unscaled scene space) from `from`'s centre to `to`'s centre. */
  dy: number
  scaleX: number
  scaleY: number
}

/** Matched, leaving and entering terms between two KaTeX equations tagged with `\htmlData{term=...}{...}`. */
export interface MathTermMatch {
  matched: MatchedMathTerm[]
  leaving: HTMLElement[]
  entering: HTMLElement[]
}

/**
 * Renders LaTeX to KaTeX HTML synchronously.
 * Allows `\htmlClass{cls}{expr}` and `\htmlData{key=val}{expr}` for scoped, animatable terms,
 * while disallowing global IDs (`\htmlId`) and untrusted commands.
 */
export function renderMath(tex: string, options?: MathOptions): string {
  return katex.renderToString(tex, {
    displayMode: Boolean(options?.display),
    throwOnError: false,
    strict: false,
    trust: (context) => context.command === '\\htmlClass' || context.command === '\\htmlData',
    ...(options?.macros ? { macros: { ...options.macros } } : {}),
  })
}

function ancestorScale(element: Element): number {
  let node: HTMLElement | null = element instanceof HTMLElement ? element : element.parentElement
  while (node && !(node.offsetWidth > 0)) node = node.parentElement
  if (!node) return 1
  const rect = node.getBoundingClientRect()
  return rect.width > 0 ? rect.width / node.offsetWidth : 1
}

/**
 * Matches tagged KaTeX terms (`\htmlData{term=name}{...}`) across two rendered equation containers
 * and computes exact centre-to-centre deltas in unscaled scene CSS pixels for reversible morphing.
 */
export function matchMathTerms(from: ParentNode, to: ParentNode, attr = 'term'): MathTermMatch {
  const selector = `[data-${attr}]`
  const fromTerms = [...from.querySelectorAll<HTMLElement>(selector)]
  const toTerms = [...to.querySelectorAll<HTMLElement>(selector)]
  const toByKey = new Map<string, HTMLElement[]>()
  for (const el of toTerms) {
    const key = el.dataset[attr]
    if (!key) continue
    const list = toByKey.get(key)
    if (list) list.push(el)
    else toByKey.set(key, [el])
  }
  const host = from instanceof Element ? from : fromTerms[0] ?? toTerms[0]
  const scale = host ? ancestorScale(host) : 1
  const matched: MatchedMathTerm[] = []
  const leaving: HTMLElement[] = []
  const used = new Set<HTMLElement>()
  for (const el of fromTerms) {
    const key = el.dataset[attr]
    const target = key ? toByKey.get(key)?.shift() : undefined
    if (!key || !target) { leaving.push(el); continue }
    used.add(target)
    const a = el.getBoundingClientRect(), b = target.getBoundingClientRect()
    const ax = a.left + a.width / 2, ay = a.top + a.height / 2
    const bx = b.left + b.width / 2, by = b.top + b.height / 2
    matched.push({
      key,
      from: el,
      to: target,
      dx: (bx - ax) / scale,
      dy: (by - ay) / scale,
      scaleX: a.width > 0 ? b.width / a.width : 1,
      scaleY: a.height > 0 ? b.height / a.height : 1,
    })
  }
  const entering = toTerms.filter(el => !used.has(el))
  return { matched, leaving, entering }
}
