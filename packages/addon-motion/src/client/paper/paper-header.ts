import { escape } from './frame.ts'

export interface PaperHeading {
  title: string
  /** A short inline cue at a change of topic, supplied without punctuation. */
  sectionCue?: string
  intro?: string
  observation?: { title: string, until: string }
  align?: 'left' | 'center' | 'split'
}

// Keep a fixed venue position across the cover and all three title layouts.
// The venue owns its grid column. The second line can use the full width.
export const PAPER_HEADER_CSS = `
  .paper-header {
    position:absolute; inset:4.4cqh 5.55cqw auto;
    display:grid; grid-template-columns:1fr auto; column-gap:2cqw;
    align-items:center; text-align:left;
  }
  .paper-header__venue {
    grid-column:-2; grid-row:1; justify-self:end; align-self:start;
    font:720 1.82cqw/4cqw var(--pm-font-site);
    color:var(--c-accent); white-space:nowrap; letter-spacing:.015em;
  }
  .paper-header strong {
    grid-column:1; grid-row:1; display:grid; font:780 3.8cqw/1.06 var(--pm-font-site);
    letter-spacing:-.032em; text-wrap:balance;
  }
  .paper-header strong span { grid-area:1 / 1; }
  .paper-header strong:has(.paper-header__cue) {
    grid-template-columns:auto 1fr; column-gap:.22em; font-size:3.24cqw;
  }
  .paper-header__cue { grid-area:1 / 1; color:var(--c-accent); font-weight:inherit; }
  .paper-header strong .paper-header__cue ~ span { grid-column:2; }
  .paper-header__observation { opacity:max(0, 1 - 2 * var(--reveal)); }
  .paper-header__claim { opacity:max(0, 2 * var(--reveal) - 1); }
  .paper-header__intro {
    grid-column:1 / -1; margin-top:1.45cqh; font:475 1.94cqw/1.2 var(--pm-font-sans);
    color:var(--c-muted); text-wrap:pretty;
  }
  .paper-header--center { grid-template-columns:1fr auto 1fr; text-align:center; }
  .paper-header--center strong { grid-column:2; }
  .paper-header--split { grid-template-columns:1fr 1.04fr auto; top:3cqh; height:15cqh; }
  .paper-header--split strong { font-size:3.08cqw; }
  .paper-header--split .paper-header__intro { grid-column:2; grid-row:1; font-size:1.78cqw; margin:0; }
  .paper-header--split .paper-header__venue { margin-top:1.4cqh; }
`

/** Configure once per paper. Omit the heading on a dedicated title slide. */
export function paperHeader(venue: string) {
  const label = `<span class="paper-header__venue">${escape(venue)}</span>`
  return (heading?: PaperHeading, stops: readonly string[] = []) => {
    if (!heading) return `<header class="paper-header">${label}</header>`
    const { title, observation, align = 'left' } = heading
    const intro = heading.intro?.trim()
    const layout = align === 'split' && !intro ? 'left' : align
    const cue = heading.sectionCue?.trim()
    const prefix = cue ? `<b class="paper-header__cue">${escape(cue)}:</b> ` : ''
    let headline = cue
      ? `<strong>${prefix}<span>${escape(title)}</span></strong>`
      : `<strong>${escape(title)}</strong>`
    if (observation) {
      // Reuse the evidence step's scalar, including when seeking backwards.
      if (!/^[a-zA-Z0-9_-]+$/.test(observation.until) || !stops.includes(observation.until)) throw new Error(`Unknown evidence step for ${title}`)
      headline = `<strong style="--reveal:var(--${observation.until})">${prefix}
        <span class="paper-header__observation" aria-hidden="true">${escape(observation.title)}</span>
        <span class="paper-header__claim">${escape(title)}</span>
      </strong>`
    }
    const context = intro ? `<span class="paper-header__intro">${escape(intro)}</span>` : ''
    return `<header class="paper-header paper-header--${escape(layout)}">${headline}${context}${label}</header>`
  }
}
