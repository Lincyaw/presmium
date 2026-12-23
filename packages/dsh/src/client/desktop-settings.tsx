import { McpSettingsPanel, PmDialog, PmSelect, SpeechSettingsPanel, SPEECH_SETTINGS_MESSAGES, useTreeMessages, useWorkbench, useWorkbenchState } from '@lincyaw/workbench'
import { DESKTOP_MESSAGES } from './desktop-messages.ts'
import { writePreference } from './desktop-layout.ts'
import { useClientMessages } from './messages.ts'
import { workbenchKeys } from './workbench-keys.ts'

export default function DesktopSettings({ section, appearance, setAppearance, close }: {
  section: string, appearance: string, setAppearance(value: string): void, close(): void
}) {
  const workbench = useWorkbench()
  const locale = useWorkbenchState(state => state.locale)
  const t = useClientMessages(workbench), tt = useTreeMessages(), d = DESKTOP_MESSAGES[locale]
  const speech = section === 'presmium-speech', mcp = section === 'presmium-mcp'
  const mod = /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent) ? '⌘' : 'Ctrl+'
  const shortcuts = [
    { label: tt.search, keys: `${mod}K` },
    { label: d.sidebar, keys: `${mod}${mod === '⌘' ? '⌥' : 'Alt+'}B` },
    { label: t.preferences, keys: `${mod},` },
    ...workbenchKeys(t),
  ]
  return <PmDialog open label={speech ? SPEECH_SETTINGS_MESSAGES[locale].title : mcp ? t.mcp : t.preferences} closeLabel={t.close} onClose={close}>
    {speech ? <SpeechSettingsPanel /> : mcp ? <McpSettingsPanel /> : <div className="pmw-desktop-settings">
      <PmSelect label={d.language} value={locale} onChange={event => {
        const next = event.target.value === 'zh-CN' ? 'zh-CN' : 'en'
        writePreference('presmium.desktop.locale', next)
        document.documentElement.lang = next
        workbench.setLocale(next)
      }}>
        <option value="zh-CN">简体中文</option>
        <option value="en">English</option>
      </PmSelect>
      <PmSelect label={d.appearance} value={appearance} onChange={event => setAppearance(event.target.value)}>
        <option value="system">{d.system}</option>
        <option value="light">{d.light}</option>
        <option value="dark">{d.dark}</option>
      </PmSelect>
      <section>
        <strong>{d.shortcuts}</strong>
        <dl className="pmw-desktop-keys">{shortcuts.map(({ label, keys }) => <div key={label}><dt>{label}</dt><dd><kbd>{keys}</kbd></dd></div>)}</dl>
      </section>
    </div>}
  </PmDialog>
}
