import { init, use, type ComposeOption } from 'echarts/core'
import { LineChart, RadarChart, type LineSeriesOption, type RadarSeriesOption } from 'echarts/charts'
import { GridComponent, RadarComponent, type GridComponentOption, type RadarComponentOption } from 'echarts/components'
import { SVGRenderer } from 'echarts/renderers'

use([GridComponent, RadarComponent, LineChart, RadarChart, SVGRenderer])

type Profile = ComposeOption<GridComponentOption | RadarComponentOption | LineSeriesOption | RadarSeriesOption>
const ink = 'var(--c-ink)', muted = 'var(--c-muted)', accent = 'var(--c-accent)'
const grid = { color: 'var(--c-line-strong)', opacity: .55, width: 1.4 }
const marks = {
  silent: true, symbol: 'circle', symbolSize: 12,
  itemStyle: { color: accent }, lineStyle: { color: accent, width: 4 },
}

function render(option: Profile): string {
  const chart = init(null, undefined, { renderer: 'svg', ssr: true, width: 510, height: 288 })
  try {
    chart.setOption({ ...option, animation: false, textStyle: { fontFamily: 'IBM Plex Sans, sans-serif' } })
    return chart.renderToSVGString({ useViewBox: true })
  } finally {
    chart.dispose()
  }
}

export function lineChart(labels: string[], values: number[], max = 100, unit = '%'): string {
  const stride = 376 / (labels.length - 1)
  const labelWidth = Math.min(80, stride - 6)
  const suffix = unit.length <= 2 ? unit : ''
  return render({
    grid: { top: 40, left: 92, right: 42, bottom: 44, outerBoundsMode: 'none' },
    xAxis: {
      type: 'category', data: labels, boundaryGap: false,
      axisLine: { show: false }, axisTick: { show: false },
      axisLabel: { color: ink, fontSize: 19, fontWeight: 600, interval: 0, margin: 14, width: labelWidth, overflow: 'truncate' },
    },
    yAxis: {
      type: 'value', min: 0, max, interval: max / 4,
      axisLabel: { color: muted, fontSize: 18, formatter: value => String(+value.toPrecision(5)) + suffix, margin: 15 },
      splitLine: { lineStyle: grid },
    },
    series: [{
      type: 'line', ...marks, data: values, clip: false, showAllSymbol: true,
      label: { show: true, position: 'top', distance: 9, color: ink, fontSize: 20,
        fontWeight: 600, formatter: p => String(p.value) + suffix, textBorderColor: 'var(--c-surface)', textBorderWidth: 4 },
    }],
  })
}

export function radarChart(labels: string[], values: number[], max = 100, unit = '%'): string {
  return render({
    radar: {
      // Stack values on the sides. The top and bottom spokes each have room for one line.
      indicator: labels.map((label, i) => ({
        name: label + (i === 0 || i === labels.length / 2 ? ' ' : '\n') + values[i] + (unit.length <= 2 ? unit : ''),
        min: 0, max,
      })),
      radius: 104, splitNumber: 5, axisNameGap: 11,
      axisName: { color: ink, fontSize: 20, fontWeight: 600, lineHeight: 23, width: 138, overflow: 'truncate' },
      axisLine: { lineStyle: grid }, splitLine: { lineStyle: grid }, splitArea: { show: false },
    },
    series: [{
      type: 'radar', ...marks, data: [{ value: values }], areaStyle: { color: accent, opacity: .15 },
    }],
  })
}
