// Atomic pieces shared by paper-promotion scenes: a chip, a definition chip and a stat readout, each an HTML builder
// with its CSS in ATOM_CSS, plus the GSAP atom moves (enter, exit, replace, emphasize, count, draw, reveal) that put
// them on a timeline. Every builder returns HTML to put inside frame(root, ATOM_CSS + css, html); sizes scale from
// --atom-size in cqw and colours are the tone roles of frame.ts. Icons come from ./icons.ts.

import type { gsap as Gsap } from 'gsap'
import { escape, TYPE } from './frame.ts'
import { ICON_CSS, icon } from './icons.ts'
import type { IconName } from './icons.ts'

/** Colour roles in frame.ts: the design system's status colours, the series' ours/held, and ink/muted. */
export type Tone = 'accent' | 'ink' | 'muted' | 'ok' | 'warn' | 'danger' | 'ours' | 'held'

interface CommonOptions {
  tone?: Tone
  /** Font size in cqw (the base the atom scales from); default per atom. */
  size?: number
  cls?: string
}

const toneClass = (tone: Tone = 'accent') => ` atom-tone-${escape(tone)}`
const classAttr = (base: string, tone: Tone | undefined, cls?: string) => `class="${base}${toneClass(tone)}${cls ? ` ${escape(cls)}` : ''}"`
const sizeAttr = (size?: number) => size === undefined ? '' : ` style="--atom-size:${Number(size)}cqw"`

export const ATOM_CSS = `${ICON_CSS}
  .atom-tone-accent { --atom-tone: var(--pm-color-accent); --atom-tone-soft: var(--pm-color-accent-soft); }
  .atom-tone-ink { --atom-tone: var(--pm-color-ink); --atom-tone-soft: var(--pm-color-sunk); }
  .atom-tone-muted { --atom-tone: var(--pm-color-muted); --atom-tone-soft: var(--pm-color-sunk); }
  .atom-tone-ok { --atom-tone: var(--pm-color-ok); --atom-tone-soft: var(--pm-color-ok-soft); }
  .atom-tone-warn { --atom-tone: var(--pm-color-warn); --atom-tone-soft: var(--pm-color-warn-soft); }
  .atom-tone-danger { --atom-tone: var(--pm-color-danger); --atom-tone-soft: var(--pm-color-danger-soft); }
  .atom-tone-ours { --atom-tone: var(--c-ours); --atom-tone-soft: var(--c-ours-soft); }
  .atom-tone-held { --atom-tone: var(--c-held); --atom-tone-soft: var(--c-held-soft); }

  .atom-chip { display: inline-flex; align-items: center; gap: 0.4em; padding: 0.28em 0.85em; border-radius: 99em;
    background: var(--atom-tone-soft, var(--pm-color-accent-soft)); color: var(--atom-tone, var(--pm-color-accent));
    font-size: var(--atom-size, ${TYPE.small}cqw); font-weight: 650; line-height: 1.25; white-space: nowrap; }
  .atom-chip .ic { font-size: 1.15em; }

  .atom-def { display: inline-flex; align-items: center; gap: 0.55em; padding: 0.3em 0.95em 0.3em 0.35em; border-radius: 0.75em;
    background: var(--pm-color-surface); border: 0.07em solid var(--pm-color-line-strong);
    box-shadow: 0 0.2em 0.7em color-mix(in srgb, var(--pm-color-ink) 12%, transparent);
    font-size: var(--atom-size, ${TYPE.small}cqw); line-height: 1.15; white-space: nowrap; }
  .atom-def__i { display: grid; place-items: center; width: 1.9em; height: 1.9em; border-radius: 0.45em;
    background: var(--atom-tone-soft, var(--pm-color-accent-soft)); color: var(--atom-tone, var(--pm-color-accent)); }
  .atom-def__i .ic { font-size: 1.05em; }
  .atom-def__t { display: flex; flex-direction: column; gap: 0.12em; }
  .atom-def__t b { font-weight: 750; color: var(--pm-color-ink); }
  .atom-def__t span { font-size: 0.72em; color: var(--pm-color-muted); }

  .atom-stat { display: inline-flex; flex-direction: column; gap: 0.12em; line-height: 1.05;
    font-size: var(--atom-size, ${TYPE.body}cqw); }
  .atom-stat__v { font-size: 2.6em; font-weight: 800; font-variant-numeric: tabular-nums; letter-spacing: -0.01em;
    color: var(--atom-tone, var(--pm-color-ink)); }
  .atom-stat__u { font-size: 0.45em; font-weight: 650; color: var(--pm-color-muted); margin-left: 0.15em; }
  .atom-stat__l { font-size: 0.75em; font-weight: 650; color: var(--pm-color-muted); }
`

/** A pill: an optional icon and one short label. */
export function chip(label: string, o: CommonOptions & { icon?: IconName } = {}): string {
  return `<span ${classAttr('atom-chip', o.tone, o.cls)}${sizeAttr(o.size)}>${o.icon ? icon(o.icon) : ''}<span>${escape(label)}</span></span>`
}

export interface DefinitionChipOptions extends CommonOptions {
  icon?: IconName
  term: string
  phrase?: string
}

/** A definition strip: an icon tile, a term and one short phrase (the definition bar of a paper film). */
export function definitionChip(o: DefinitionChipOptions): string {
  const tile = o.icon ? `<span class="atom-def__i">${icon(o.icon)}</span>` : ''
  const phrase = o.phrase ? `<span>${escape(o.phrase)}</span>` : ''
  return `<span ${classAttr('atom-def', o.tone, o.cls)}${sizeAttr(o.size)}>${tile}<span class="atom-def__t"><b>${escape(o.term)}</b>${phrase}</span></span>`
}

