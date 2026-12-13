import { useEffect, useState } from 'react'
import { PmBadge, PmButton, PmDialog, PmEmpty, PmIcon, PmInput, PmMenu, PmSegmented } from '@lincyaw/workbench/components'
import type { User } from './api.ts'
import { request } from './api.ts'
import { ErrorNotice, ResourceState, SectionHeading } from './components.tsx'
import { useMutation, useResource } from './hooks.ts'
import { format, type Messages } from './messages.ts'

type Role = 'reader' | 'editor'
type Member = { id: string, name?: string, email: string, role: Role, pending: boolean }
export type Space = { id: string, name: string, owner: string, role: Role, pending: boolean }
type Props = { t: Messages, user: User }
const roles = (t: Messages) => (['reader','editor'] as const).map(value => ({ value, label: t[value] }))
const title = (t: Messages, name: string) => format(t.workspaceName, { name })

export function Members({ user, t }: Props) {
  const list = useResource<{ members: Member[] }>('/api/members', 15000)
  const mutation = useMutation()
  const [dialog, setDialog] = useState<Member | 'invite'>()
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<Role>('reader')
  const close = () => { setDialog(undefined); mutation.clear() }
  const update = (path: string, body?: object) => void mutation.run(async () => {
    await request(path, body ? { method: 'POST', body } : { method: 'DELETE' })
    list.refresh()
    close()
  })
  return <>
    <SectionHeading title={t.members} description={title(t, user.name ?? user.email ?? t.owner)}>
      <PmButton variant="primary" icon="plus" onClick={() => { mutation.clear(); setEmail(''); setRole('reader'); setDialog('invite') }}>{t.invite}</PmButton>
    </SectionHeading>
    <div className="pm-ui-account-row"><span className="pm-ui-card__icon"><PmIcon name="account" /></span>
      <span><strong>{user.name}</strong><span className="pm-ui-card__hint">{user.email}</span></span><PmBadge>{t.owner}</PmBadge>
    </div>
    <ResourceState resource={list} t={t}>
      {list.data?.members.map(person => <div key={person.id} className="pm-ui-account-row">
        <span className="pm-ui-card__icon"><PmIcon name={person.role === 'editor' ? 'edit' : 'document'} /></span>
        <span><strong>{person.name || person.email}</strong><span className="pm-ui-card__hint">{person.pending ? t.invitePending : person.email}</span></span>
        <div className="pmc-actions">{t[person.role]}
          <PmMenu label={t.role + ' · ' + person.email} items={[...roles(t).map(item => ({ id: item.value, label: item.label, checked: item.value === person.role })), { id: 'remove', label: t.remove }]}
            onSelect={id => { if (id === 'remove') { mutation.clear(); setDialog(person) } else update('/api/members/' + person.id + '/role', { role: id }) }} />
        </div>
      </div>)}
    </ResourceState>
    {!dialog && <ErrorNotice error={mutation.error} t={t} />}
    {dialog && <PmDialog open name={dialog === 'invite' ? 'pm-ui-account' : 'pm-ui-confirm'} label={dialog === 'invite' ? t.invite : t.removeMember}
      busy={mutation.pending} closeLabel={t.close} onClose={close} footer={<>
        <PmButton disabled={mutation.pending} onClick={close}>{t.cancel}</PmButton>
        {dialog === 'invite' ? <PmButton variant="primary" type="submit" form="pmc-invite" loading={mutation.pending} disabled={!email.trim()}>{t.inviteAction}</PmButton>
          : <PmButton variant="danger" loading={mutation.pending} onClick={() => update('/api/members/' + dialog.id)}>{t.remove}</PmButton>}
      </>}>
      {dialog === 'invite' ? <form id="pmc-invite" className="pmc-form" onSubmit={event => { event.preventDefault(); update('/api/members', { email: email.trim(), role }) }}>
        <strong>{title(t, user.name ?? user.email ?? t.owner)}</strong>
        <PmInput type="email" prefixIcon="account" label={t.emailAddress} value={email} required maxLength={254} onChange={event => setEmail(event.target.value)} />
        <span className="pm-ui-card__hint">{t.invitationHint}</span>
        <PmSegmented equal label={t.role} value={role} options={roles(t)} onChange={value => setRole(value as Role)} />
        <span className="pm-ui-card__hint">{role === 'reader' ? t.readerHint : t.editorHint}</span>
      </form> : <div className="pmc-stack"><strong>{dialog.email}</strong>{t.removeHint}</div>}
      <ErrorNotice error={mutation.error} t={t} />
    </PmDialog>}
  </>
}

