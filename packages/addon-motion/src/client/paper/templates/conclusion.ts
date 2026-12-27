import { check, comparison, given, operation, pending, type Comparison } from '../argument.ts'
import { accent, arrow, at, diagram, lines, muted, path } from '../diagram.ts'
import { conclusionSteps, paperConclusion } from '../paper-conclusion.ts'

interface Summary extends Partial<Comparison> {
  problem: string
  approach: string
  result: string
  outlook: string
  lang?: 'en' | 'zh-CN'
}

// The source sentences are reflowed, never shortened, when the drawings return to their quadrants.
export default diagram()<Summary>(conclusionSteps, p => {
  const titles = p.lang === 'zh-CN' ? ['问题', '方法', '结果', '展望'] : ['Problem', 'Approach', 'Result', 'Outlook']
  const caption = (index: number, text: string) => {
    const [first, second] = lines(text, 2)
    return [titles[index]!, first!, second ?? '', ...lines(text, Math.min(4, Math.ceil(text.length / 18)))]
  }
  const cross = path('M-30 -30L30 30M-30 30L30 -30', 'var(--pm-color-danger)', 10)
  const problem = at(80, 126, given) + arrow(178, 126, 260, muted) + at(354, 126, cross)
  const approach = at(76, 126, given) + arrow(136, 126, 158) + at(222, 126, operation)
    + arrow(293, 126, 310) + at(376, 126, check)
  const result = p.rows ? at(0, 51, comparison({ ...p, rows: p.rows }, 448, 120)) : at(224, 126, `<g transform="scale(1.8)">${check}</g>`)
  const outlook = at(80, 126, check) + `<g stroke-dasharray="9 9">${path('M153 126H287', accent, 5)}</g>` + at(364, 126, pending)
  return paperConclusion({
    problem: caption(0, p.problem), approach: caption(1, p.approach),
    result: caption(2, p.result), outlook: caption(3, p.outlook),
  }, [problem, approach, result, outlook])
})