export interface StatOptions extends CommonOptions {
  value: string | number
  unit?: string
  label?: string
}

/** A readout: one large number (with an optional unit) and its label. The number sits in .atom-stat__n so count() can
 * animate it. */
export function stat(o: StatOptions): string {
  const unit = o.unit ? `<span class="atom-stat__u">${escape(o.unit)}</span>` : ''
  const label = o.label ? `<span class="atom-stat__l">${escape(o.label)}</span>` : ''
  return `<span ${classAttr('atom-stat', o.tone, o.cls)}${sizeAttr(o.size)}><span class="atom-stat__v"><span class="atom-stat__n">${escape(String(o.value))}</span>${unit}</span>${label}</span>`
}

type Timeline = ReturnType<typeof Gsap.timeline>
type Targets = Parameters<Timeline['to']>[0]

/** Seconds. Entering takes longer than leaving; a move between two places takes longest. */
export const DUR = { exit: 0.25, enter: 0.45, emphasis: 0.55, move: 0.6, draw: 0.6, stagger: 0.07 }

/** Things arrive decelerating, leave accelerating, and move between two places with both. */
export const EASE = {
  enter: 'expo.out', exit: 'power2.in', move: 'power3.inOut', pop: 'back.out(2.2)', draw: 'power2.inOut', count: 'power3.out',
}

export interface EnterOptions {
  from?: 'below' | 'above' | 'left' | 'scale' | 'fade'
  stagger?: number
  duration?: number
}

const START: Record<NonNullable<EnterOptions['from']>, Record<string, number>> = {
  below: { yPercent: 40 }, above: { yPercent: -40 }, left: { xPercent: -12 }, scale: { scale: 0.6 }, fade: {},
}

/** The resting value of each property an entrance starts away from, and only those: an element's other transforms stay. */
const rest = (start: Record<string, number>) => Object.fromEntries(Object.keys(start).map(key => [key, key === 'scale' ? 1 : 0]))

type CountOptions = { duration?: number, decimals?: number, prefix?: string, suffix?: string }

/**
 * GSAP atom moves for a scene timeline. Each takes the absolute time t in seconds (the value of clock's T(k, f)) and
 * sets its start state when the timeline is built, so seeking to any time shows the same picture.
 */
export function atoms(gsap: typeof Gsap, tl: Timeline) {
  /** Hidden until t, then rises (or scales) into place; a list arrives one by one. */
  function enter(targets: Targets, t: number, { from = 'below', stagger = DUR.stagger, duration = DUR.enter }: EnterOptions = {}) {
    gsap.set(targets, { autoAlpha: 0, ...START[from] })
    tl.to(targets, { autoAlpha: 1, ...rest(START[from]), duration, stagger, ease: from === 'scale' ? EASE.pop : EASE.enter }, t)
  }

  /** Leaves at t, faster than it came, slightly upwards. */
  function exit(targets: Targets, t: number, { duration = DUR.exit }: { duration?: number } = {}) {
    tl.to(targets, { autoAlpha: 0, yPercent: -20, duration, ease: EASE.exit }, t)
  }

  /** One thing gives way to the next in the same place: the exit and the entrance overlap by a third. */
  function replace(before: Targets, after: Targets, t: number) {
    exit(before, t)
    enter(after, t + DUR.exit * 0.66)
  }

  /** A punch on something already shown: it grows past its size and settles, taking the given colour. */
  function emphasize(target: Targets, t: number, { color, scale = 1.14 }: { color?: string, scale?: number } = {}) {
    tl.to(target, { keyframes: [{ scale, duration: 0.15, ease: 'power2.out' }, { scale: 1, duration: 0.4, ease: 'back.out(3)' }] }, t)
    if (color) tl.to(target, { color, duration: 0.2 }, t)
  }

  /** A number runs from its shown value to `to`, slowing down as it lands. */
  function count(target: HTMLElement, t: number, from: number, to: number, { duration = 0.8, decimals = 0, prefix = '', suffix = '' }: CountOptions = {}) {
    const text = (v: number) => `${prefix}${v.toFixed(decimals)}${suffix}`
    target.textContent = text(from)
    const value = { v: from }
    // Callbacks do not fire while a scene is sought; a modifier runs on every render, from the tween's progress.
    tl.to(value, { v: to, duration, ease: EASE.count, modifiers: { v: (v: number) => { target.textContent = text(+v); return v } } }, t)
  }

  /** An SVG line or outline draws from its start to its end. */
  function draw(path: Targets, t: number, { duration = DUR.draw, stagger = 0 } = {}) {
    gsap.set(path, { drawSVG: 0 })
    tl.to(path, { drawSVG: '100%', duration, stagger, ease: EASE.draw }, t)
  }

  /** A wipe uncovers the element from left to right (a clip, so a dashed stroke keeps its dash pattern). */
  function reveal(targets: Targets, t: number, { duration = 0.5 } = {}) {
    gsap.set(targets, { clipPath: 'inset(0% 100% 0% 0%)' })
    tl.to(targets, { clipPath: 'inset(0% 0% 0% 0%)', duration, ease: EASE.move }, t)
  }

  return { enter, exit, replace, emphasize, count, draw, reveal }
}
