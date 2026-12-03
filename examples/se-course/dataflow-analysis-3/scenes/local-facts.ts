import { gsapScene } from '@lincyaw/addon-motion/scene'
import { chip, frame, group, rect, ROLE, text, tools, TYPE } from './kit.ts'
import { BLOCKS, setLabel } from './data.ts'

const B2 = BLOCKS.find(b => b.id === 'B2')!
const B3 = BLOCKS.find(b => b.id === 'B3')!
const WORDS = {
 block: B2.id, code: B2.code, use: 'use_B', def: 'def_B', read: 'Read before a definition', assigned: 'Assigned in this block',
 empty: '∅', first: 'Read k; define m', second: 'm is already defined', done: `use_B = ${setLabel(B2.use)}`, defs: `def_B = ${setLabel(B2.def)}`,
 compare: `${B3.id}: ${B3.code[0]}`, both: `use = ${setLabel(B3.use)}    def = ${setLabel(B3.def)}`,
}
export default gsapScene(ctx => {
 const { root, gsap, color } = ctx
 frame(root,
  text(9, 9, WORDS.block, 'df-muted', TYPE.body) + rect(7, 15, 72, 32) +
  `<rect class="lf-scan lf-scan-first" x="10" y="20" width="65" height="9" rx="1" fill="${ROLE.sunk}" stroke="${ROLE.accent}" stroke-width=".5"/><rect class="lf-scan lf-scan-second" x="10" y="33" width="65" height="9" rx="1" fill="${ROLE.sunk}" stroke="${ROLE.accent}" stroke-width=".5"/>` +
  WORDS.code.map((s,i) => text(14, 27+i*13, s, 'df-mono', TYPE.lead)).join('') +
  text(100, 10, WORDS.use, 'df-heavy', TYPE.lead) + text(100, 17, WORDS.read, 'df-muted', TYPE.small) + rect(97, 21, 56, 14) +
  text(100, 45, WORDS.def, 'df-heavy', TYPE.lead) + text(100, 52, WORDS.assigned, 'df-muted', TYPE.small) + rect(97, 56, 56, 14) +
  group('lf-empty-use', text(125, 30, WORDS.empty, 'df-muted', TYPE.lead, 'middle')) +
  group('lf-empty-def', text(125, 65, WORDS.empty, 'df-muted', TYPE.lead, 'middle')) +
  chip(83, 19, 'k', 'lf-k', ROLE.abstract, 10) + chip(83, 19, 'm', 'lf-m', ROLE.abstract, 10) +
  chip(83, 32, 'y', 'lf-y', ROLE.abstract, 10) +
  group('lf-note-first', text(9, 56, WORDS.first, 'df-accent', TYPE.body)) +
  group('lf-note-second', text(9, 56, WORDS.second, 'df-accent', TYPE.body)) +
  group('lf-read-link', `<path d="M46 38C76 43 80 60 100 62" fill="none" stroke="${ROLE.accent}" stroke-width=".5"/>`) +
  group('lf-final', text(9, 56, WORDS.compare, 'df-mono', TYPE.body) + text(9, 65, WORDS.both, 'df-mono', TYPE.body)),
 )
 const { tl, q, T, D, hideAtStart, hide, show } = tools(ctx)
 hideAtStart('.lf-scan-second,.lf-k,.lf-m,.lf-y,.lf-note-first,.lf-note-second,.lf-read-link,.lf-final')
 show('.lf-k',1,.04)
 hide('.lf-empty-use,.lf-empty-def',1,.14)
 tl.to(q('.lf-k'),{x:18,y:4,duration:D(1,.23),ease:'power2.inOut'},T(1,.14))
 // Extract after the preceding token has left the corridor. Enter the tray
 // below its caption; the later y token stops left of m, so their paths do not cross.
 show('.lf-m',1,.38)
 tl.to(q('.lf-m'),{y:39,duration:D(1,.13),ease:'power2.inOut'},T(1,.4))
 tl.to(q('.lf-m'),{x:39,duration:D(1,.18),ease:'power2.inOut'},T(1,.55))
 show('.lf-note-first',1,.76)
 hide('.lf-note-first',2,.01)
 // Each statement has a fixed highlight. Fade the old frame out before
 // the new one enters, so no edge travels across a line of code.
 hide('.lf-scan-first',2,.04)
 show('.lf-scan-second',2,.18)
 show('.lf-y',2,.27)
 tl.to(q('.lf-y'),{y:26,duration:D(2,.13),ease:'power2.inOut'},T(2,.31))
 tl.to(q('.lf-y'),{x:18,duration:D(2,.18),ease:'power2.inOut'},T(2,.45))
 show('.lf-read-link',2,.68);show('.lf-note-second',2,.78)
 hide('.lf-note-second,.lf-read-link',3,.01)
 tl.to(q('.lf-scan'),{opacity:0,duration:D(3,.1)},T(3,.05))
 show('.lf-final',3,.19)
 tl.to(q('.lf-k rect,.lf-m rect,.lf-y rect'),{stroke:color('category-2'),duration:D(3,.18)},T(3,.4))
 return tl
})
