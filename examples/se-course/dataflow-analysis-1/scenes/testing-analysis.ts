import { gsapScene } from '@lincyaw/addon-motion/scene'
import { arrow, frame, group, rect, ROLE, text, tools, TYPE } from './kit.ts'

const LABEL = { test: 'Testing', testNote: 'run it, see with your own eyes', analysisNote: 'analyze it, use logic', input: 'Concrete input', run: 'Run program', observed: 'Observed result', analysis: 'Analysis', code: 'Code', logic: 'Use logic', claim: 'Behavior claim', manual: 'Manual', automatic: 'Automatic', empirical: 'Empirical', analytical: 'Analytical', mt: 'Manual testing', at: 'Automated testing', inspection: 'Inspection', pa: 'Program analysis' }

export default gsapScene(ctx => {
  const route = (prefix: string, y: number, title: string, note: string, a: string, b: string, c: string) =>
    group(prefix, text(6, y - 4, title, 'df-heavy', TYPE.lead) + text(30, y - 4, note, 'df-muted', TYPE.body) +
      group(`${prefix}-input`, rect(6, y, 40, 12) + text(26, y + 7.4, a, '', TYPE.body, 'middle')) +
      group(`${prefix}-middle`, rect(62, y, 37, 12) + text(80.5, y + 7.4, b, '', TYPE.body, 'middle')) +
      group(`${prefix}-result`, rect(115, y, 39, 12) + text(134.5, y + 7.4, c, '', TYPE.body, 'middle')) +
      arrow(`M47 ${y+6}H60`, 60, y+6, `${prefix}-a`, ROLE.accent, 'right') +
      arrow(`M100 ${y+6}H113`, 113, y+6, `${prefix}-b`, ROLE.accent, 'right'))
  frame(ctx.root,
    route('ta-testing', 13, LABEL.test, LABEL.testNote, LABEL.input, LABEL.run, LABEL.observed) +
    route('ta-analysis', 48, LABEL.analysis, LABEL.analysisNote, LABEL.code, LABEL.logic, LABEL.claim) +
    group('ta-table',
      text(80.5, 28, LABEL.manual, 'df-heavy', TYPE.lead, 'middle') + text(131.5, 28, LABEL.automatic, 'df-heavy', TYPE.lead, 'middle') +
      text(6, 42, LABEL.empirical, 'df-heavy', TYPE.lead) + text(6, 63, LABEL.analytical, 'df-heavy', TYPE.lead) +
      rect(56, 32, 49, 17) + rect(108, 32, 47, 17) + rect(56, 53, 49, 17) + rect(108, 53, 47, 17) +
      text(80.5, 42.5, LABEL.mt, '', TYPE.lead, 'middle') + text(131.5, 42.5, LABEL.at, '', TYPE.lead, 'middle') +
      text(80.5, 63.5, LABEL.inspection, '', TYPE.lead, 'middle') + text(131.5, 63.5, LABEL.pa, '', TYPE.lead, 'middle')))
  const { tl, q, T, D, hideAtStart, show, hide, draw } = tools(ctx)
  hideAtStart('.ta-testing,.ta-analysis,.ta-table,.ta-testing-middle,.ta-testing-result,.ta-analysis-middle,.ta-analysis-result')
  draw('.ta-testing-a', 0, .16); draw('.ta-testing-b', 0, .46)
  draw('.ta-analysis-a', 1, .16); draw('.ta-analysis-b', 1, .46)
  show('.ta-testing', 0, .02); show('.ta-testing-middle', 0, .34); show('.ta-testing-result', 0, .66)
  show('.ta-analysis', 1, .02); show('.ta-analysis-middle', 1, .34); show('.ta-analysis-result', 1, .66)
  hide('.ta-analysis', 2, 0)
  tl.to(q('.ta-testing'), { y: -5, opacity: .5, duration: D(2, .16), ease: 'power2.inOut' }, T(2, 0))
  // The empirical route stays above the expanded classification; the analytical route gives its row below.
  show('.ta-table', 2, .28, { y: 3 })
  return tl
})
