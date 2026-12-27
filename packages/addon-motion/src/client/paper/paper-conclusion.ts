import { escape } from './frame.ts'

const parts = ['problem', 'approach', 'result', 'outlook'] as const
export const conclusionSteps = [...parts, 'overview']
export type Conclusion = Record<typeof parts[number], string[]>

// Each drawing has a 448 × 252 view. The same SVG travels from the central
// reading position to a permanent corner. Consecutive drawings exchange
// places from opposite sides, so neither travels across the other.
export function paperConclusion(copy: Conclusion, figures: readonly [string, string, string, string]) {
  const label = (x:number,y:number,line:string,size:number,anchor='middle') =>
    `<text x="${x}" y="${y}" font-size="${size}" font-weight="540" fill="var(--c-ink)" text-anchor="${anchor}">${escape(line)}</text>`
  const textOpacity = (p:string) => `calc(${p} * ${p} * ${p} * ${p})`
  const board = parts.map((key,i) => {
    const [title,first,second,...summary] = copy[key]
    const enter = `var(--${key})`
    const settle = `var(--${conclusionSteps[i+1]})`
    const focus = `(${enter} - ${settle})`
    const right = i%2 === 1
    // The lower arcs clear the top row. Using the same curve for height
    // and scale keeps both lines of the explanation inside the stage.
    const size = i<2 ? focus : `(${focus} * ${focus})`
    const scale = `(.48 + .52 * ${size})`
    const x = `calc(500px + ${right?392:-392}px * (1 - ${focus}) * (1 - .16 * ${focus}))`
    const y = `calc(30px + ${i<2?-4:192}px * (1 - ${size}))`
    // Keep the last summary immediately to the left of its drawing while
    // it settles. Its right edge can never cross the drawing's left edge.
    const summaryX = i===3
      ? `calc(${x} - 224px * ${scale} - 20px - 230px * var(--overview))`
      : right?'534px':'237px'
    return `<g style="opacity:${enter}">
      <g style="transform:translate(${x},${y})">
        <text text-anchor="middle" font-weight="730" fill="var(--c-accent)"
          style="font-size:calc(25px + 7px * ${focus})">${escape(title!)}</text>
        <g style="transform:translateY(22px) scale(calc(${scale}))">
          <g transform="translate(-224 0)">${figures[i]}</g>
          <g data-width="520" style="opacity:${textOpacity(focus)}">
            ${label(0,296,first!,24)}${label(0,331,second!,24)}
          </g>
        </g>
      </g>
      <g data-width="225" style="opacity:${textOpacity('var(--overview)')};transform:translate(${summaryX},${i<2?75:274}px) scale(var(--overview))">
        ${summary.map((line,j)=>label(0,j*30,line,21.5,'start')).join('')}
      </g>
    </g>`
  }).join('')
  return `<svg width="1000" height="410" overflow="hidden">${board}</svg>`
}

// Reuse the paper’s measurements on a common percentage scale. The labels
// remain readable after the chart moves into the lower left quadrant.
export function recapBars(rows: [string,number,string][]) {
  return rows.map(([label,value,color],i)=>{
    const y = 45 + 123*i
    return `<g transform="translate(0 ${y})" fill="var(--c-ink)" font-size="36" font-weight="640">
      <text>${escape(label)}</text>
      <text x="448" text-anchor="end">${value.toFixed(1)}%</text>
      <rect y="21" width="448" height="34" rx="6" fill="var(--c-sunk)"/>
      <rect y="21" width="${4.48*value}" height="34" rx="6" fill="${escape(color)}"/>
    </g>`
  }).join('')
}
