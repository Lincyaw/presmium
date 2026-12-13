// Presentation only. Keycloak owns forms, actions, validation, password reveal, and locale selection.
(() => {
  const key = 'presmium.auth.appearance'
  const explicit = new URLSearchParams(location.search).get('ui_theme') ?? new URLSearchParams(location.hash.slice(1)).get('ui_theme')
  const valid = (value) => value === 'light' || value === 'dark'
  let selected = valid(explicit) ? explicit : null
  try {
    if (selected) sessionStorage.setItem(key, selected)
    else {
      const stored = sessionStorage.getItem(key)
      if (valid(stored)) selected = stored
    }
  } catch { /* Blocked storage still permits the current page's explicit appearance. */ }
  const system = window.matchMedia('(prefers-color-scheme: dark)')
  const apply = () => document.documentElement.classList.toggle('dark', selected ? selected === 'dark' : system.matches)
  apply()
  system.addEventListener('change', apply)

  document.addEventListener('DOMContentLoaded', () => {
    const brand = document.getElementById('kc-header-wrapper')
    if (brand && typeof globalThis.PresmiumBrandMarkup === 'string') {
      const mark = document.createElement('span')
      mark.setAttribute('aria-hidden', 'true')
      mark.innerHTML = globalThis.PresmiumBrandMarkup
      brand.prepend(mark)
      brand.classList.add('pm-auth__brand-content')
    }
    // These official base-template nodes have no theme.properties class slot.
    const title = document.getElementById('kc-page-title')
    title?.classList.add('pm-ui-page-heading__title')
    const assets = globalThis.PresmiumAuth
    const messages = assets.messages[document.documentElement.lang.startsWith('zh') ? 'zh_CN' : 'en']
    const login = document.getElementById('kc-form-login')
    const reset = document.getElementById('kc-reset-password-form')
    const register = document.getElementById('kc-register-form')
    const updatePassword = document.getElementById('kc-passwd-update-form')
    const registerHint = register?.querySelector('input[type="password"]') ? messages.create : messages.register
    const instruction = login ? messages.signIn : register ? registerHint : updatePassword ? messages.update : null
    if (instruction && title) {
      const hint = document.createElement('p')
      hint.className = 'pm-ui-page-heading__description'
      hint.textContent = instruction
      title.after(hint)
    }
    if (reset) {
      const info = document.getElementById('kc-info')
      if (info) reset.before(info)
    }
    const primary = (reset || updatePassword)?.querySelector('input[type="submit"]')
    if (primary) primary.value = reset ? messages.sendReset : messages.savePassword
    const sendVerification = document.querySelector('#kc-update-email-form input[type="submit"]')
    if (sendVerification) sendVerification.value = messages.sendVerification
    const signup = document.querySelector('#kc-registration > span')
    if (signup) {
      signup.classList.add('pm-ui-card', 'pm-auth__signup')
      const icon = document.createElement('span')
      icon.className = 'pm-ui-card__icon'
      icon.setAttribute('aria-hidden', 'true')
      icon.innerHTML = assets.plus
      signup.prepend(icon)
    }
    // Keycloak returns the login form alongside a successful reset request.
    // Keep the original form and its hidden fields available for the return action.
    const sent = document.querySelector('.alert-success .pm-auth__message')
    if (login && title && sent?.textContent.trim() === messages.emailSentMessage) {
      const form = document.getElementById('kc-form')
      const info = document.getElementById('kc-info')
      const alert = sent.closest('.alert-success')
      const hint = title.nextElementSibling
      const previousTitle = title.textContent
      const back = document.createElement('button')
      back.type = 'button'
      back.className = 'pm-ui-button pm-ui-button--ghost pm-auth__submit'
      back.textContent = messages.backToLogin
      title.textContent = messages.resetSent
      for (const node of [form, info, hint]) node?.classList.add('pm-auth__hidden')
      alert.after(back)
      back.addEventListener('click', () => {
        for (const node of [form, info, hint]) node?.classList.remove('pm-auth__hidden')
        title.textContent = previousTitle
        alert.remove()
        back.remove()
        login.querySelector('input:not([type="hidden"])')?.focus()
      })
      back.focus()
    }
    const localeButton = document.getElementById('kc-current-locale-link')
    if (localeButton && typeof globalThis.PresmiumLanguageIconMarkup === 'string') {
      const currentLocale = localeButton.textContent.trim()
      const icon = document.createElement('span')
      icon.innerHTML = globalThis.PresmiumLanguageIconMarkup
      const label = document.createElement('span')
      label.className = 'pm-ui-sr-only'
      label.textContent = currentLocale
      localeButton.title = `${localeButton.getAttribute('aria-label')} · ${currentLocale}`
      localeButton.classList.add('pm-ui-icon-button', 'pm-ui-icon-button--small')
      // Retain the official button node, ARIA attributes, and its native menu listeners.
      localeButton.replaceChildren(...icon.childNodes, label)
    }
    document.querySelectorAll('a:not(.pm-ui-button):not(.pm-ui-menu__item)').forEach((node) => node.classList.add('pm-ui-link'))
    document.querySelectorAll('input[type="checkbox"], input[type="radio"]').forEach((node) => node.classList.add('pm-ui-checkbox'))
    document.querySelectorAll('select.pm-ui-input').forEach((node) => node.classList.replace('pm-ui-input', 'pm-ui-select'))
    document.querySelectorAll('textarea.pm-ui-input').forEach((node) => node.classList.replace('pm-ui-input', 'pm-ui-textarea'))
    document.querySelectorAll('.subtitle, .instruction').forEach((node) => node.classList.add('pm-ui-field__hint'))
    // Activation instructions are routine guidance. Leave all other alerts intact.
    const warning = document.querySelector('.alert-warning .pm-auth__message')
    if (warning && [messages.verifyEmailMessage, messages.updatePasswordMessage].includes(warning.textContent.trim())) {
      const notice = warning.closest('.alert-warning')
      notice.classList.remove('pm-ui-notice')
      notice.classList.add('pm-ui-card__hint')
    }
    const tones = { error: 'danger', warning: 'warn', success: 'ok', info: 'accent' }
    for (const [type, tone] of Object.entries(tones)) {
      document.querySelectorAll(`.pm-ui-notice.alert-${type}`).forEach((node) => node.classList.add(`pm-ui-notice--${tone}`))
    }
    document.querySelectorAll('[data-password-toggle]').forEach((button) => {
      // Keycloak updates the first child and the translated label on every toggle.
      if (button.firstElementChild) button.firstElementChild.hidden = true
      button.insertAdjacentHTML('beforeend', assets.eye)
      const update = () => {
        button.title = button.getAttribute('aria-label') ?? ''
        button.setAttribute('aria-pressed', String(button.parentElement.querySelector('input')?.type === 'text'))
      }
      update()
      new MutationObserver(update).observe(button, { attributes: true, attributeFilter: ['aria-label'] })
    })
    document.querySelectorAll('input[aria-invalid="true"]').forEach((input) => {
      const error = document.getElementById(`input-error-${input.id}`)
        ?? input.closest('.pm-ui-field')?.querySelector('.pm-ui-field__error[id]')
      if (error && !input.hasAttribute('aria-describedby')) input.setAttribute('aria-describedby', error.id)
    })
  })
})()