export function SpacePicker({ user, t, selected, onSelect }: Props & { selected?: Space, onSelect(space?: Space): void }) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const spaces = useResource<{ spaces: Space[] }>('/api/spaces', 15000)
  const mutation = useMutation()
  useEffect(() => {
    if (!selected || !spaces.data || spaces.loading || spaces.error) return
    const active = spaces.data.spaces.find(item => item.id === selected.id)
    if (active?.pending) return
    if (!active || active.role !== selected.role || active.name !== selected.name) onSelect(active)
  }, [selected, spaces.data, spaces.loading, spaces.error, onSelect])
  const label = (space?: Space) => title(t, space?.name ?? user.name ?? user.email ?? t.owner)
  const choose = (space?: Space) => { onSelect(space); setOpen(false) }
  const matches = [undefined, ...spaces.data?.spaces ?? []].filter(space => label(space).toLowerCase().includes(query.trim().toLowerCase()))
  return <>
    <button type="button" className="pm-ui-account-row" aria-label={t.spaces} onClick={() => { setQuery(''); mutation.clear(); spaces.refresh(); setOpen(true) }}>
      <span className="pm-ui-card__icon"><PmIcon name="folder" /></span>
      <span><strong>{label(selected)}</strong><span className="pm-ui-card__hint">{t[selected?.role ?? 'owner']}</span></span>
      {spaces.data?.spaces.some(item => item.pending) ? <PmBadge tone="warn">{spaces.data.spaces.filter(item => item.pending).length}</PmBadge> : <PmIcon name="chevron-down" />}
    </button>
    {open && <PmDialog open name="pm-ui-account" label={t.spaces} closeLabel={t.close} onClose={() => setOpen(false)} busy={mutation.pending}>
      <div className="pmc-form">
        <PmInput prefixIcon="search" label={t.searchSpaces} value={query} onChange={event => setQuery(event.target.value)} />
        <ResourceState t={t} resource={spaces}>
          {!matches.length && <PmEmpty icon="folder">{t.noMatches}</PmEmpty>}
          {matches.map(space => space?.pending ? <div key={space.id} className="pmc-row">
            <strong>{label(space)} · {t[space.role]}</strong>
            <div className="pmc-actions"><PmButton disabled={mutation.pending} onClick={() => void mutation.run(async () => {
              await request('/api/members/' + space.id, { method: 'DELETE' })
              spaces.refresh()
            })}>{t.decline}</PmButton>
            <PmButton variant="primary" loading={mutation.pending} onClick={() => void mutation.run(async () => {
              await request('/api/spaces/' + space.id + '/accept', { method: 'POST' })
              spaces.refresh()
              setOpen(false)
              onSelect({ ...space, pending: false })
            })}>{t.join}</PmButton></div>
          </div> : <button type="button" key={space?.id ?? user.id} className="pm-ui-account-row" disabled={mutation.pending}
            data-current={space?.id === selected?.id || undefined} aria-current={space?.id === selected?.id || undefined} onClick={() => choose(space)}>
            <PmIcon name="folder" /><span>{label(space)}<span className="pm-ui-card__hint">{t[space?.role ?? 'owner']}</span></span>
            {space?.id === selected?.id ? <PmBadge tone="accent">{t.selectedSpace}</PmBadge> : <PmIcon name="chevron-right" />}
          </button>)}
        </ResourceState>
        <ErrorNotice error={mutation.error} t={t} />
      </div>
    </PmDialog>}
  </>
}

export function TeamDocuments({ space, t }: { space: Space, t: Messages }) {
  const files = useResource<{ documents: { title: string, slug: string }[] }>('/api/spaces/' + space.owner + '/documents', 10000)
  return <>
    <SectionHeading title={t.documents} description={title(t, space.name)} />
    <ResourceState resource={files} t={t}>
      {files.data?.documents.length === 0 && <PmEmpty icon="document">{t.noShares}</PmEmpty>}
      {files.data?.documents.map(file => <a key={file.slug} className="pm-ui-account-row" href={'/s/' + file.slug}><PmIcon name="document" /><strong>{file.title}</strong><PmIcon name="chevron-right" /></a>)}
    </ResourceState>
  </>
}
