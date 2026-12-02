import { useSharedState, usePresentationMode, PmButton } from '@lincyaw/host'
import { useRef } from 'react'
import type { KeyboardEvent } from 'react'
import { PROGRAM, TYPE } from '../scenes/kit.ts'
import './PathLab.css'

type Phase = 'choose' | 'run' | 'challenge' | 'answer'
interface Input { x: number, y: number }
interface LabState { x: string, y: string, result: Input | null }
const INITIAL: LabState = { x: '22', y: '7', result: null }
export function traceInput({ x, y }: Input) {
  const z = 2 * y
  const first = z === x
  const second = first && x > y + 10
  return { x, y, z, first, second, route: !first ? 'First guard: false' : second ? 'ERROR' : 'Second guard: false', pc: !first ? '2y₀ ≠ x₀' : second ? '2y₀ = x₀ ∧ x₀ > y₀ + 10' : '2y₀ = x₀ ∧ x₀ ≤ y₀ + 10' }
}
const validInteger = (s: string) => /^-?\d+$/.test(s) && Number(s) >= -100 && Number(s) <= 100
const stopKeys = (e: KeyboardEvent) => { if ([' ', 'Enter', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.key)) e.stopPropagation() }
export default function PathLab({ phase = 'choose' }: { phase?: Phase }) {
  const reading = usePresentationMode() === 'document'
  const root = useRef<HTMLDivElement>(null)
  const effectivePhase = reading ? 'choose' : phase
  const [lab, setLab] = useSharedState<LabState>('symbolic-execution:path-lab', INITIAL, { scope: 'local' })
  const valid = validInteger(lab.x) && validInteger(lab.y)
  const draft = { x: Number(lab.x), y: Number(lab.y) }
  const input = effectivePhase === 'answer' ? { x: 30, y: 15 } : lab.result ?? (effectivePhase === 'run' && valid ? draft : null)
  const result = input && traceInput(input)
  const setInput = (next: Input) => setLab({ x: String(next.x), y: String(next.y), result: null })
  const fieldKeys = (e: KeyboardEvent<HTMLInputElement>) => {
    if (!reading && (e.key === 'PageUp' || e.key === 'PageDown')) {
      e.preventDefault(); e.stopPropagation(); e.currentTarget.blur()
      root.current?.dispatchEvent(new globalThis.KeyboardEvent('keydown', { key: e.key, bubbles: true, cancelable: true }))
    }
  }
  const run = () => { if (valid) setLab({ ...lab, result: draft }) }
  return <div ref={root} className={`sex-lab${reading ? ' sex-lab--document' : ''}`} data-phase={effectivePhase} onClick={e => e.stopPropagation()} onKeyDown={stopKeys}>
    <svg className="sex-lab__svg" viewBox="0 0 160 76" role="img" aria-label="Program, concrete values and branch outcomes">
      <rect className="sex-lab__panel" x="2" y="7" width="66" height="51" rx="1.6" />
      {PROGRAM.map((line, i) => <text className={`sex-lab__code${i === 5 && result?.second ? ' sex-lab__error' : ''}`} x="5" y={14 + i * 6.4} fontSize={TYPE.small} key={i}>{line}</text>)}
      <text x="76" y="12" fontSize={TYPE.lead} className="sex-lab__strong">{effectivePhase === 'challenge' ? 'Reach ERROR' : effectivePhase === 'answer' ? 'Both guards hold' : 'Predict the path'}</text>
      <text x="76" y="21" fontSize={TYPE.body} className="sex-lab__concrete">{input ? `x = ${input.x}    y = ${input.y}` : `x = ${lab.x}    y = ${lab.y}`}</text>
      {result ? <g aria-live="polite">
        <text x="76" y="30" fontSize={TYPE.lead} className="sex-lab__concrete">z = 2 × {result.y} = {result.z}</text>
        <text x="76" y="39" fontSize={TYPE.body}>z == x: {result.first ? 'true' : 'false'}</text>
        <text x="76" y="47" fontSize={TYPE.body}>{result.first ? `x > y + 10: ${result.second ? 'true' : 'false'}` : 'Inner guard: not reached'}</text>
        <text x="76" y="56" fontSize={TYPE.lead} className={result.second ? 'sex-lab__error' : 'sex-lab__strong'}>{result.route}</text>
        <text x="4" y="64" fontSize={TYPE.small} className="sex-lab__symbolic">PC: {result.pc}</text>
      </g> : <g>
        <text x="76" y="33" fontSize={TYPE.body}>First guard / second guard / ERROR?</text>
        <text x="76" y="44" fontSize={TYPE.body} className="sex-lab__muted">Choose values, then press Run</text>
        <text x="4" y="64" fontSize={TYPE.small} className="sex-lab__muted">Integer inputs: −100 to 100</text>
      </g>}
    </svg>
    {reading && <div className="sex-lab__reading">
      <pre>{PROGRAM.join('\n')}</pre>
      <p>Integer inputs: −100 to 100</p>
      <p>x = {lab.x}, y = {lab.y}</p>
      {result ? <>
        <p>z = {result.z}; z == x: {result.first ? 'true' : 'false'}</p>
        <p>{result.first ? `x > y + 10: ${result.second ? 'true' : 'false'}` : 'Inner guard: not reached'}</p>
        <p className={result.second ? 'sex-lab__reading-error' : ''}>{result.route}</p>
        <p>PC: {result.pc}</p>
      </> : <p>Predict the path, then press Run.</p>}
    </div>}
    {effectivePhase !== 'answer' && <div className="sex-lab__controls pm-ui" onMouseDown={e => {
      if (e.target instanceof HTMLInputElement) return
      e.preventDefault()
      const active = document.activeElement
      if (active instanceof HTMLElement && root.current?.contains(active)) active.blur()
    }}>
      <label className="sex-lab__field">x <input className="pm-ui-input" type="text" inputMode="numeric" aria-label="x" aria-invalid={!validInteger(lab.x)} onKeyDown={fieldKeys} maxLength={4} value={lab.x} onChange={e => setLab({ ...lab, x: e.target.value, result: null })} /></label>
      <label className="sex-lab__field">y <input className="pm-ui-input" type="text" inputMode="numeric" aria-label="y" aria-invalid={!validInteger(lab.y)} onKeyDown={fieldKeys} maxLength={4} value={lab.y} onChange={e => setLab({ ...lab, y: e.target.value, result: null })} /></label>
      <PmButton density="touch" variant="primary" disabled={!valid} onClick={run}>Run</PmButton>
      {effectivePhase !== 'challenge' && <PmButton density="touch" onClick={() => setInput({ x: 22, y: 7 })}>22, 7</PmButton>}
      {effectivePhase !== 'challenge' && <PmButton density="touch" onClick={() => setInput({ x: 2, y: 1 })}>2, 1</PmButton>}
      {effectivePhase !== 'challenge' && <PmButton density="touch" onClick={() => setInput({ x: 30, y: 15 })}>30, 15</PmButton>}
      <PmButton density="touch" variant="ghost" onClick={() => setLab(INITIAL)}>Reset</PmButton>
    </div>}
  </div>
}
