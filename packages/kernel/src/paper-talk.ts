import type { JsonObject } from './contracts/document.ts'
import { text, list, record } from './paper-schema.ts'

const common = {
  title: text(84), venue: text(22), alt: text(600), sectionCue: text(18),
  tone: { type: 'string', enum: ['accent', 'ok', 'warn', 'danger'] },
}
const comparison = {
  rows: list(record({ label: text(28), value: { type: 'number', minimum: 0 } }), 2, 2),
  maximum: { type: 'number', exclusiveMinimum: 0 }, unit: text(10),
}
const measured = { rows: [{ label: 'Binary', value: 34.63 }, { label: 'CodeLift', value: 38.30 }], unit: '%', maximum: 100 }
const context = { venue: 'ICLR 2027', tone: 'ok' }
const slide = (fields: JsonObject, required: string[], example: JsonObject, steps: [string, string][]) => ({
  parameterSchema: { ...record(fields, ['title', ...required]), examples: [{ ...context, ...example }] },
  states: steps.map(([id, title]) => ({ id, title })),
})

// Data from the CodeLift, SpecGuardBench and VisualTrust talks in examples/papers.
export const TALK_TEMPLATES = {
  cover: slide({
    title: text(160), venue: common.venue, alt: common.alt, tone: common.tone,
    authors: list(text(56), 1, 12), affiliations: list(text(96), 1, 6),
    motif: { type: 'string', enum: ['balance', 'branch', 'focus'] },
  }, ['authors', 'affiliations'], {
    title: 'CodeLift: Your Test Suite Is Secretly a Dense SWE Curriculum',
    authors: ['Junjielong Xu¹˒²', 'Huachao Zhu¹', 'Alyssa Wu²', 'Zhichao Hu²', 'Pinjia He¹'],
    affiliations: ['¹ School of Data Science, The Chinese University of Hong Kong, Shenzhen', '² Tencent'],
    motif: 'balance', alt: 'Two distinct checks outweigh three copies of the same check.',
  }, [['title', 'Title']]),
  problem: slide({
    ...common, given: text(56), task: text(56), criterion: text(56), challenge: text(92),
  }, ['given', 'task', 'criterion', 'challenge'], {
    title: 'Training needs a reward for partial progress',
    given: 'A repository issue', task: 'An agent edits the code', criterion: 'Pass every hidden test',
    challenge: 'Which edits should earn credit if a patch still fails?',
  }, [['given', 'Input'], ['task', 'Task'], ['criterion', 'Success criterion'], ['challenge', 'Open problem']]),
  method: slide({
    ...common, stages: list(record({ label: text(30), detail: text(72) }), 3, 3),
  }, ['stages'], {
    title: 'Behavior Balancing scores patches across attempts',
    stages: [
      { label: 'Test outcomes', detail: 'Run the same tests on every patch.' },
      { label: 'Group weights', detail: 'Group matching outcomes and give harder groups more weight.' },
      { label: 'Patch scores', detail: 'Sum the weights of the groups each patch passes.' },
    ],
  }, [['input', 'Input'], ['operation', 'Operation'], ['output', 'Output']]),
  evidence: slide({
    ...common, ...comparison, metric: text(36), condition: text(72),
  }, ['metric', 'rows'], {
    title: 'CodeLift solves more issues on the first try', metric: 'Pass@1',
    condition: 'SWE-bench Verified · 500 issues', ...measured,
  }, [['baseline', 'Baseline'], ['comparison', 'Comparison']]),
  outcomes: slide({
    ...common, firstLabel: text(22), secondLabel: text(22), rawLabel: text(22), weightedLabel: text(22),
    rows: list(record({
      label: text(26), count: { type: 'integer', minimum: 1, maximum: 6 },
      a: { type: 'boolean' }, b: { type: 'boolean' }, weight: { type: 'number', minimum: 0, maximum: 1 },
    }), 2, 5),
  }, ['rows', 'firstLabel', 'secondLabel', 'rawLabel', 'weightedLabel'], {
    title: 'Repeated tests can reverse the ranking',
    firstLabel: 'Patch A', secondLabel: 'Patch B', rawLabel: 'Tests passed', weightedLabel: 'Weighted score',
    rows: [
      { label: 'Warn on access', count: 3, a: true, b: false, weight: .375 },
      { label: 'Hide internal names', count: 1, a: false, b: true, weight: .375 },
      { label: 'Build blocks', count: 1, a: false, b: true, weight: .25 },
      { label: 'Shared checks', count: 4, a: true, b: true, weight: 0 },
    ],
  }, [['checks', 'Outcomes by group'], ['counts', 'Count passing tests'], ['weighted', 'Sum passed group weights']]),
  gate: slide({
    ...common, example: text(42), population: text(36),
    cases: list(record({ label: text(24), detail: text(32), decision: text(14) }), 2, 4),
    rows: list(record({ label: text(26), value: { type: 'number', minimum: 0, maximum: 100 } }), 2, 2),
  }, ['example', 'cases', 'population', 'rows'], {
    title: 'Detecting a bug is only half the task', tone: 'accent', example: 'Astropy · GPT-5.6-sol',
    cases: [
      { label: 'Violation', detail: 'Breaks the rule', decision: 'Reject' },
      { label: 'Gold', detail: 'Known to satisfy it', decision: 'Accept' },
      { label: 'Alternatives', detail: 'Also satisfy it', decision: 'Accept' },
    ],
    population: 'All 291 tasks', rows: [{ label: 'Detection', value: 81.8 }, { label: 'Faithfulness', value: 61.9 }],
  }, [['cases', 'Versions'], ['decisions', 'Decisions'], ['rates', 'Overall percentages']]),
  sensitivity: slide({
    ...common, metric: text(28), firstLabel: text(22), secondLabel: text(22),
    rows: list(record({ label: text(24), first: { type: 'number' }, second: { type: 'number' } }), 2, 4),
    unit: text(6), deltaUnit: text(8),
  }, ['metric', 'firstLabel', 'secondLabel', 'rows'], {
    title: 'Masking reverses the effect of the report', tone: 'accent', metric: 'Qwen3.5-Plus accuracy',
    firstLabel: 'Without the report', secondLabel: 'With the report', unit: '%', deltaUnit: ' pts',
    rows: [
      { label: 'Original video', first: 53.6, second: 61.2 },
      { label: 'Masked video', first: 85.2, second: 75.6 },
    ],
  }, [['baseline', 'Before'], ['change', 'After'], ['delta', 'Differences']]),
  conclusion: slide({
    ...common, ...comparison, problem: text(68), approach: text(68), result: text(68), outlook: text(68),
    lang: { type: 'string', enum: ['en', 'zh-CN'] },
  }, ['problem', 'approach', 'result', 'outlook'], {
    title: 'Tests can teach an agent from partial fixes',
    problem: 'Counting tests can favor a patch that breaks existing code.',
    approach: 'Group matching outcomes and credit intermediate edits.',
    result: 'Pass@1 rose on 500 SWE-bench Verified issues.',
    outlook: 'Test whether the gains extend beyond Python.', ...measured,
  }, [['problem', 'Problem'], ['approach', 'Approach'], ['result', 'Result'], ['outlook', 'Outlook'], ['overview', 'Overview']]),
}
