import './UnitTest.css'
import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent, MouseEvent, ReactNode } from 'react'
import { usePrefersReducedMotion, usePresentationMode, useSharedState } from '@lincyaw/host'
import { TYPE } from '../scenes/theme.ts'

const PHASES = ['code', 'driver', 'data', 'oracle', 'run', 'faults'] as const
type Phase = typeof PHASES[number]
const TABS: Record<Phase, string> = { code: 'Code', driver: 'Driver', data: 'Data', oracle: 'Oracle', run: 'Run', faults: 'Faults' }

// ---- The model: the class of the slide in JavaScript, with a fault switch. Every verdict on the page comes from running it.

export type Fault = 'adds' | 'unchecked' | 'boundary'
class Rejected extends Error {}

/** The program under test; `fault` changes withdraw exactly as the code on the page shows it. */
export function savingsAccount(fault?: Fault) {
  let balance = 0
  return {
    deposit(amount: number) { balance += amount },
    withdraw(amount: number) {
      if (fault === 'boundary' ? amount >= balance : fault !== 'unchecked' && amount > balance) throw new Rejected()
      if (fault === 'adds') balance += amount
      else balance -= amount
    },
    getBalance: () => balance,
  }
}

export interface Verdict { pass: boolean, got: string }
type Account = ReturnType<typeof savingsAccount>
interface Test { id: string, name: string, lines: string[], data: string, expected: string, run(account: Account): Verdict }

export const TESTS: Test[] = [
  { id: 'original', name: 'withdrawTest', lines: ['withdrawTest'], data: '−100', expected: '200', run(target) { target.deposit(300); const amount = 100; target.withdraw(amount); return is(target.getBalance(), 200) } },
  { id: 'more', name: 'more than the balance', lines: ['more than', 'the balance'], data: '−301', expected: 'rejected', run(target) { target.deposit(300); target.withdraw(301); return { pass: false, got: `balance ${number(target.getBalance())}` } } },
  { id: 'whole', name: 'the whole balance', lines: ['the whole', 'balance'], data: '−300', expected: '0', run(target) { target.deposit(300); target.withdraw(300); return is(target.getBalance(), 0) } },
]
const number = (value: number) => String(value).replace('-', '−')
const is = (got: number, expected: number): Verdict => ({ pass: got === expected, got: `balance ${number(got)}` })

/** One test on one program, really run: a rejected withdrawal is what `more` expects and a failure of the others. */
export function runTest(test: Test, fault?: Fault): Verdict {
  try { return test.run(savingsAccount(fault)) } catch (error) {
    if (!(error instanceof Rejected)) throw error
    return { pass: test.expected === 'rejected', got: 'rejected' }
  }
}
/** A fault is found when some chosen test fails on the program that has it. Each fault is injected into its own copy. */
export const finds = (tests: Test[], fault: Fault) => tests.some(test => !runTest(test, fault).pass)

interface FaultInfo { id: Fault, name: string, lines: [string, string] }
const FAULTS: FaultInfo[] = [
  { id: 'adds', name: 'adds instead of subtracts', lines: ['adds instead', 'of subtracts'] },
  { id: 'unchecked', name: 'no balance check', lines: ['no balance', 'check'] },
  { id: 'boundary', name: '>= for >', lines: ['>=', 'for >'] },
]
/** What running the slide's test does to the balance, line by line. */
const TRACE = (() => {
  const target = savingsAccount(), rows: { line: number, balance: number }[] = []
  target.deposit(300); rows.push({ line: 3, balance: target.getBalance() })
  rows.push({ line: 4, balance: target.getBalance() })
  target.withdraw(100); rows.push({ line: 5, balance: target.getBalance() })
  rows.push({ line: 6, balance: target.getBalance() })
  return rows
})()
const ORIGINAL = runTest(TESTS[0]!)

// ---- The code of the slide. `withdraw` opens in `faults` only.

const CLASS = ['class SavingsAccount {', '  …', '  public void deposit( int amount ) { … }', '  public void withdraw( int amount ) { … }', '  public int getBalance( ) { … }', '}']
const OPEN = ['  public void withdraw( int amount ) {', '    if ( amount > balance )', '      throw new IllegalArgumentException();', '    balance -= amount;', '  }']
const TEST = ['@Test', 'public void withdrawTest( ) {', '  SavingsAccount target = new SavingsAccount();', '  target.deposit( 300 );', '  int amount = 100;', '  target.withdraw( amount );', '  Assert.assertTrue( target.getBalance( ) == 200 );', '}']

