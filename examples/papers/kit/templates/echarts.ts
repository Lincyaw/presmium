import { init, use } from 'echarts/core'
import { BarChart } from 'echarts/charts'
import { GridComponent } from 'echarts/components'
import { SVGRenderer } from 'echarts/renderers'
import { evidenceTable } from '../focus.ts'
import { escape } from '../frame.ts'
import { stage } from './stage.ts'

use([BarChart, GridComponent, SVGRenderer])

interface Bars {
  rows: { label: string, value: number }[]
  decimals: number
  unit: string
  max?: number
  columns?: [string,string]
}

// One fixed scale, two transparent layers. Presmium owns the clock, including when seeking back.
// The chart is needed only while building the SVG. No renderer loop runs during a hold.
export function barLayers({ rows, unit, decimals, max }: Bars) {
  const chart = init(null, undefined, { renderer: 'svg', ssr: true, width: 480, height: 226 })
  const axis = 'var(--c-line-strong)'
  const ink = 'var(--c-ink)'
  const end = Math.max(1, max ?? 0, ...rows.map(r=>r.value))
  const layer = (part: 'scale' | 'first' | 'rest') => {
    const include = (i:number) => part === (i === 0 ? 'first' : 'rest')
    const color = part === 'first' ? 'var(--c-muted)' : 'var(--c-accent)'
    chart.setOption({
      animation: false, textStyle: { fontFamily: 'IBM Plex Sans, sans-serif' },
      grid: { left: 110, right: 104, top: 0, bottom: 40, outerBoundsMode: 'none' },
      xAxis: {
        type: 'value', min: 0, max: end, interval: end / 3, show: part === 'scale',
        axisLine: { show: true, lineStyle: { color: axis } },
        axisLabel: { fontSize: 18, color: ink, formatter: (n:number) => +n.toFixed(2) + unit },
        splitLine: { lineStyle: { color: axis, opacity: .4 } },
      },
      yAxis: {
        type: 'category', inverse: true, data: rows.map(r=>r.label),
        axisLabel: { fontSize: 21, color: ink, interval: 0, fontWeight: 600,
          formatter: (name:string,i:number)=>include(i) ? name : '' },
        axisLine: { show: false }, axisTick: { show: false },
      },
      series: [{
        type: 'bar', silent: true, clip: false, barWidth: '43%',
        data: rows.map((r,i)=>include(i) ? r.value : '-'), itemStyle: { color, borderRadius: 3 },
        label: { show: true, position: 'right', distance: 9, fontSize: 21, fontWeight: 650,
          color: ink, textBorderWidth: 0, formatter: ({value}:{value:number})=>value.toFixed(decimals)+unit },
      }],
    }, { notMerge: true })
    return chart.renderToSVGString({ useViewBox: true })
  }
  try {
    return layer('scale') + `<g class="ec-first">${layer('first')}</g><g class="ec-rest">${layer('rest')}</g>`
  } finally {
    chart.dispose()
  }
}

export default stage<Bars>((p,{draw,beat})=>{
  const rows = p.rows.map(r=>[r.label, r.value.toFixed(p.decimals)+p.unit])
  const first = p.rows[0]!, last = p.rows.at(-1)!
  const difference = +(last.value - first.value).toFixed(p.decimals)
  const unit = p.unit==='%' ? Math.abs(difference)===1 ? ' percentage point' : ' percentage points' : p.unit
  const change = difference===0 ? 'No change' :
    `${Math.abs(difference).toFixed(p.decimals)}${escape(unit)} ${difference>0?'higher':'lower'}`
  draw(`
    .ec-body { --remaining:0; --progress:calc(1 - var(--remaining)); height:100%; }
    .ec-view { width:100%; height:100%; display:block; }
    .ec-rest, .ec-change { opacity:var(--progress); }
  `, `<div class="ec-body"><svg class="ec-view" viewBox="0 0 1000 258" role="img">
        <g transform="translate(0 8)">${evidenceTable(p.columns ?? ['Group','Value'],rows,0,rows.length-1)}</g>
        <g transform="translate(507 5)">${barLayers(p)}</g>
        <g class="ec-change">
          <text x="14" y="211" font-size="21" font-weight="570" fill="var(--c-muted)">${escape(last.label)} vs. ${escape(first.label)}</text>
          <text x="14" y="244" font-size="25" font-weight="680" fill="var(--c-accent)">${change}</text>
        </g>
      </svg></div>`)
  beat(0,'.ec-body',{ opacity:0, y:9 })
  beat(1,'.ec-body',{ '--remaining':1 })
})
