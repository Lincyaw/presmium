import { init, use, type EChartsCoreOption } from 'echarts/core'
import { HeatmapChart, SankeyChart } from 'echarts/charts'
import { GraphicComponent, GridComponent, VisualMapComponent } from 'echarts/components'
import { SVGRenderer } from 'echarts/renderers'

use([HeatmapChart, SankeyChart, GraphicComponent, GridComponent, VisualMapComponent, SVGRenderer])

const ink = 'var(--c-ink)', muted = 'var(--c-muted)', accent = 'var(--c-accent)'
const fontFamily = 'IBM Plex Sans, sans-serif'
const width = 510, height = 288

function render(options: EChartsCoreOption): string {
  const chart = init(null, undefined, { renderer: 'svg', ssr: true, width, height })
  try {
    chart.setOption({ animation: false, textStyle: { fontFamily, color: ink }, ...options })
    return chart.renderToSVGString({ useViewBox: true })
  } finally {
    chart.dispose()
  }
}

const heading = (x: number, y: number, text: string, align = 'center') => ({
  type: 'text', x, y, style: { text, align, fontFamily, fontSize: 19, fontWeight: 650, fill: muted },
})

// Rows are actual classes. Preserve row-major order to break ties the same way in both charts.
export function matrix(labels: string[], counts: number[][]) {
  const n = labels.length
  if (n < 2 || n > 4 || counts.length !== n ||
      counts.some(row => row.length !== n || row.some(v => !Number.isSafeInteger(v) || v < 0))) {
    throw new RangeError('Provide a square matrix of nonnegative counts for 2–4 classes.')
  }
  const cells = counts.flatMap((row, actual) => row.map((value, predicted) => ({ actual, predicted, value })))
  const focus = cells.filter(c => c.actual !== c.predicted && c.value > 0).sort((a,b) => b.value - a.value)[0]
  return { n, cells, focus, maximum: Math.max(...counts.flat()) }
}

export function heatmapChart(labels: string[], counts: number[][]): string {
  const { n, cells, focus, maximum } = matrix(labels, counts)
  const grid = { left: 102, right: 4, top: 72, bottom: 6, outerBoundsMode: 'none' }
  const w = (width - grid.left - grid.right) / n, h = (height - grid.top - grid.bottom) / n
  const axis = (selected?: number) => ({
    type: 'category', data: labels, axisLine: { show: false }, axisTick: { show: false },
    axisLabel: { fontSize: 19, fontWeight: 600, interval: 0, margin: 12,
      color: (_: string, i: number) => i === selected ? accent : ink },
  })
  return render({
    grid,
    graphic: [
      heading(grid.left - 12, 41, 'Actual', 'right'), heading(grid.left + w * n / 2, 4, 'Predicted'),
      ...(focus ? [{ type: 'rect', z: 8,
        shape: { x: grid.left + w * focus.predicted + 2, y: grid.top + h * focus.actual + 2,
          width: w - 4, height: h - 4, r: 5 },
        style: { fill: 'none', stroke: accent, lineWidth: 3 } }] : []),
    ],
    xAxis: { ...axis(focus?.predicted), position: 'top' },
    yAxis: { ...axis(focus?.actual), inverse: true },
    // Scale the fill only. The numbers keep their contrast even in nearly empty cells.
    visualMap: { show: false, dimension: 2, min: 0, max: maximum || 1, inRange: { opacity: [.06, .38] } },
    series: [{
      type: 'heatmap', silent: true,
      data: cells.map(c => [c.predicted, c.actual, c.value]),
      itemStyle: { color: accent, borderColor: 'var(--c-surface)', borderWidth: 4 },
      label: { show: true, opacity: 1, color: ink, fontSize: 21, fontWeight: 620,
        formatter: ({ value }: { value: number[] }) => String(value[2]) },
    }],
  })
}

export function sankeyChart(labels: string[], counts: number[][]): string {
  const { cells, focus, maximum } = matrix(labels, counts)
  const headings = [heading(50, 7, 'Actual'), heading(width - 50, 7, 'Predicted')]
  if (!maximum) return render({ graphic: [...headings, heading(width / 2, 134, 'No observations')] })
  const nodes = [focus?.actual, focus?.predicted].flatMap((selected, depth) => labels.map((label, i) => {
    const color = selected === i ? accent : muted
    return {
      name: depth + '-' + i, depth, itemStyle: { color },
      label: { formatter: () => label, position: depth ? 'right' : 'left', distance: 10,
        fontSize: 19, fontWeight: 620, color: selected === i ? accent : ink },
    }
  }))
  return render({
    graphic: headings,
    series: [{
      type: 'sankey', silent: true, draggable: false, layoutIterations: 0,
      top: 49, bottom: 12, left: 100, right: 100, nodeWidth: 11, nodeGap: 22,
      data: nodes,
      links: cells.map(c => ({
        source: '0-' + c.actual, target: '1-' + c.predicted, value: c.value,
        lineStyle: { color: c === focus ? accent : 'var(--c-line-strong)', opacity: c === focus ? .96 : .46 },
        edgeLabel: { show: c === focus, formatter: '{c}', fontSize: 20, fontWeight: 680, color: ink,
          textBorderColor: 'var(--c-surface)', textBorderWidth: 4 },
      })),
    }],
  })
}