const CODE = { x: 4.6, size: 2.8, dy: 4.55, top: 6.4 }
// The width of a character, whatever monospace face is there: textLength holds every line to it, so highlights line up.
const CHAR = 1.68
const TEST_TOP = CODE.top + 6 * CODE.dy + 5.1
const R = { x: 99, w: 60 } // the right-hand panel
const F = { x: 80.6, w: 78.4 } // the panel of `faults`, wider than R because the code column is narrower there
const mid = (y: number, size: number) => y + size * 0.36
const vars = (values: Record<string, string | number>) => values as CSSProperties
const halt = (event: KeyboardEvent) => { event.preventDefault(); event.stopPropagation() }
const KEYS = [' ', 'Enter', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End']
// A click does not take the focus: the keyboard keeps moving the slide after it.
const keepFocus = (event: MouseEvent) => event.preventDefault()

const KEYWORD = /(\b(?:class|public|void|int|new|if|throw)\b|@Test)/
/** One line of code: keywords bold as on the slide, `mark` a stretch of text with a highlight behind it. */
function Line({ text, tone, struck, mark, was }: { text: string, tone?: 'ink' | 'muted', struck?: boolean, mark?: string, was?: string }) {
  const indent = text.length - text.trimStart().length
  const body = text.trimStart()
  const at = mark ? text.indexOf(mark) : -1
  return (
    <>
      {mark && at >= 0 ? <rect className="utx-mark" x={CODE.x + at * CHAR - 0.15} y={-CODE.size * 0.92} width={mark.length * CHAR + 0.3} height={CODE.size * 1.24} rx={0.5} /> : null}
      <text className={`utx-code${tone === 'muted' ? ' is-muted' : ''}${struck ? ' is-struck' : ''}`} x={CODE.x + indent * CHAR} y={0} fontSize={CODE.size} textLength={body.length * CHAR} lengthAdjust="spacingAndGlyphs">
        <tspan className="utx-src">{body.split(KEYWORD).map((part, i) => i % 2 ? <tspan key={i} className="utx-key">{part}</tspan> : part)}</tspan>
      </text>
      {was ? <text className="utx-code utx-was" x={CODE.x + (text.length + 3) * CHAR} y={0} fontSize={CODE.size}>{was}</text> : null}
    </>
  )
}

/** A part that leaves keeps what it showed until it is gone. */
function useHeld<T>(value: T, shown: boolean): T {
  const held = useRef(value)
  if (shown) held.current = value
  return held.current
}

interface ButtonProps { live: boolean, label: string, pressed?: boolean, disabled?: boolean, onPress(): void, children: ReactNode, className?: string, x: number, y: number, w: number, h: number }
function Button({ live, label, pressed, disabled, onPress, children, className = '', x, y, w, h }: ButtonProps) {
  const press = () => { if (!disabled) onPress() }
  return (
    <g className={`utx-button ${className}`} data-pressed={pressed || undefined} data-idle={disabled || undefined} {...(live
      ? {
          'role': 'button',
          'tabIndex': 0,
          'aria-label': label,
          'aria-pressed': pressed,
          'aria-disabled': disabled || undefined,
          'onMouseDown': keepFocus,
          'onClick': (event: MouseEvent) => { event.stopPropagation(); press() },
          'onKeyDown': (event: KeyboardEvent) => {
            if (event.altKey || event.ctrlKey || event.metaKey || !KEYS.includes(event.key)) return
            halt(event)
            if ((event.key === ' ' || event.key === 'Enter') && !event.repeat) press()
          },
        }
      : {})}>
      <rect className="utx-button__ring" x={x - 0.7} y={y - 0.7} width={w + 1.4} height={h + 1.4} rx={1.9} />
      <rect className="utx-button__box" x={x} y={y} width={w} height={h} rx={1.3} />
      {children}
    </g>
  )
}

function Card({ y, title, sub, on, active, fresh }: { y: number, title: string, sub: string, on: boolean, active: boolean, fresh?: boolean }) {
  return (
    <g className="utx-card" data-on={on || undefined} data-active={active || undefined} data-fresh={fresh || undefined} transform={`translate(${R.x} ${y})`}>
      <g className="utx-card__body">
        <rect className="utx-card__box" x={0} y={0} width={R.w} height={10.4} rx={1.6} />
        <text className="utx-strong" x={3} y={4.5} fontSize={TYPE.body}>{title}</text>
        <text className="utx-muted utx-mono" x={3} y={8.6} fontSize={TYPE.small}>{sub}</text>
      </g>
    </g>
  )
}

function Mark({ x, y, pass, r = 2.2 }: { x: number, y: number, pass: boolean, r?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${r / 1.25})`}>
      <circle r={1.25} className={pass ? 'utx-pass' : 'utx-fail'} />
      <path className="utx-glyph" d={pass ? 'M-.6 .05 L-.17 .48 L.62-.42' : 'M-.48-.48 L.48 .48 M.48-.48 L-.48 .48'} />
    </g>
  )
}

interface Choice { faults: Fault[], tests: string[], active?: Fault }
/** How `faults` opens, and what Reset returns to: one fault, the slide's own test. */
const START: Choice = { faults: ['adds'], tests: [], active: 'adds' }
function valid(value: unknown): Choice {
  const given = (value ?? START) as Partial<Record<keyof Choice, unknown>>
  if (!Array.isArray(given.faults) || !Array.isArray(given.tests)) return START
  const faults = FAULTS.map(f => f.id).filter(id => Array.isArray(given.faults) && given.faults.includes(id))
  const tests = TESTS.slice(1).map(t => t.id).filter(id => Array.isArray(given.tests) && given.tests.includes(id))
  return { faults, tests, active: faults.find(id => id === given.active) }
}

export default function UnitTest({ phase: given }: { phase?: string }) {
  const reading = usePresentationMode() === 'document'
  const reduced = usePrefersReducedMotion()
  const asked: Phase = PHASES.find(p => p === given) ?? 'code'
  // A web page has no steps: the reader moves through the phases with the tabs.
  const [tab, setTab] = useState<Phase>('code')
  const phase = reading ? tab : asked
  const n = PHASES.indexOf(phase)
  const past = (p: Phase) => n >= PHASES.indexOf(p)

  const [stored, setStored] = useSharedState<Choice>('unit-test:choice', START, { scope: 'local' })
  const choice = valid(stored)
  const [trail, setTrail] = useState({ phase, played: undefined as Phase | undefined, count: 0 })
  const [tick, setTick] = useState(0)
  if (trail.phase !== phase) {
    setTrail({ phase, played: n - PHASES.indexOf(trail.phase) === 1 ? phase : undefined, count: trail.count + 1 })
    setTick(0)
  }
  const animate = reduced ? undefined : trail.played
  // `run` steps through the test line by line.
  const running = animate === 'run'
  useEffect(() => {
    if (!running) return
    const timers = TRACE.map((_, k) => setTimeout(() => setTick(k + 1), 500 + k * 650))
    return () => timers.forEach(clearTimeout)
  }, [running, trail.count])
  const done = running ? tick : phase === 'run' ? TRACE.length : 0
  const balance = done ? TRACE[done - 1]!.balance : undefined
  const verdict = done === TRACE.length ? ORIGINAL : undefined

  const faults = phase === 'faults'
  const tests = TESTS.filter(t => t.id === 'original' || choice.tests.includes(t.id))
  const injected = FAULTS.filter(f => choice.faults.includes(f.id))
  const baseline = tests.filter(t => runTest(t).pass).length
  const found = injected.filter(f => finds(tests, f.id))
  const active = choice.active
  const shownRun = useHeld({ balance: balance ?? 0, verdict }, phase === 'run')

  const save = (next: Choice) => setStored(next)
  const toggleFault = (id: Fault) => {
    const on = !choice.faults.includes(id)
    const list = on ? [...choice.faults, id] : choice.faults.filter(f => f !== id)
    save({ ...choice, faults: list, active: on ? id : choice.active === id ? list.at(-1) : choice.active })
  }
  const toggleTest = (id: string) => save({ ...choice, tests: choice.tests.includes(id) ? choice.tests.filter(t => t !== id) : [...choice.tests, id] })
  const dirty = choice.tests.length > 0 || choice.faults.join() !== START.faults.join()

  // ---- The code column: the class block opens in `faults`, the lines below withdraw slide down to make room.
  const body = (index: number): ReactNode => {
    const text = OPEN[index]!
    if (index === 1) return active === 'unchecked' ? <Line text={text} struck /> : active === 'boundary' ? <Line text="    if ( amount >= balance )" mark=">=" was="was >" /> : <Line text={text} />
    if (index === 2) return <Line text={text} struck={active === 'unchecked'} />
    if (index === 3) return active === 'adds' ? <Line text="    balance += amount;" mark="+=" was={'was −='} /> : <Line text={text} />
    return <Line text={text} />
  }
  const classLine = (index: number, y: number, key: string, node: ReactNode, className = '') => (
    <g key={key} className={`utx-line ${className}`} style={{ transform: `translate(0px, ${y}px)` }}>{node}</g>
  )
  const step = CODE.dy
  const openExtra = 4 // withdraw takes 5 lines open, 1 closed
  const lines: ReactNode[] = []
  CLASS.forEach((text, i) => {
    const after = i > 3
    const y = CODE.top + (i + (faults && after ? openExtra : 0)) * step
    // withdraw is one line that stays: only its `{ … }` opens.
    const node = i === 3
      ? <><Line text={OPEN[0]!} /><g className={`utx-tail${faults ? ' is-closed' : ''}`}><Line text={' '.repeat(OPEN[0]!.length) + text.slice(OPEN[0]!.length)} /></g></>
      : <Line text={text} />
    lines.push(classLine(i, y, `c${i}`, node))
  })
  OPEN.forEach((_, i) => { if (i > 0) lines.push(classLine(i, CODE.top + (3 + i) * step, `o${i}`, body(i), faults ? 'is-open' : 'is-closed')) })
  const classHeight = (faults ? 10 : 6) * step + 4.2

  const testNote = past('driver') ? 'is-on' : ''
  const marks = (line: number) => line === 3 ? (past('data') ? '300' : undefined) : line === 4 ? (past('data') ? '100' : undefined) : line === 6 ? (past('oracle') ? '200' : undefined) : undefined
  const markClass = (line: number) => line === 6 ? 'is-oracle' : 'is-data'
  const now = phase === 'data' ? 'is-data' : phase === 'oracle' ? 'is-oracle' : ''
  const testBlock = (
    <g className="utx-testblock" data-on={!faults || undefined} data-play={animate === 'faults' || undefined}>
      <rect className={`utx-block ${testNote}`} x={1.4} y={TEST_TOP - 4.4} width={94} height={8 * step + 3.6} rx={1.6} data-active={phase === 'driver' || undefined} />
      {TEST.map((text, i) => (
        <g key={i} className={`utx-testline ${marks(i) ? `${markClass(i)} ${now === markClass(i) ? 'is-now' : ''}` : ''}`} transform={`translate(0 ${TEST_TOP + i * step})`}>
          <Line text={text} mark={marks(i)} />
        </g>
      ))}
      {/* The line the test has reached. */}
      <g className="utx-cursor" data-on={(phase === 'run' && done > 0) || undefined} style={{ transform: `translate(0px, ${TEST_TOP + (TRACE[Math.max(done, 1) - 1]!.line) * step}px)` }}>
        <path d="M1.9 -2.2 L4 -1.05 L1.9 0.1 Z" />
      </g>
    </g>
  )

  // ---- The right-hand panel.
  const cards = [
    { y: 2, title: 'unit', sub: 'class SavingsAccount', on: true, active: phase === 'code' },
    { y: 13.6, title: 'unit test', sub: 'withdrawTest( )', on: true, active: phase === 'code' },
    { y: 25.2, title: 'test driver', sub: 'withdrawTest( )', on: past('driver'), active: phase === 'driver', fresh: phase === 'driver' },
    { y: 36.8, title: 'test data', sub: '300, 100', on: past('data'), active: phase === 'data', fresh: phase === 'data' },
    { y: 48.4, title: 'test oracle', sub: 'expected balance 200', on: past('oracle'), active: phase === 'oracle', fresh: phase === 'oracle' },
  ]
  const run = (
    <g className="utx-run" data-on={phase === 'run' || undefined}>
      <text className="utx-muted" x={R.x} y={66.5} fontSize={TYPE.body}>balance</text>
      <text className="utx-strong utx-num" x={R.x + 16} y={67.2} fontSize={TYPE.big}>{shownRun.balance}</text>
      <g className="utx-verdict" data-on={shownRun.verdict ? true : undefined} transform="translate(142 64.6)">
        <Mark x={0} y={0} pass={shownRun.verdict?.pass ?? true} r={3} />
        <text className="utx-strong" x={5} y={1.6} fontSize={TYPE.lead}>{shownRun.verdict ? (shownRun.verdict.pass ? 'pass' : 'fail') : ''}</text>
      </g>
    </g>
  )

  const COL = { x: 102.6, w: 18.8 }
  const ROWY = (i: number) => [22.2, 33, 45][i]!
  const verdictY = 57
  const matrix = (
    <g className="utx-matrix" data-on={faults || undefined} aria-hidden={faults ? undefined : true}>
      {FAULTS.map((f, c) => {
        const on = choice.faults.includes(f.id), x = COL.x + c * COL.w
        return (
          <Button key={f.id} live={faults} label={`Fault in withdraw: ${f.name}`} pressed={on} onPress={() => toggleFault(f.id)} className="utx-fault" x={x + 0.5} y={2} w={COL.w - 1} h={13.4}>
            <text className={on ? 'utx-strong' : 'utx-ink'} x={x + COL.w / 2} y={6.6} fontSize={TYPE.small} textAnchor="middle">{f.lines[0]}</text>
            <text className={on ? 'utx-strong' : 'utx-ink'} x={x + COL.w / 2} y={10.1} fontSize={TYPE.small} textAnchor="middle">{f.lines[1]}</text>
            <rect className="utx-track" x={x + COL.w / 2 - 2.6} y={11.5} width={5.2} height={2.4} rx={1.2} />
            <circle className="utx-knob" cx={x + COL.w / 2 + (on ? 1.4 : -1.4)} cy={12.7} r={0.9} />
          </Button>
        )
      })}
      <text className="utx-muted" x={F.x} y={10.4} fontSize={TYPE.body}>tests</text>
      <text className="utx-muted" x={F.x} y={14.6} fontSize={TYPE.small}>after deposit 300</text>
      {TESTS.map((test, r) => {
        const on = tests.includes(test)
        const y = ROWY(r)
        const label = (
          <>
            {test.lines.map((line, k) => <text key={line} className={on ? 'utx-strong' : 'utx-ink'} x={F.x + 4.6} y={y - 0.6 - (test.lines.length - 1) * 1.8 + k * 3.6} fontSize={TYPE.small}>{line}</text>)}
            <text className="utx-muted" x={F.x + 4.6} y={y + 3 + (test.lines.length - 1) * 1.8} fontSize={TYPE.small}>{test.data} → {test.expected}</text>
          </>
        )
        return (
          <g key={test.id}>
            {r === 0
              ? <><rect className="utx-check is-on" x={F.x} y={y - 2.1} width={3} height={3} rx={0.7} /><path className="utx-tick" d={`M${F.x + 0.6} ${y - 0.5} l0.7 0.75 l1.1 -1.4`} />{label}</>
              : (
                    <Button live={faults} label={`${on ? 'Remove' : 'Add'} the test: withdraw ${test.name}`} pressed={on} onPress={() => toggleTest(test.id)} className="utx-test" x={F.x - 0.6} y={y - 5.8} w={26.6} h={11.6}>
                      <rect className={`utx-check${on ? ' is-on' : ''}`} x={F.x} y={y - 2.1} width={3} height={3} rx={0.7} />
                      {on && <path className="utx-tick" d={`M${F.x + 0.6} ${y - 0.5} l0.7 0.75 l1.1 -1.4`} />}
                      {label}
                    </Button>
                  )}
            {FAULTS.map((f, c) => {
              const x = COL.x + (c + 0.5) * COL.w
              const on = choice.faults.includes(f.id) && tests.includes(test)
              const result = on ? runTest(test, f.id) : undefined
              return <g key={f.id} className="utx-cell" data-cell={`${test.id}/${f.id}`} data-verdict={result ? (result.pass ? 'pass' : 'fail') : undefined}>{result ? <Mark x={x} y={y - 0.4} pass={result.pass} /> : <circle className="utx-empty" cx={x} cy={y - 0.4} r={0.5} />}</g>
            })}
          </g>
        )
      })}
      <line className="utx-rule" x1={F.x} x2={F.x + F.w} y1={verdictY - 4.6} y2={verdictY - 4.6} />
      <text className="utx-ink" x={F.x} y={verdictY} fontSize={TYPE.body}>verdict</text>
      {FAULTS.map((f, c) => {
        const x = COL.x + (c + 0.5) * COL.w
        const on = choice.faults.includes(f.id)
        const hit = found.includes(f)
        const word = <text className={!on ? 'utx-muted' : hit ? 'utx-strong' : 'utx-missed'} data-fault={f.id} x={x} y={verdictY} fontSize={TYPE.small} textAnchor="middle">{!on ? '\u2013' : hit ? 'found' : 'missed'}</text>
        return on
          ? <Button key={f.id} live={faults} label={`Show the copy with the fault ${f.name}: ${hit ? 'found' : 'missed'}`} pressed={active === f.id} onPress={() => save({ ...choice, active: f.id })} className="utx-show" x={x - COL.w / 2 + 0.5} y={verdictY - 3.4} w={COL.w - 1} h={4.8}>{word}</Button>
          : <g key={f.id}>{word}</g>
      })}
      <text className="utx-strong utx-num" x={F.x} y={66} fontSize={TYPE.lead}>{injected.length ? `${found.length} of ${injected.length} found` : 'no fault injected'}</text>
      {active && (() => {
        const worst = tests.map(test => ({ test, result: runTest(test, active) }))
        const failing = worst.find(x => !x.result.pass) ?? worst[0]!
        return <text className="utx-muted" x={F.x} y={71} fontSize={TYPE.small}>{failing.test.name}: {failing.result.got}{failing.result.pass ? ', as expected' : `, expected ${failing.test.expected}`}</text>
      })()}
      {(
        <Button live={faults} label="Reset: one fault, adds instead of subtracts, and the original test" onPress={() => save(START)} disabled={!dirty} className="utx-reset" x={F.x + F.w - 15} y={61.4} w={15} h={6.4}>
          <text className="utx-ink" x={F.x + F.w - 7.5} y={mid(64.6, TYPE.small)} fontSize={TYPE.small} textAnchor="middle">Reset</text>
        </Button>
      )}
    </g>
  )

  const status = faults ? `${found.length} of ${injected.length} injected faults found, ${tests.length} tests` : ''
  const svg = (
    <svg className="utx-svg" viewBox="0 0 160 76">
      <g className="utx-left">
        <rect className="utx-classblock" x={1.4} y={CODE.top - 4.4} rx={1.6} style={{ width: faults ? 77.4 : 94, height: classHeight }} />
        {lines}
        {testBlock}
        <g className="utx-late" data-on={faults || undefined}><text className="utx-copy" data-on={active ? true : undefined} x={CODE.x} y={57.4} fontSize={TYPE.body}>{active ? `shown: ${FAULTS.find(f => f.id === active)!.name}` : ''}</text></g>
        <g className="utx-illustration" data-on={faults || undefined}>
          <line x1={9.6} x2={9.6} y1={CODE.top + 4 * step - 2.6} y2={CODE.top + 6 * step + 0.8} />
          <text className="utx-muted" x={13} y={CODE.top + 7 * step} fontSize={TYPE.small}>body: an illustration</text>
        </g>
        <g className="utx-baseline" data-on={faults || undefined}><text className="utx-muted" x={CODE.x} y={64.4} fontSize={TYPE.body}>without a fault:</text><text className="utx-ink" x={CODE.x + 23} y={64.4} fontSize={TYPE.body}>{baseline} of {tests.length} {tests.length === 1 ? 'test passes' : 'tests pass'}</text></g>
      </g>
      <g className="utx-cards" data-on={!faults || undefined}>{cards.map(c => <Card key={c.title} {...c} />)}</g>
      {run}
      {matrix}
    </svg>
  )
  return (
    <div className={reading ? 'utx utx--document' : 'utx'} data-phase={phase} data-play={animate ?? undefined}>
      {reading && <div className="utx-tabs" role="group" aria-label="Steps of the figure" onKeyDown={(event) => { if (KEYS.includes(event.key)) event.stopPropagation() }}>{PHASES.map((p, i) => <button key={p} type="button" aria-pressed={p === phase} onClick={() => setTab(p)}>{`${i + 1}. ${TABS[p]}`}</button>)}</div>}
      <div className="utx-scroll"><div className="utx-stage">{svg}</div></div>
      <p className="utx-sr" aria-live="polite">{status}</p>
    </div>
  )
}
