import { useState } from 'react'
import { PmButton, PmDialog, PmIcon, PmInput, PmNotice, PmSegmented } from '@lincyaw/workbench/components'
import { dateLabel, request } from './api.ts'
import type { Locale, User } from './api.ts'
import { ErrorNotice, ResourceState } from './components.tsx'
import { useMutation, useResource } from './hooks.ts'
import { format, LANGUAGES, MESSAGES } from './messages.ts'

type Device = { id: string, kind: 'desktop' | 'mobile' | 'browser', current: boolean, lastActive: string }
type Page = 'account' | 'logout' | 'profile' | 'security' | 'changeEmail' | 'confirmDevices' | 'confirmDevice'

export function Account({ path, user, locale, onSaved, onClose, logout }: {
  path(action: 'switch' | 'verify-email' | 'change-email' | 'change-password'): string
  user: User, locale: Locale, onSaved(value: Locale): void, onClose(): void, logout(): Promise<void>
}) {
  const t = MESSAGES[locale]
  const [page, setPage] = useState<Page>('account')
  const [name, setName] = useState(user.name ?? '')
  const [language, setLanguage] = useState(locale)
  const [target, setTarget] = useState<Device | 'others'>()
  const [ended, setEnded] = useState<string>()
  const mutation = useMutation()
  const devices = useResource<{ devices: Device[] }>(page === 'security' ? '/api/devices' : undefined)
  const rows = devices.data?.devices ?? []
  const go = (next: Page) => { mutation.clear(); setPage(next) }
  const back = (next: Page) => <PmButton disabled={mutation.pending} onClick={() => go(next)}>{t.cancel}</PmButton>
  const confirming = page === 'confirmDevices' || page === 'confirmDevice'
  const save = () => void mutation.run(async () => {
    await request('/api/profile', { method: 'POST', body: { name: name.trim(), locale: language } })
    onSaved(language)
    go('account')
  })
  const deviceName = (device: Device) => device.kind === 'mobile' ? t.mobileBrowser : device.kind === 'desktop' ? t.desktopBrowser : t.browser
  const selected = target && target !== 'others' ? target : undefined
  const heading = page === 'account' ? t.myAccount : page === 'logout' ? t.logoutConfirm
    : page === 'confirmDevice' && selected ? format(t.confirmDevice, { device: deviceName(selected) }) : t[page]
  const end = () => void mutation.run(async () => {
    if (!target) return
    const result = await request<{ removed: number }>('/api/devices/' + (target === 'others' ? target : target.id), { method: 'DELETE' })
    setEnded(!result.removed ? t.alreadySignedOut : selected ? format(t.signedOutDevice, { device: deviceName(selected) }) : t.signedOutDevices)
    go('security')
  })
  const footer = page === 'profile' ? <>
    {back('account')}
    <PmButton variant="primary" loading={mutation.pending} disabled={!name.trim()} onClick={save}>{t.saveProfile}</PmButton>
  </> : page === 'changeEmail' ? <>
    {back('profile')}<a className="pm-ui-button pm-ui-button--primary" href={path('change-email')}>{t.changeEmail}</a>
  </> : page === 'security' ? <>
    <PmButton onClick={() => go('account')}>{t.backAccount}</PmButton>
    {rows.filter(device => !device.current).length > 1 && <PmButton variant="danger" onClick={() => { setTarget('others'); go('confirmDevices') }}>{t.otherDevices}</PmButton>}
  </> : confirming ? <>
    {back('security')}<PmButton variant="danger" loading={mutation.pending} onClick={end}>{t.logout}</PmButton>
  </> : page === 'logout' ? <>
    {back('account')}<PmButton variant="danger" loading={mutation.pending} onClick={() => void mutation.run(logout)}>{t.logout}</PmButton>
  </> : <>
    <a className="pm-ui-button" href={path('switch')}>{t.switchAccount}</a>
    <PmButton variant="danger" onClick={() => go('logout')}>{t.logout}</PmButton>
  </>
  return <PmDialog open label={heading} closeLabel={t.close}
    name={page === 'logout' || confirming ? 'pm-ui-confirm' : 'pm-ui-account'} onClose={onClose} busy={mutation.pending} footer={footer}>
    <div className="pmc-account">
      {page === 'account' && <>
        <span>{[user.name, user.email].filter(Boolean).join(' · ')}</span>
        {([['account', 'profile', t.profileHint], ['check', 'security', t.securityHint], ['document', 'settings', t.settingsHint]] as const).map(([icon, action, hint]) =>
          <button type="button" key={action} className="pm-ui-account-row" onClick={() => {
            if (action === 'settings') { if (location.pathname === '/settings') onClose(); else location.assign('/settings') }
            else { setName(user.name ?? ''); setLanguage(locale); setEnded(undefined); go(action) }
          }}>
            <span className="pm-ui-card__icon"><PmIcon name={icon} /></span>
            <span><strong>{t[action]}</strong><span className="pm-ui-card__hint">{hint}</span></span>
            <PmIcon name="chevron-right" />
          </button>)}
      </>}
      {page === 'profile' && <>
        <PmInput label={t.displayName} prefixIcon="edit" value={name} maxLength={80} onChange={event => setName(event.target.value)} />
        <div className="pmc-row"><div className="pmc-stack"><strong>{user.email}</strong>
          {user.emailVerified ? t.emailVerified : <a className="pm-ui-link" href={path('verify-email')}>{t.verifyEmail}</a>}
        </div><PmButton variant="text" onClick={() => go('changeEmail')}>{t.changeEmail}</PmButton></div>
        <strong>{t.language}</strong>
        <PmSegmented equal label={t.language} options={LANGUAGES.map(item => ({ value: item.id, label: item.label }))} value={language} onChange={value => setLanguage(value as Locale)} />
      </>}
      {page === 'changeEmail' && <><strong>{user.email}</strong><span>{t.emailHint}</span></>}
      {page === 'security' && <>
        <span>{user.email}</span>
        <a className="pm-ui-account-row" href={path('change-password')}><PmIcon name="edit" /><span>{t.password}<span className="pm-ui-card__hint">{t.passwordHint}</span></span>{t.change}</a>
        <strong>{t.devices}</strong>
        {ended && <PmNotice tone="ok">{ended}</PmNotice>}
        <ResourceState resource={devices} t={t}>{rows.map(device => <div key={device.id} className="pm-ui-account-row" data-current={device.current || undefined}>
          <PmIcon name={device.current ? 'check' : 'recent'} />
          <span>{deviceName(device)}
            <span className="pm-ui-card__hint">{dateLabel(device.lastActive, locale)}</span></span>
          {device.current ? t.currentDevice : <PmButton variant="text" onClick={() => { setTarget(device); go('confirmDevice') }}>{t.logout}</PmButton>}
        </div>)}</ResourceState>
        <a className="pm-ui-link" href="/api/auth/account?section=security">{t.goToAccount}</a>
      </>}
      {confirming && <>
        {selected && <span className="pm-ui-card__hint">{format(t.lastActive, { time: dateLabel(selected.lastActive, locale) })}</span>}
        <span>{t.devicesHint}</span>
      </>}
      {page === 'logout' && <span>{t.logoutHint}</span>}
      <ErrorNotice error={mutation.error} t={t} />
    </div>
  </PmDialog>
}
