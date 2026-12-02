import './ReductionLab.css'
import { useState } from 'react'
import type { CSSProperties, KeyboardEvent, MouseEvent } from 'react'
import { PmButton, usePresentationMode, useSharedState } from '@lincyaw/host'
import { CELLS, labFails } from '../scenes/data.ts'
import { ROLE, TYPE } from '../scenes/kit.ts'

type Phase = 'predict' | 'reduce' | 'verify'
interface Attempt { kept: string[], result: 'F' | 'P' }
interface Trial { kept: string[], result: 'F' | 'P' | null, history: Attempt[] }
interface LabState { predict: Trial | null, reduce: Trial | null, verify: Trial | null }
const PHASES: Phase[] = ['predict', 'reduce', 'verify']
const FRESH: LabState = { predict: null, reduce: null, verify: null }
const initial = (phase: Phase): Trial => ({ kept: phase === 'predict' ? [...CELLS] : ['b', 'g'], result: phase === 'predict' ? null : 'F', history: [] })
const valid = (raw: unknown, phase: Phase): Trial => {
  if (!raw || typeof raw !== 'object') return initial(phase)
  const r = raw as Partial<Trial>
  return {
    kept: Array.isArray(r.kept) ? CELLS.filter(c => r.kept!.includes(c)) : initial(phase).kept,
    result: r.result === 'F' || r.result === 'P' ? r.result : null,
    history: Array.isArray(r.history) ? r.history.filter(h => h && Array.isArray(h.kept) && (h.result === 'F' || h.result === 'P')).slice(-3) : [],
  }
}
const keys = (event: KeyboardEvent) => { if ([' ', 'Enter', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) event.stopPropagation() }
const mouse = (event: MouseEvent) => { event.preventDefault(); event.stopPropagation() }

function Text({ x, y, children, color = ROLE.ink, size = TYPE.body, anchor = 'start' }: { x: number, y: number, children: string, color?: string, size?: number, anchor?: 'start' | 'middle' | 'end' }) {
  return <text x={x} y={y} fontSize={size} fill={color} textAnchor={anchor}>{children}</text>
}

export default function ReductionLab({ phase: given = 'predict' }: { phase?: string }) {
  const reading = usePresentationMode() === 'document'
  const [tab, setTab] = useState<Phase>('predict')
  const phase = reading ? tab : PHASES.find(p => p === given) ?? 'predict'
  const [raw, setRaw] = useSharedState<LabState>('reduction:lab:trials', FRESH, { scope: 'local' })
  const base = raw && typeof raw === 'object' ? raw : FRESH
  const trial = valid(base[phase], phase)
  const write = (next: Trial) => setRaw({ ...base, [phase]: next })
  const toggle = (c: string) => write({ ...trial, kept: CELLS.filter(x => x === c ? !trial.kept.includes(x) : trial.kept.includes(x)), result: null })
  const run = () => {
    const result = labFails(trial.kept) ? 'F' : 'P'
    write({ ...trial, result, history: [...trial.history, { kept: [...trial.kept], result }].slice(-3) })
  }
  const result = trial.result ?? '?'
  const color = result === 'F' ? ROLE.failure : result === 'P' ? ROLE.pass : ROLE.muted
  return <div className="rd-lab" onClick={e => e.stopPropagation()} onKeyDown={keys}>
    {reading && <div className="rd-lab-tabs" aria-label="Worked states">
      {PHASES.map(p => <PmButton key={p} variant={p === phase ? 'primary' : 'default'} onClick={() => setTab(p)} onMouseDown={mouse} aria-pressed={p === phase}>{p === 'predict' ? 'Try' : p === 'reduce' ? 'Reduced input' : 'Verify'}</PmButton>)}
    </div>}
    <div className="rd-lab-stage">
      <svg className="rd-lab-svg" viewBox="0 0 160 76" role="img" aria-label={`Candidate ${trial.kept.join(', ') || 'empty'}, test result ${result}`}>
        <Text x={6} y={7} size={TYPE.small} color={ROLE.muted}>Illustrative failure oracle</Text>
        <Text x={6} y={16} size={TYPE.body}>{phase === 'predict' ? 'Choose changes to remove, then test' : phase === 'reduce' ? 'Try deleting b or g' : 'Verify the one-deletion neighborhood'}</Text>
        <Text x={6} y={38} size={TYPE.small} color={ROLE.muted}>Current candidate</Text>
        <Text x={6} y={47} size={TYPE.lead}>{`{ ${trial.kept.join(', ') || '∅'} }`}</Text>
        <Text x={143} y={39} size={TYPE.small} anchor="middle">test(c)</Text>
        <Text x={143} y={50} size={TYPE.big} color={color} anchor="middle">{result}</Text>
        {phase === 'verify' && <>
          <Text x={6} y={58} size={TYPE.small} color={ROLE.pass}>{'Reference {b, g}: remove either → P'}</Text>
          <Text x={6} y={66} size={TYPE.small} color={ROLE.accent}>F iff both b and g are retained</Text>
        </>}
        {phase !== 'verify' && trial.history.map((h, i) => <Text key={i} x={6} y={55 + i * 6} size={TYPE.small} color={h.result === 'F' ? ROLE.failure : ROLE.pass}>{`{${h.kept.join(', ') || '∅'}} → ${h.result}`}</Text>)}
        <Text x={6} y={75} size={TYPE.small} color={ROLE.muted}>Select a retained change to remove it; select it again to restore it</Text>
      </svg>
      {CELLS.map((c, i) => <div key={c} className="rd-lab-cell" style={{ left: `${(6 + i * 14) / 160 * 100}%` } as CSSProperties}>
        <PmButton variant={trial.kept.includes(c) ? 'primary' : 'ghost'} density="touch" aria-pressed={trial.kept.includes(c)} aria-label={`${trial.kept.includes(c) ? 'Remove' : 'Restore'} ${c}`} onMouseDown={mouse} onClick={() => toggle(c)}>{c}</PmButton>
      </div>)}
      <div className="rd-lab-actions">
        <PmButton variant="primary" density="touch" onMouseDown={mouse} onClick={run}>Test</PmButton>
        <PmButton density="touch" onMouseDown={mouse} onClick={() => write(initial(phase))}>Reset</PmButton>
      </div>
    </div>
  </div>
}
