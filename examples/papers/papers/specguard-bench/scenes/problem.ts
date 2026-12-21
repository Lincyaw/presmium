import { accent, at, bad, bg, good, icon, ink, muted, path, scene, show, txt } from './paper.ts'

interface Problem {
  rule: string
  authority: string
  repository: string
  reference: string
  agent: string
  output: string
  versions: string
  verdict: string
  accept: string
  reject: string
  criterion: string
}

// The two upper routes reach the same endpoint by different means.
// The lower route leaves it open. The reference could follow any route.
const routes = [
  'M0 0H213',
  'M0 0H43L67 -23H129L153 0H213',
  'M0 0H85L114 27H213',
]

export default scene(['brief', 'valid', 'violation'], parameters => {
  const p = parameters as typeof parameters & Problem
  const role = (y:number, symbol:'rule'|'repo'|'agent', title:string, detail:string) =>
    icon(symbol,31,y,55,symbol==='repo'?muted:accent)
    + txt(80,y-5,title,26,ink,710) + txt(80,y+30,detail,22,muted,530)
  const target = (x:number,y:number) =>
    `<circle cx="${x}" cy="${y}" r="9" stroke="${accent}" stroke-width="3" fill="${bg}"/>`
  const brief = icon('rule',31,42,55) + txt(80,37,p.rule,26,ink,710)
    + target(90,65) + txt(112,72,p.authority,22,accent,590)
    + role(151,'repo',p.repository,p.reference)
    + role(260,'agent',p.agent,p.output)
  const paths = routes.map((route,i) => {
    const valid = i < 2
    const progress = valid ? 'var(--valid)' : 'var(--violation)'
    const color = valid ? good : bad
    return at(561,92+i*88,
      icon('code',-37,0,39,ink) + path(route,'var(--c-line-strong)',4)
      + `<path d="${route}" fill="none" stroke="${color}" stroke-width="4.5" stroke-linecap="round"
          pathLength="1" stroke-dasharray="1 1" style="stroke-dashoffset:calc(1 - ${progress})"/>`
      + target(213,0)
      + `<circle r="6" fill="${color}" style="opacity:${progress};offset-path:path('${route}');offset-distance:calc(100% * ${progress})"/>`
      + show(progress,
        icon(valid?'pass':'fail',286,0,37,color)
        + txt(316,8,valid?p.accept:p.reject,24,color,680)))
  }).join('')
  return brief + show('var(--brief)',txt(500,29,p.versions,23,ink,680)
    + txt(829,29,p.verdict,23,ink,680) + paths)
    + show('var(--violation)',txt(0,382,p.criterion,25,accent,690))
})
