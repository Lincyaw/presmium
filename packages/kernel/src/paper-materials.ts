import type { JsonObject } from './contracts/document.ts'
import { list, record, text } from './paper-schema.ts'

const singleLine = { ...text(62), pattern: '^[^\\r\\n]*$' }
const string = (maxLength: number) => ({ type: 'string', maxLength })
const integer = (minimum: number, maximum: number) => ({ type: 'integer', minimum, maximum })
const measurement = { type: 'number' }
const nonnegative = { ...measurement, minimum: 0 }
const positive = { ...measurement, exclusiveMinimum: 0 }
const coordinate = { ...nonnegative, maximum: 1 }
const extent = { ...positive, maximum: 1 }
const unit = string(11)
const tone = { type: 'string', enum: ['accent', 'ink', 'muted', 'ok', 'warn', 'danger', 'ours', 'held'] }
const icon = { type: 'string', enum: [
  'doc', 'quote', 'checklist', 'check', 'cross', 'gate', 'agent', 'scenario', 'witness', 'verdict', 'bars', 'funnel',
  'clock', 'warning', 'question', 'bulb', 'link', 'layers', 'target', 'search', 'book', 'spark', 'play', 'arrow',
  'split', 'flip', 'grid', 'code', 'data', 'people', 'shield', 'flag', 'info', 'loop', 'chat', 'list',
] }
const alt = text(260)
const heading = { alt, title: text(40), context: string(72) }
const stage = { ...heading, tone }
const graph = record({
  nodes: list(record({ x: coordinate, y: coordinate, label: text(10) }, ['x', 'y']), 2, 16),
  edges: list(record({ from: integer(0, 15), to: integer(0, 15) }), 0, 32),
}, ['nodes'])
const pair = {
  rows: list(record({ label: text(10), first: measurement, second: measurement }), 2, 4),
  firstLabel: text(12), secondLabel: text(12), decimals: integer(0, 2), unit: { type: 'string', minLength: 0, maxLength: 3 },
}
const profile = {
  title: heading.title, alt, labels: list(text(10), 4, 6), values: list(nonnegative, 4, 6),
  metric: text(24), unit: string(8), max: positive,
}
const matrix = {
  title: heading.title, alt, labels: list(text(7), 2, 4), counts: list(list(integer(0, 999), 2, 4), 2, 4),
}
const material = (fields: JsonObject, required: string[], example: JsonObject, steps: [string, string][]) => ({
  parameterSchema: { ...record(fields, required), examples: [example] },
  states: steps.map(([id, title]) => ({ id, title })),
})

