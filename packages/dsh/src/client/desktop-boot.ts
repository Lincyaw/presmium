import { DESKTOP_MESSAGES } from './desktop-messages.ts'
import { readPreference } from './desktop-layout.ts'

const root = document.documentElement
const locale = readPreference('presmium.desktop.locale') ?? navigator.language
const language = /^zh\b/i.test(locale) ? 'zh-CN' : 'en'
const appearance = readPreference('presmium.desktop.appearance')
const dark = appearance === 'dark' || appearance !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches
root.lang = language
root.classList.toggle('dark', dark)
root.style.colorScheme = dark ? 'dark' : 'light'

const status = document.getElementById('pm-status')!
const t = DESKTOP_MESSAGES[language]
status.textContent = t.loading
void import('./desktop.tsx').then(({ startDesktop }) => startDesktop(language, dark)).catch(() => {
  status.textContent = t.loadFailed
  const reload = document.createElement('button')
  reload.className = 'pm-ui-button'
  reload.textContent = t.reload
  reload.onclick = () => location.reload()
  status.after(reload)
})
