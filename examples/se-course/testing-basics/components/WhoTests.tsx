import './WhoTests.css'
import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent, ReactNode } from 'react'
import { usePrefersReducedMotion, usePresentationMode } from '@lincyaw/host'
import { LAYER } from '../scenes/space.ts'
import { ROLE, TYPE } from '../scenes/theme.ts'

// One system and a few people, who change places from step to step. The header answers the three questions of the
// title with what the step says about them; a question the step does not answer is "not stated".

const PHASES = ['functional', 'acceptance', 'alphabeta', 'independent'] as const
type Phase = typeof PHASES[number]
type Move = 'none' | 'forward' | 'back'
const TABS: Record<Phase, string> = { functional: 'Functional', acceptance: 'Acceptance', alphabeta: 'Alpha and beta', independent: 'Independent' }
const QUESTIONS = ['who', 'where', 'against what'] as const
const ANSWERS: Record<Phase, Partial<Record<typeof QUESTIONS[number], string>>> = {
  functional: { 'against what': 'requirements' },
  acceptance: { 'who': 'the client', 'against what': 'customer requirements' },
  alphabeta: { who: 'the client', where: 'two sites' },
  independent: { who: 'independent testers' },
}
const NAMES: Record<Phase, string> = { functional: 'Functional testing', acceptance: 'Acceptance testing', alphabeta: 'Alpha and beta testing', independent: 'Independent testing' }
const HEAD = { x: [50.5, 91, 115.5], w: [38.5, 22.5, 44], h: 12 }
const EASE = 'cubic-bezier(0.45, 0, 0.2, 1)'
const place = (x: number, y: number, s = 1) => `translate(${x}px, ${y}px) scale(${s})`

interface TextProps { x: number, y: number, size?: number, color?: string, bold?: boolean, anchor?: 'start' | 'middle' | 'end', children: ReactNode }
const Text = ({ x, y, size = TYPE.body, color = ROLE.ink, bold, anchor = 'start', children }: TextProps) => <text x={x} y={y} fontSize={size} fill={color} fontWeight={bold ? 600 : 400} textAnchor={anchor}>{children}</text>
const Arrow = ({ d, x, y, turn = 0 }: { d: string, x: number, y: number, turn?: number }) => <g><path className="who-line" d={d} /><path className="who-head" d="M0 0 L-2.2 -1.15 L-2.2 1.15 Z" transform={`translate(${x} ${y}) rotate(${turn})`} /></g>

/** A person, centred on the shoulders: 8 wide, 12 tall. */
function Person({ kind, absent }: { kind: 'client' | 'developer' | 'tester', absent?: boolean }) {
  return <g className={`who-person who-${kind}${absent ? ' is-absent' : ''}`}><circle cx={0} cy={-5.6} r={2.6} /><path d="M-4.2 5 V2.4 Q-4.2 -1.8 0 -1.8 Q4.2 -1.8 4.2 2.4 V5 Z" /></g>
}
function System({ open }: { open?: boolean }) {
  return <g className={open ? 'who-system is-open' : 'who-system'}><rect x={-11} y={-8} width={22} height={16} rx={1.4} /><text x={0} y={1.3} fontSize={TYPE.lead} fontWeight={600} textAnchor="middle">system</text></g>
}
const Row = ({ x, y, children, strong }: { x: number, y: number, children: ReactNode, strong?: boolean }) => <g><circle cx={x + 0.7} cy={y - 1.1} r={0.7} fill={strong ? ROLE.ink : ROLE.input} /><Text x={x + 3.2} y={y} size={3.4} bold={strong}>{children}</Text></g>