export const PAPER_MATERIALS = {
  hero: material({
    alt, title: { ...text(29), pattern: '^[^\\r\\n]{1,14}(?:\\n[^\\r\\n]{1,14})?$' },
    context: string(40), tone, topic: text(18), icon, keywords: list(text(12), 2, 4),
  }, ['alt', 'title', 'icon', 'keywords'], {
    alt: 'A stack of layers connects the kit’s 34 templates, eight components, 36 icons and seven type sizes.',
    tone: 'accent', title: 'Paper\nVisual Kit', icon: 'layers',
    keywords: ['34 templates', '8 components', '36 icons', '7 type sizes'],
  }, [['topic', 'Topic'], ['keywords', 'Keywords']]),
  statement: material({
    alt, kicker: string(29), text: text(72), tone,
  }, ['alt', 'text'], {
    alt: 'A single short question set in display type.', text: 'What should the audience remember?',
    tone: 'accent',
  }, [['s0', 'Statement']]),
  quote: material({
    alt, text: text(110), tone,
  }, ['alt', 'text'], {
    alt: 'A motion rule appears in Source Serif 4. It names the trigger and the number of actions.',
    text: 'Each click triggers one action.', tone: 'accent',
  }, [['s0', 'Quotation']]),
  spotlight: material({
    ...stage, prefix: string(36), focus: text(35), suffix: string(31), note: text(54),
  }, ['alt', 'title', 'prefix', 'focus', 'suffix'], {
    alt: 'The phrase one action is highlighted while the trigger remains visible.', tone: 'accent',
    title: 'Highlight one phrase', prefix: 'Each click triggers ', focus: 'one action', suffix: '.',
  }, [['passage', 'Passage'], ['focus', 'Highlight']]),
  definition: material({
    alt, term: text(29), phrase: text(45), icon, tone,
  }, ['alt', 'term'], {
    alt: 'The first node uses the question icon, the label Question and the detail What changed?',
    icon: 'question', term: 'Question', phrase: 'What changed?', tone: 'ink',
  }, [['s0', 'Definition']]),
  contributions: material({
    ...stage, items: list(record({ icon, label: text(15), detail: text(36) }), 2, 4),
  }, ['alt', 'title', 'items'], {
    alt: 'Four steps lead from an empty frame to a working pipeline slide.', tone: 'accent',
    title: 'Build a pipeline slide in four steps',
    items: [
      { icon: 'grid', label: 'Layout', detail: 'Set the frame and type scale' },
      { icon: 'layers', label: 'Components', detail: 'Join three nodes with two links' },
      { icon: 'target', label: 'Color', detail: 'Separate the input from the path' },
      { icon: 'play', label: 'Motion', detail: 'Reveal the path in one click' },
    ],
  }, [['lead', 'Four decisions'], ['list', 'The pipeline exercise']]),
  contrast: material({
    ...stage, input: record({ icon, label: text(13), detail: string(17) }, ['icon', 'label']),
    before: record({ label: text(26), output: text(31) }),
    after: record({ label: text(26), output: text(31) }),
  }, ['alt', 'title', 'input', 'before', 'after'], {
    alt: 'The input stays in ink while the new evidence and answer use the accent color.', tone: 'accent',
    title: 'Guide the eye', input: { icon: 'question', label: 'Question' },
    before: { label: 'Ink  ·  fixed input', output: 'Question' },
    after: { label: 'Accent  ·  new information', output: 'Evidence → Answer' },
  }, [['baseline', 'Input'], ['alternative', 'New path']]),
  timeline: material({
    ...stage,
    events: list(record({ time: text(11), label: text(12), detail: string(16) }, ['time', 'label']), 3, 5),
  }, ['alt', 'title', 'events'], {
    alt: 'The four milestones are reading, drawing, comparing and verifying the slide.', tone: 'accent',
    title: 'From paper to presentation',
    events: [
      { time: '01', label: 'Read', detail: 'Find the claim' },
      { time: '02', label: 'Draw', detail: 'Show the method' },
      { time: '03', label: 'Compare', detail: 'Match the tests' },
      { time: '04', label: 'Review', detail: 'Verify the claim' },
    ],
  }, [['origin', 'Frame'], ['milestones', 'Review']]),
  pipeline: material({
    ...stage, nodes: list(record({ icon, label: text(11), detail: string(15) }, ['icon', 'label']), 3, 5),
  }, ['alt', 'title', 'nodes'], {
    alt: 'A fixed question node connects to Evidence and Answer with two arrows.', tone: 'accent',
    title: 'From question to answer',
    nodes: [
      { icon: 'question', label: 'Question', detail: 'What changed?' },
      { icon: 'doc', label: 'Evidence', detail: 'What we saw' },
      { icon: 'bulb', label: 'Answer', detail: 'What it means' },
    ],
  }, [['input', 'Input'], ['process', 'Process']]),
  diff: material({
    ...stage, above: { ...singleLine, minLength: 0 }, before: singleLine, after: singleLine, below: { ...singleLine, minLength: 0 }, note: text(50),
  }, ['alt', 'title', 'above', 'before', 'after', 'below'], {
    alt: 'Removing a 200 ms delay lets the 440 ms movement start as soon as the slide advances.',
    tone: 'accent', title: 'Remove the delay', above: 'timeline.from(".chart", {', before: '  delay: 0.2,',
    after: '  delay: 0,', below: '  duration: 0.44 })',
  }, [['original', 'Original'], ['revision', 'Revision']]),
  figure: material({
    ...stage, region: record({ x: coordinate, y: coordinate, w: extent, h: extent }), label: text(35), graph,
  }, ['alt', 'title', 'region', 'label'], {
    alt: 'A zoomed view shows the hub that connects three clusters.', tone: 'accent',
    title: 'Zoom in without losing context', region: { x: 0.44, y: 0.38, w: 0.29, h: 0.51 },
    label: 'Bridge node',
  }, [['overview', 'Overview'], ['detail', 'Detail']]),
  formula: material({
    ...stage,
    terms: list(record({ symbol: text(5), label: text(13), operator: string(1) }, ['symbol', 'label']), 2, 4),
  }, ['alt', 'title', 'terms'], {
    alt: 'Subtract the baseline of 64.2 percent from 76.6 percent to obtain 12.4 percentage points.',
    tone: 'accent', title: 'Label the terms in an equation',
    terms: [
      { symbol: '12.4', label: 'Gap in pp' }, { operator: '=', symbol: '76.6', label: 'Method B (%)' },
      { operator: '−', symbol: '64.2', label: 'Baseline (%)' },
    ],
  }, [['expression', 'Expression'], ['terms', 'Terms']]),
  metric: material({
    alt, value: measurement, from: measurement, unit, decimals: integer(0, 3), label: string(34),
    prefix: unit, suffix: unit, tone,
  }, ['alt', 'value'], {
    alt: 'The kit contains 34 reusable scene templates.', value: 34, decimals: 0, unit: '',
    label: 'Reusable scene templates', tone: 'accent',
  }, [['s0', 'Measure']]),
  ratio: material({
    ...stage, percent: integer(0, 100), label: text(18), remainder: text(18),
    frame: record({ heading: text(30), margin: integer(2, 10), slots: integer(2, 5) }),
  }, ['alt', 'title', 'percent', 'label', 'remainder'], {
    alt: 'A 16:9 slide has three positions and 6% side margins. The main area takes 88% of the height and captions take the lower 12%.',
    tone: 'accent', title: 'Leave room for captions', percent: 88, label: 'Main content',
    remainder: 'Caption area', frame: { heading: 'From question to answer', margin: 6, slots: 3 },
  }, [['grid', 'Frame'], ['share', 'Caption area']]),
  composition: material({
    ...stage, totalLabel: text(14),
    groups: list(record({ label: text(20), count: integer(1, 999999) }), 2, 5),
  }, ['alt', 'title', 'totalLabel', 'groups'], {
    alt: 'Of 15 slides, two plan the story, four teach visual design, three show methods and evidence, five teach motion and one reviews the draft.',
    tone: 'accent', title: 'How this guide uses 15 slides', totalLabel: 'Slides',
    groups: [
      { label: 'Plan the story', count: 2 }, { label: 'Design the slides', count: 4 },
      { label: 'Method and evidence', count: 3 }, { label: 'Motion and rhythm', count: 5 },
      { label: 'Review', count: 1 },
    ],
  }, [['total', 'Total'], ['groups', 'Groups']]),
  funnel: material({
    ...stage, keptLabel: text(13), removedLabel: text(13),
    stages: list(record({ label: text(15), count: integer(0, 99999999) }), 3, 5),
  }, ['alt', 'title', 'keptLabel', 'removedLabel', 'stages'], {
    alt: 'The pool narrows from 12,000 samples to 4,500 after three filters.', tone: 'accent',
    title: 'Trace what each filter removes', keptLabel: 'Retained', removedLabel: 'Removed',
    stages: [
      { label: 'Raw samples', count: 12000 }, { label: 'Deduplicated', count: 8400 },
      { label: 'Quality checks', count: 5700 }, { label: 'Human review', count: 4500 },
    ],
  }, [['pool', 'Pool'], ['filter', 'Filters']]),
  benchmark: material({
    ...stage, unit, deltaUnit: unit, decimals: integer(0, 3), max: positive,
    rows: list(record({ label: text(18), value: nonnegative }), 2, 4),
  }, ['alt', 'title', 'unit', 'deltaUnit', 'decimals', 'rows'], {
    alt: 'Method B scores 76.6%, up 12.4 percentage points from the 64.2% baseline.', tone: 'accent',
    title: 'Compare against a fixed baseline', unit: '%', deltaUnit: 'pp', decimals: 1, max: 100,
    rows: [
      { label: 'Baseline', value: 64.2 }, { label: 'Method A', value: 70.1 },
      { label: 'Method B', value: 76.6 },
    ],
  }, [['baseline', 'Baseline'], ['comparison', 'Difference']]),
  trend: material({
    ...stage, baseline: text(18), comparison: text(18),
    points: list(record({ label: text(8), base: measurement, test: measurement }), 2, 8), unit,
    decimals: integer(0, 3),
  }, ['alt', 'title', 'baseline', 'comparison', 'points', 'unit', 'decimals'], {
    alt: 'Two lines trace validation accuracy over five epochs, ending at 66% and 84%.', tone: 'accent',
    title: 'Track two series over time', unit: '%', decimals: 1, baseline: 'Baseline',
    comparison: 'Method A',
    points: [
      { label: '1', base: 48, test: 46 }, { label: '2', base: 57, test: 58 },
      { label: '3', base: 63, test: 71 }, { label: '4', base: 65, test: 79 },
      { label: '5', base: 66, test: 84 },
    ],
  }, [['baseline', 'Baseline'], ['comparison', 'Comparison']]),
  tradeoff: material({
    ...stage, points: list(record({ label: text(8), x: measurement, y: measurement }), 2, 8),
    xLabel: text(22), yLabel: text(22), focus: integer(0, 7),
  }, ['alt', 'title', 'points', 'xLabel', 'yLabel', 'focus'], {
    alt: 'The highlighted point C has a latency of 38 milliseconds and 84% accuracy.', tone: 'accent',
    title: 'Weigh accuracy against latency', xLabel: 'Latency (ms)', yLabel: 'Accuracy (%)',
    points: [
      { label: 'A', x: 21, y: 69 }, { label: 'B', x: 43, y: 72 }, { label: 'C', x: 38, y: 84 },
      { label: 'D', x: 64, y: 86 }, { label: 'E', x: 82, y: 90 },
    ], focus: 2,
  }, [['points', 'Options'], ['focus', 'Selection']]),
  heatmap: material({
    ...stage, columns: list(text(9), 2, 6),
    rows: list(record({ label: text(13), values: list(measurement, 2, 6) }), 2, 5), focusRow: integer(0, 4),
    focusColumn: integer(0, 5), unit, decimals: integer(0, 3),
  }, ['alt', 'title', 'columns', 'rows', 'focusRow', 'focusColumn', 'unit', 'decimals'], {
    alt: 'A grid of three models and four tasks highlights the 91% score for Model B on Task B.',
    tone: 'accent', title: 'Size the chart to fit the finding', unit: '%', decimals: 1,
    columns: ['Task A', 'Task B', 'Task C', 'Task D'],
    rows: [
      { label: 'Model A', values: [72, 65, 39, 54] }, { label: 'Model B', values: [82, 91, 68, 72] },
      { label: 'Model C', values: [88, 77, 76, 68] },
    ], focusRow: 1, focusColumn: 1,
  }, [['matrix', 'Matrix'], ['focus', 'Cell']]),
  ablation: material({
    ...stage, fullLabel: text(15), full: measurement, metric: text(15), unit, deltaUnit: unit,
    decimals: integer(0, 3), modules: list(record({ label: text(8), without: measurement }), 2, 4),
  }, ['alt', 'title', 'fullLabel', 'full', 'metric', 'modules'], {
    alt: 'The full model reaches 84.2%. Removing search reduces the score by 6.4 percentage points.',
    tone: 'accent', title: 'Remove one module at a time', fullLabel: 'Full model', full: 84.2,
    metric: 'Accuracy ↑', unit: '%', deltaUnit: 'pp', decimals: 1,
    modules: [
      { label: 'Search', without: 77.8 }, { label: 'Rerank', without: 82.1 },
      { label: 'Verify', without: 83.5 },
    ],
  }, [['full', 'Full model'], ['remove', 'Remove one module']]),
  boundary: material({
    ...stage, scope: record({ label: text(18), items: list(text(26), 1, 4) }),
    limits: record({ label: text(18), items: list(text(26), 1, 4) }),
  }, ['alt', 'title', 'scope', 'limits'], {
    alt: 'The system keeps visual roles, scales and timing consistent. Each paper supplies its own evidence, units and sources.',
    tone: 'accent', title: 'What will you reuse?',
    scope: { label: 'Keep consistent', items: ['Type and color roles', 'Shared chart scales', 'One action per click'] },
    limits: { label: 'Adapt to the paper', items: ['Claims and evidence', 'Units and conditions', 'Sources and narration'] },
  }, [['scope', 'Scope'], ['limits', 'Limits']]),
  motion: material({
    ...stage, first: text(11), second: text(11), label: text(11), value: integer(0, 99999),
  }, ['alt', 'title', 'first', 'second', 'label', 'value'], {
    alt: 'A marker moves between two fixed labels in a single 440 millisecond transition.', tone: 'accent',
    title: 'One change per click', first: 'Question', second: 'Answer', label: 'ms', value: 440,
  }, [['setup', 'Anchor'], ['changes', 'Travel']]),
  citation: material({
    ...stage, authors: text(42), venue: text(15),
    resources: list(record({ name: text(8), value: text(39) }), 1, 3),
  }, ['alt', 'title', 'authors', 'venue', 'resources'], {
    alt: 'The storyboard, symbols and slides form the three sources of this tutorial.', tone: 'accent',
    title: 'Sources for this guide', authors: 'Designing Research Slides with AI Agents', venue: 'Tutorial',
    resources: [
      { name: 'Story', value: 'materials/storyboard.md' },
      { name: 'Symbols', value: 'materials/scenes/symbols.ts' },
      { name: 'Slides', value: 'materials/index.pmd' },
    ],
  }, [['identity', 'Source'], ['resources', 'Resources']]),
  highlight: material({
    ...stage, labels: list(text(15), 3, 4), from: integer(0, 3), to: integer(0, 3), before: text(62),
    after: text(62),
  }, ['alt', 'title', 'labels', 'from', 'to', 'before', 'after'], {
    tone: 'accent', title: 'Track the same claim through review',
    alt: 'A single outline travels from the paper to the review step as the explanation changes.',
    labels: ['Source paper', 'Slide draft', 'Review'], from: 0, to: 2,
    before: 'Locate the claim and its evidence in the paper.',
    after: 'Check the slide against the same source row.',
  }, [['locate', 'Locate'], ['focus', 'Focus']]),
  table: material({
    ...stage, columns: list(text(10), 2, 4), rows: list(list(text(10), 2, 4), 2, 4), from: integer(0, 3),
    to: integer(0, 3), before: text(62), after: text(62),
  }, ['alt', 'title', 'columns', 'rows', 'from', 'to', 'before', 'after'], {
    tone: 'accent', title: 'ImageNet top-1 error by depth',
    alt: 'The highlighted row moves from 18 to 34 layers. At 34 layers the error rates differ by 3.51 percentage points.',
    columns: ['Depth', 'Plain (%)', 'ResNet (%)'],
    rows: [['18 layers', '27.94', '27.88'], ['34 layers', '28.54', '25.03']], from: 0, to: 1,
    before: 'The error rates nearly match.', after: 'The gap widens to 3.51 percentage points.',
  }, [['locate', 'Locate'], ['focus', 'Focus']]),
  echarts: material({
    ...stage, rows: list(record({ label: text(9), value: nonnegative }), 2, 4), decimals: integer(0, 2),
    unit: { type: 'string', minLength: 0, maxLength: 3 }, max: positive, columns: list(text(12), 2, 2),
  }, ['alt', 'title', 'rows', 'decimals', 'unit'], {
    tone: 'accent', title: 'ImageNet error at 34 layers',
    alt: 'At 34 layers the selected row moves from the plain model to ResNet. The corresponding bars show 28.54% and 25.03% top-1 error.',
    rows: [{ label: 'Plain', value: 28.54 }, { label: 'ResNet', value: 25.03 }], unit: '%', decimals: 2,
    max: 30, columns: ['Model', 'Top-1 error'],
  }, [['baseline', 'Baseline'], ['comparison', 'Comparison']]),
  dumbbell: material({
    ...stage, ...pair,
  }, ['alt', 'title', 'rows', 'firstLabel', 'secondLabel', 'decimals', 'unit'], {
    tone: 'accent', title: 'How does the ImageNet error gap change?',
    alt: 'The table and paired D3 dots show gaps of 0.06 and 3.51 percentage points at 18 and 34 layers.',
    rows: [
      { label: '18 layers', first: 27.94, second: 27.88 },
      { label: '34 layers', first: 28.54, second: 25.03 },
    ], firstLabel: 'Plain', secondLabel: 'ResNet', unit: '%', decimals: 2,
  }, [['reference', 'Reference'], ['comparison', 'Comparison']]),
  d3: material({
    ...heading, ...pair,
  }, ['alt', 'title', 'rows', 'firstLabel', 'secondLabel', 'decimals', 'unit'], {
    title: 'How does depth affect ImageNet error?',
    alt: 'The D3 chart traces error from 18 to 34 layers. Plain networks rise by 0.60 percentage points and ResNet falls by 2.85 percentage points.',
    rows: [
      { label: '18 layers', first: 27.94, second: 27.88 },
      { label: '34 layers', first: 28.54, second: 25.03 },
    ], firstLabel: 'Plain', secondLabel: 'ResNet', unit: '%', decimals: 2,
    context: 'Compare plain networks and ResNet at the same depth. Lower is better.',
  }, [['start', 'Locate the first pair'], ['trace', 'Trace both series'], ['compare', 'Read the changes']]),
  three: material({
    ...heading, centers: list(record({ x: integer(1, 5), y: integer(1, 5), z: integer(1, 5) }), 3, 3),
  }, ['alt', 'title', 'context', 'centers'], {
    title: 'Three.js · What does a flat plot hide?',
    context: 'Follow three groups from a D3 scatterplot into a 3D view.',
    alt: 'Groups A and B overlap in XY. Rotate the Three.js camera to see their four-unit separation in Z.',
    centers: [{ x: 2, y: 2, z: 1 }, { x: 2, y: 2, z: 5 }, { x: 5, y: 4, z: 3 }],
  }, [
    ['plot-xy', 'D3 · Plot X and Y'], ['plot-xz', 'D3 · Change the axis to Z'],
    ['orbit', 'Three.js · Orbit the camera'], ['measure-depth', 'Three.js · Measure depth'],
  ]),
  'echarts-line': material(profile, ['title', 'alt', 'labels', 'values'], {
    title: 'ECharts · Learning over time',
    alt: 'Validation accuracy rises from 52% to 81% over four checkpoints. The final ten epochs add three percentage points.',
    labels: ['10', '20', '30', '40'], values: [52, 68, 78, 81],
  }, [['inspect', 'Read the chart'], ['explain', 'Check the answer']]),
  'echarts-radar': material(profile, ['title', 'alt', 'labels', 'values'], {
    title: 'ECharts · Compare test conditions',
    alt: 'The blur spoke has the lowest accuracy at 62%. All four axes run from zero to one hundred percent.',
    labels: ['Noise', 'Blur', 'Crop', 'Tilt'], values: [86, 62, 74, 92],
  }, [['inspect', 'Read the chart'], ['explain', 'Check the answer']]),
  'echarts-heatmap': material(matrix, ['title', 'alt', 'labels', 'counts'], {
    title: 'ECharts · Find classification errors',
    alt: 'In a three-class confusion matrix, ten of fifty fox images were classified as dogs. The outline identifies the largest off-diagonal count.',
    labels: ['Cat', 'Dog', 'Fox'], counts: [[41, 6, 3], [4, 42, 4], [2, 10, 38]],
  }, [['inspect', 'Read the chart'], ['explain', 'Check the answer']]),
  'echarts-sankey': material(matrix, ['title', 'alt', 'labels', 'counts'], {
    title: 'ECharts · Trace the predictions',
    alt: 'The highlighted ribbon carries the same ten fox images into the group of fifty-eight dog predictions.',
    labels: ['Cat', 'Dog', 'Fox'], counts: [[41, 6, 3], [4, 42, 4], [2, 10, 38]],
  }, [['inspect', 'Read the chart'], ['explain', 'Check the answer']]),
}

