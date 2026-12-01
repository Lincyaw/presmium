// Shared look of the sample pages. Owned by the coordinator. 1 unit of the layer is about 5.4 slide pixels.
// Type sizes in layer units: nothing a student must read is below `small` (14.5 px on a 980 px slide).
export const TYPE = { small: 2.7, body: 3.2, lead: 4.2, big: 7.5 }
/** One colour, one meaning. Always through design tokens. */
export const ROLE = {
  input: 'var(--pm-color-line-strong)', // an input not tried: hollow ring
  chosen: 'var(--pm-color-accent)',     // an input chosen as a test
  failure: 'var(--pm-color-danger)',    // an input on which the program fails
  pass: 'var(--pm-color-ok)',           // a chosen input that passes
  outline: 'var(--pm-color-ink)',       // a class or region boundary
  ink: 'var(--pm-color-ink)',
  muted: 'var(--pm-color-muted)',
  surface: 'var(--pm-color-surface)',
  sunk: 'var(--pm-color-sunk)',
}
