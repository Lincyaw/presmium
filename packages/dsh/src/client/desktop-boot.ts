import { DESKTOP_MESSAGES } from './desktop-messages.ts'
import { readPreference } from './desktop-layout.ts'
import { restoreProfile } from './desktop-profile.ts'

const root = document.documentElement
function appearance() {
  const language = /^zh\b/i.test(readPreference('presmium.desktop.locale') ?? navigator.language) ? 'zh-CN' : 'en'
  const mode = readPreference('presmium.desktop.appearance')
  const dark = mode === 'dark' || mode !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches
  root.lang = language
  root.classList.toggle('dark', dark)
  root.style.colorScheme = dark ? 'dark' : 'light'
  return { language, dark } as const
}

const status = document.getElementById('pm-status')!
const t = DESKTOP_MESSAGES[appearance().language]
status.textContent = t.loading
void Promise.all([import('./desktop.tsx'), restoreProfile(root.dataset.workspaceId!)]).then(([{ startDesktop }, incomplete]) => {
  const { language, dark } = appearance()
  startDesktop(language, dark, incomplete)
}).catch(() => {
  status.textContent = t.loadFailed
  const reload = document.createElement('button')
  reload.className = 'pm-ui-button'
  reload.textContent = t.reload
  reload.onclick = () => location.reload()
  status.after(reload)
})