/** Called after schema validation. These bounds depend on another field of the same instance. */
export function paperFieldsValid(name: string, p: JsonObject): boolean {
  switch (name) {
    case 'figure': {
      const { x, y, w, h } = p.region as { x: number, y: number, w: number, h: number }
      const graph = p.graph as { nodes: JsonObject[], edges?: { from: number, to: number }[] } | undefined
      return x + w <= 1 && y + h <= 1 && (!graph?.edges ||
        graph.edges.every(({ from, to }) => from !== to && from < graph.nodes.length && to < graph.nodes.length))
    }
    case 'funnel': {
      const stages = p.stages as { count: number }[]
      return stages.every(({ count }, index) => index === 0 || count <= stages[index - 1]!.count)
    }
    case 'tradeoff':
      return (p.focus as number) < (p.points as JsonObject[]).length
    case 'heatmap': {
      const rows = p.rows as { values: number[] }[], width = (p.columns as string[]).length
      return (p.focusRow as number) < rows.length && (p.focusColumn as number) < width
        && rows.every(row => row.values.length === width)
    }
    case 'highlight':
    case 'table': {
      const count = ((p.labels ?? p.rows) as unknown[]).length
      return (p.from as number) < count && (p.to as number) < count
        && (name === 'highlight' || (p.rows as string[][]).every(row => row.length === (p.columns as string[]).length))
    }
    case 'echarts-line':
    case 'echarts-radar': {
      const values = p.values as number[], high = Math.max(...values)
      return (p.labels as string[]).length === values.length && (p.max === undefined || high <= (p.max as number))
        && (p.metric !== undefined || p.unit !== undefined || high <= 100)
    }
    case 'echarts-heatmap':
    case 'echarts-sankey': {
      const counts = p.counts as number[][], n = (p.labels as string[]).length
      return counts.length === n && counts.every(row => row.length === n)
    }
    case 'benchmark':
    case 'echarts':
    case 'evidence':
    case 'conclusion': {
      const maximum = (p.max ?? p.maximum) as number | undefined
      if (!p.rows) return p.unit === undefined && maximum === undefined
      return maximum === undefined || (p.rows as { value: number }[]).every(row => row.value <= maximum)
    }
    default:
      return true
  }
}