export default function WhoTests({ phase: given }: { phase?: string }) {
  const asked: Phase = PHASES.find(p => p === given) ?? 'functional'
  const reading = usePresentationMode() === 'document'
  const reduced = usePrefersReducedMotion()
  const [tab, setTab] = useState<Phase>('functional')
  const before = useRef(asked)
  useEffect(() => { if (before.current !== asked) { before.current = asked; setTab(asked) } }, [asked])
  const phase = reading ? tab : asked
  const n = PHASES.indexOf(phase)
  const [shown, setShown] = useState<{ phase: Phase, move: Move, entering: boolean }>({ phase, move: 'none', entering: phase === 'functional' && !reading })
  if (shown.phase !== phase) {
    const step = n - PHASES.indexOf(shown.phase)
    setShown({ phase, move: step === 1 ? 'forward' : step === -1 ? 'back' : 'none', entering: false })
  }
  const move: Move = reduced ? 'none' : shown.move
  const go = (property: string, ms: number, delay = 0) => move === 'none' ? 'none' : move === 'back' ? `${property} 260ms ${EASE}` : `${property} ${ms}ms ${EASE} ${delay}ms`
  const together = (...parts: string[]) => move === 'none' ? 'none' : parts.join(', ')
  /** What goes is gone before what comes is drawn. */
  const fade = (on: boolean, delay = 0, ms = 300) => move === 'back' ? (on ? 'opacity 180ms ease 110ms' : 'opacity 110ms ease') : on ? go('opacity', ms, delay) : go('opacity', 200)
  const layer = (on: boolean, delay = 0, i?: number) => ({ 'style': { opacity: on ? 1 : 0, transition: fade(on, delay), ...(i === undefined ? {} : { '--who-i': i }) } as CSSProperties, 'aria-hidden': !on, ...(i === undefined ? {} : { className: 'who-in' }) })
  /** An actor: where it stands in each phase, and from which phases on it is there. */
  const actor = (on: boolean, at: string, delay = 260) => ({ 'style': { opacity: on ? 1 : 0, transform: at, transition: together(fade(on, on ? delay : 0), go('transform', 640, 120)) } as CSSProperties, 'aria-hidden': !on })
  const ownKeys = (event: KeyboardEvent) => { if ([' ', 'Enter', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) event.stopPropagation() }

  const f = phase === 'functional', a = phase === 'acceptance', ab = phase === 'alphabeta', ind = phase === 'independent'
  const pick = <T,>(...at: [T, T, T, T]) => at[n]!
  return (
    <div className="who" data-phase={phase} data-move={move}>
      {reading
        ? <div className="who-tabs" role="group" aria-label="Steps of the figure" onKeyDown={ownKeys}>{PHASES.map((p, i) => <button key={p} type="button" aria-pressed={p === phase} onClick={() => setTab(p)}>{`${i + 1}. ${TABS[p]}`}</button>)}</div>
        : null}
      <div className="who-scroll">
        <div className={shown.entering && !reduced ? 'who-stage is-entering' : 'who-stage'}>
          <svg className="who-svg" viewBox={`0 0 ${LAYER.w} ${LAYER.h}`} role="group" aria-label={TABS[phase]}>
            {/* The test's name, and the three questions of the title. */}
            {PHASES.map(p => <g key={p} {...layer(p === phase, 200)}><Text x={0.5} y={8.2} size={TYPE.lead} bold>{NAMES[p]}</Text></g>)}
            {QUESTIONS.map((q, i) => {
              const now = ANSWERS[phase][q]
              return (
                <g key={q}>
                  <rect className="who-cell" data-on={now ? true : undefined} x={HEAD.x[i]} y={0.5} width={HEAD.w[i]} height={HEAD.h} rx={1.4} />
                  <Text x={HEAD.x[i]! + 2.4} y={4.9} size={TYPE.small} color={ROLE.muted} bold>{q}</Text>
                  {PHASES.map(p => ANSWERS[p][q] ? <g key={p} {...layer(p === phase, 200)}><Text x={HEAD.x[i]! + 2.4} y={10.2} size={3.4} bold>{ANSWERS[p][q]}</Text></g> : null)}
                  <g {...layer(!now, 200)}><Text x={HEAD.x[i]! + 2.4} y={10.2} size={3.4} color={ROLE.muted}>not stated</Text></g>
                </g>
              )
            })}

            {/* functional: from the requirements, through the test cases, into the black box. */}
            <g {...layer(f, 160, 0)}>
              <Text x={0.5} y={21.5} size={TYPE.lead} bold>requirements</Text>
              <rect className="who-box" x={0.5} y={25} width={40} height={20} rx={1.4} />
              <Text x={20.5} y={36.2} size={TYPE.lead} anchor="middle">use cases</Text>
              <rect className="who-box is-second" x={0.5} y={52} width={40} height={20} rx={1.4} />
              <Text x={20.5} y={61} size={TYPE.lead} anchor="middle">user manual</Text>
              <Text x={20.5} y={66.8} size={TYPE.small} color={ROLE.muted} anchor="middle">alternative source</Text>
            </g>
            <g {...layer(f, 260, 1)}>
              <Arrow d="M41.5 35 C48 35 48 45 53.6 45" x={55} y={45} /><Arrow d="M41.5 62 C48 62 48 51 53.6 51" x={55} y={51} />
              <Text x={56} y={21.5} size={TYPE.lead} bold>test cases</Text>
              <rect className="who-box" x={56} y={25} width={42} height={47} rx={1.4} />
              {['input data', 'flow of events', 'results to check'].map((t, i) => <g key={t}><Text x={61} y={36 + i * 13.5} size={TYPE.lead}>{t}</Text>{i < 2 ? <line className="who-rule" x1={59.5} x2={94.5} y1={41.2 + i * 13.5} y2={41.2 + i * 13.5} /> : null}</g>)}
            </g>
            <g {...layer(f, 360, 2)}>
              <Arrow d="M99 48.5 H111.6" x={113} y={48.5} />
              <Text x={159.5} y={21.5} size={TYPE.lead} bold anchor="end">black box</Text>
              <Text x={137} y={72} color={ROLE.muted} anchor="middle">goal: functionality of the system</Text>
            </g>

            {/* acceptance: the client, not the developer. */}
            <g {...layer(a, 760)}>
              <Text x={26} y={61.6} size={TYPE.lead} bold anchor="middle">client</Text>
              <Text x={26} y={67.2} color={ROLE.muted} anchor="middle">performs the test</Text>
            </g>
            <g {...layer(a, 900)}><Arrow d="M36.5 43 H55.4" x={56.8} y={43} /></g>
            <g {...layer(a, 1000)}><Text x={80} y={67.2} size={TYPE.body} color={ROLE.muted} anchor="middle">goal: meets customer requirements</Text></g>
            <g {...layer(a, 1150)}>
              <path className="who-line is-dashed" d="M103.2 43 H122.6" /><path className="who-no" d="M110.7 40.8 L115.1 45.2 M115.1 40.8 L110.7 45.2" />
              <Text x={134} y={61.6} size={TYPE.lead} color={ROLE.muted} bold anchor="middle">developer</Text>
              <Text x={134} y={67.2} color={ROLE.muted} anchor="middle">does not</Text>
            </g>

            {/* alpha and beta: the same client and the same software at two sites. */}
            {([['alpha', 0.5, "developer's site", 'controlled setting', 'ready to fix bugs'], ['beta', 82, "client's site", 'realistic workout in', 'not present']] as const).map(([name, x, site, setting, dev], i) => (
              <g key={name} {...layer(ab, 300 + i * 340)}>
                <rect className="who-site" data-kind={name} x={x} y={16} width={77.5} height={59.5} rx={1.4} />
                <Text x={x + 4} y={24} size={TYPE.lead} bold>{name}</Text>
                <Text x={x + 73.5} y={24} size={TYPE.lead} anchor="end">{site}</Text>
                <Text x={x + 14} y={50.4} anchor="middle" bold>client</Text>
                <Text x={x + 63} y={50.4} anchor="middle" bold color={i ? ROLE.muted : ROLE.ink}>developer</Text>
                <Arrow d={`M${x + 19.5} 37 H${x + 25.4}`} x={x + 26.8} y={37} />
                <line className="who-rule" x1={x + 4} x2={x + 73.5} y1={54.5} y2={54.5} />
                <Row x={x + 4} y={61.5}>{setting}</Row>
                {i ? <Text x={x + 7.2} y={66} size={3.4}>target environments</Text> : null}
                <Row x={x + 4} y={72}>{`developer ${dev}`}</Row>
              </g>
            ))}

            {/* independent: the builder and, apart, the tester. */}
            <g {...layer(ind, 800)}>
              <Text x={0.5} y={21.5} size={TYPE.lead} bold>programmer</Text>
              <Text x={0.5} y={26.6} color={ROLE.muted}>constructive tasks</Text>
              <Row x={0.5} y={58}>hard to accept a mistake</Row>
              <Row x={0.5} y={64.5}>vested interest in not finding any</Row>
              <Row x={0.5} y={71}>data that makes the program work</Row>
            </g>
            <g {...layer(ind, 900)}><Arrow d="M25 41 H48.6" x={50} y={41} /><Text x={37} y={38.6} size={TYPE.small} color={ROLE.muted} anchor="middle">design, program</Text></g>
            <g {...layer(ind, 1200)}><line className="who-wall" x1={94} x2={94} y1={17} y2={75} /></g>
            <g {...layer(ind, 1450)}>
              <Text x={159.5} y={21.5} size={TYPE.lead} bold anchor="end">independent tester</Text>
              <Row x={102} y={58} strong>tests best</Row>
            </g>
            <g {...layer(ind, 1600)}><Arrow d="M134 41 H77.4" x={76} y={41} turn={180} /><Text x={114} y={38.6} size={TYPE.small} color={ROLE.muted} anchor="middle">seeks to break it</Text></g>

            {/* The actors. */}
            <g {...actor(true, pick(place(137, 48.5, 2), place(80, 43, 2), place(39.5, 37, 1), place(62, 41, 1.05)))}><System open={!f} /></g>
            <g {...actor(ab, ab ? place(121, 37, 1) : n < 2 ? place(80, 43, 2) : place(62, 41, 1.05))}><System open /></g>
            <g {...actor(a || ab, ab || ind ? place(14.5, 38, 1) : place(26, 45, 2), 420)}><Person kind="client" /></g>
            <g {...actor(ab, ab ? place(96, 38, 1) : place(14.5, 38, 1), 640)}><Person kind="client" /></g>
            <g {...actor(n >= 1, pick(place(134, 45, 2), place(134, 45, 2), place(63.5, 38, 1), place(15, 44, 1.2)), 1000)}><Person kind="developer" absent={a} /></g>
            <g {...actor(ab, place(145, 38, 1), 900)}><Person kind="developer" absent /></g>
            <g {...actor(ind, ind ? place(146, 44, 1.2) : place(152, 44, 1.2), 1350)}><Person kind="tester" /></g>
          </svg>
        </div>
      </div>
    </div>
  )
}
