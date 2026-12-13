import { useState } from 'react'
import { PmButton, PmDialog, PmIcon, PmNotice } from '../components.tsx'
import { useMessages, useTreeMessages, useWorkbench, useWorkbenchState } from '../context.tsx'

export function UpgradeNotice({ disabled }: { disabled?: boolean }) {
  const workbench = useWorkbench()
  const migration = useWorkbenchState(state => state.documents?.migration)
  const t = useMessages()
  const tt = useTreeMessages()
  const [open, setOpen] = useState(false)
  const [working, setWorking] = useState(false)
  const [failed, setFailed] = useState(false)
  if (!migration || !workbench.client.migrateWorkspace || workbench.client.capabilities?.readOnly) return null
  const count = migration.documents.length
  const upgrade = async () => {
    setWorking(true)
    setFailed(false)
    try {
      const result = await workbench.migrateWorkspace()
      if (result.problems.length) setFailed(true)
      else {
        setOpen(false)
        workbench.tree.toast(tt.upgraded(result.documents.length))
      }
    } catch { setFailed(true) }
    finally { setWorking(false) }
  }
  return <>
    <PmNotice tone="warn" action={<PmButton small disabled={disabled} onClick={() => { setFailed(false); setOpen(true) }}>{tt.upgrade}</PmButton>}>
      {count ? tt.upgradePending(count) : t.formatUpgrade}
    </PmNotice>
    {open && <PmDialog open compact label={tt.upgradeTitle} closeLabel={t.close} name="pmw-operation" busy={working} onClose={() => setOpen(false)}>
      <div className="pmw-operation">
        <p>{count ? tt.upgradePending(count) : t.formatUpgrade}</p>
        {count > 0 && <ul className="pmw-materials__files">{migration.documents.map(dir => <li key={dir} className="pm-ui-account-row">
          <PmIcon name="document" /><span>{dir || t.documents}</span><span>{tt.waitingUpgrade}</span>
        </li>)}</ul>}
        <p className="pmw-muted">{tt.upgradeReview}</p>
        {failed && <PmNotice tone="danger">{tt.operationFailed(tt.failureGeneric)}</PmNotice>}
        <div className="pmw-operation__actions">
          <PmButton disabled={working} onClick={() => setOpen(false)}>{tt.upgradeLater}</PmButton>
          <PmButton variant="primary" loading={working} onClick={() => void upgrade()}>{count ? tt.upgradeCount(count) : tt.upgrade}</PmButton>
        </div>
      </div>
    </PmDialog>}
  </>
}
