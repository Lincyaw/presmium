import { accent, at, box, circle, gold, ink, mid, move, muted, path, scene, show, swap, tint, txt } from './paper.ts'
import { attempts, signal, trainingStep } from './data/evaluation.json'

// The paper's signal comparison rescores exactly the same CodeLift rollouts.
const rules = ['Binary', 'Balanced scores', 'With snapshots']
const stops = ['binary', 'balance', 'slice', 'cost']
const advance = 'var(--balance) + var(--slice) + var(--cost)'

function rollouts() {
  const patches = Array.from({length: attempts}, (_,i) => at(5 + 38*i, 3,
    path('M0 0H16L25 9V34H0ZM16 0V9H25', muted, 2.3)
    + path('M6 16H19M6 23H14', accent, 2.6))).join('')
  return patches + mid(151, 73, attempts + ' attempts per issue', 22, ink, 670)
    + txt(358, 26, 'We rescore the same attempts for each issue.', 24, ink, 680)
    + txt(358, 63, 'A group has a signal if any attempt earns nonzero credit.', 22, muted)
}

// A new row starts at its previous rule's endpoint, retaining that reference as it grows.
function comparison() {
  const x = 222, width = 508
  const labels = txt(0, 121, 'Credit rule', 20, muted, 600)
    + mid(x + width/2, 121, 'Groups with a signal', 20, muted, 600)
    + mid(x, 121, '0%', 20, muted) + mid(x + width, 121, '100%', 20, muted)
    + show('var(--balance)', txt(995,121,'Gain in points',20,muted,600,'end'))
  const bars = signal.map((percent, i) => {
    const progress = 'var(--' + stops[i] + ')'
    const color = [muted, gold, accent][i]!
    const previous = signal[i-1] ?? 0
    const length = width * previous / 100 + 'px + ' + width * (percent-previous) / 100 + 'px * ' + progress
    const delta = i ? txt(990,9,'+' + (percent-previous).toFixed(2),25,color,710,'end') : ''
    const track = box(x,-10,width,20,tint,5)
      + `<rect x="${x}" y="-10" height="20" rx="5" fill="${color}" style="width:calc(${length})"/>`
    const label = txt(0,9,rules[i]!,24,ink,640)
      + txt(859,9,percent.toFixed(2)+'%',26,color,740,'end') + delta
    return move('0px', (219 + i*62)+'px - 31px * (var(--balance) + var(--slice))',
      show(progress,track + label))
  }).join('')
  return labels + bars
}

function cost() {
  const {sandboxes, snapshots, seconds} = trainingStep
  const part = snapshots / seconds, share = (100 * part).toFixed(2) + '%'
  const width = 445, edge = width * (1 - part)
  const scale = box(0,352,width,16,tint,4)
    + box(edge,352,width*part,16,accent,0)
    + path(`M${edge} 349V330H480`,accent,2.5) + circle(edge,349,4)
  return scale + txt(0,398,seconds.toLocaleString('en-US')+' s per step',21,muted)
    + txt(507,338,'Snapshot tests took '+snapshots.toFixed(2)+' s ('+share+').',24,accent,710)
    + txt(507,380,sandboxes+' attempts ran in '+sandboxes+' parallel sandboxes.',21,ink)
}

export default scene(stops, () => {
  const readings = [
    'If all eight attempts fail, binary rewards give them identical credit.',
    'Balancing can distinguish partial repairs even when every attempt fails.',
    'Snapshots mostly change which actions get credit within a group.',
  ]
  return rollouts() + comparison() + swap(500,366,advance,readings.map(s => mid(0,0,s,23,ink,620)))
    + show('var(--cost)',cost())
})
