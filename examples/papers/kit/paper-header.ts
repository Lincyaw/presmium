import { escape } from './frame.ts'

export interface PaperHeading {
  title: string
  intro: string
  align: 'left' | 'center' | 'split'
}

// Keep a fixed venue position across the cover and all three title layouts.
// The venue owns its grid column. The second line can use the full width.
export const PAPER_HEADER_CSS = `
  .paper-header {
    position:absolute; inset:4.4cqh 5.55cqw auto;
    display:grid; grid-template-columns:1fr auto; column-gap:2cqw;
    align-items:center;
  }
  .paper-header__venue {
    grid-column:-2; grid-row:1; justify-self:end; align-self:start;
    font:720 1.82cqw/4cqw var(--pm-font-site);
    color:var(--c-accent); white-space:nowrap; letter-spacing:.015em;
  }
  .paper-header strong {
    grid-column:1; grid-row:1; font:780 3.8cqw/1.06 var(--pm-font-site);
    letter-spacing:-.032em; text-wrap:balance;
  }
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
  return (heading?: PaperHeading) => {
    if (!heading) return `<header class="paper-header">${label}</header>`
    return `<header class="paper-header paper-header--${heading.align}">
      <strong>${escape(heading.title)}</strong>
      <span class="paper-header__intro">${escape(heading.intro)}</span>
      ${label}
    </header>`
  }
}
