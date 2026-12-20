import { useLayoutEffect, useRef, useState } from 'react'
import type { FigureParameters } from '@lincyaw/kernel'
import { FigureSvg } from '@lincyaw/viewer/figure'
import { PmCard, PmIcon, PmSearchList, PmTabs, PmTabPanel } from '../components.tsx'
import type { FigureMessages } from './figure-messages.ts'
import { shapeIcons } from './figure-objects.ts'
import type { FigureSelection } from './figure-objects.ts'
import type { FigureSession } from './figure-session.ts'

type Props = {
  session: FigureSession, figure: FigureParameters, selection?: FigureSelection, t: FigureMessages
  connecting: boolean, locked: boolean, popover: boolean, chooseStep(index: number): void, select(next: FigureSelection): void
}

export function FigureNavigation({ session, figure, selection, t, connecting, locked, popover, chooseStep, select }: Props) {
  const [tab, setTab] = useState('steps')
  const [candidate, setCandidate] = useState<string>()
  const current = useRef<HTMLButtonElement>(null)
  const { nodes, edges } = figure
  const label = (id: string) => nodes[id]!.label || t.shapes[nodes[id]!.type]
  const value = selection ? selection.kind + ':' + selection.id : ''
  const pick = (key: string) => select({ kind: key.startsWith('edge:') ? 'edge' : 'node', id: key.slice(key.indexOf(':') + 1) })
  // Browsing with the arrow keys must not create a connection or dismiss the popover.
  const confirm = connecting || popover
  useLayoutEffect(() => setCandidate(undefined), [value, tab, connecting, session.current.id])
  useLayoutEffect(() => {
    if (tab === 'steps') current.current?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [session.current.id, tab])
  return <PmTabs variant="dock" label={t.navigation} value={tab} onValueChange={setTab} tabs={[
    { value: 'steps', label: t.steps, icon: 'steps' }, { value: 'objects', label: t.objects, icon: 'shapes' },
  ]}>
    <PmTabPanel value="steps">
      <div className="pmw-figure__steps">
        {session.pictures.map((picture, index) => {
          const selected = picture === session.current
          const title = t.step(picture.index + 1, picture.title)
          return <div className="pmw-figure__step" data-current={selected || undefined} key={picture.id}>
            <PmCard variant="interactive" className="pm-ui-card--media">
              <div aria-hidden="true"><FigureSvg figure={selected ? figure : picture.figure} /></div>
              <button className="pm-ui-card__cover" type="button" aria-current={selected ? 'step' : undefined}
                ref={selected ? current : undefined} aria-label={title} title={title} data-figure-step={picture.id} disabled={locked} onClick={() => chooseStep(index)}>
                <span className="pmw-figure__step-caption">
                  <span className="pmw-figure__truncate">{title}</span>
                  {selected && <PmIcon name="check" />}
                </span>
              </button>
            </PmCard>
          </div>
        })}
      </div>
    </PmTabPanel>
    <PmTabPanel value="objects">
      <PmSearchList label={t.object} searchLabel={t.search} resultsLabel={t.count} emptyLabel={t.noMatch} loadingLabel={t.loading}
        value={confirm ? candidate ?? value : value} disabled={locked}
        items={[
          ...Object.entries(nodes).map(([id, node]) => ({ value: 'node:' + id, label: label(id), icon: shapeIcons[node.type], keywords: [t.shapes[node.type]] })),
          ...Object.entries(edges).map(([id, edge]) => ({ value: 'edge:' + id, label: t.connection(label(edge.from), label(edge.to)), icon: 'connector' as const, disabled: connecting })),
        ]}
        onValueChange={confirm ? setCandidate : pick} onActivate={pick} />
    </PmTabPanel>
  </PmTabs>
}
