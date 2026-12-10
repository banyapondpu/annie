import { dismissInstallHint, gateInstallHint, installDismissed, readDailyPlayCount } from './logic.js'

function standalone() {
  try {
    return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true
  } catch {
    return false
  }
}

function iosDevice() {
  return /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.navigator.standalone
}

export function maybeMountInstallHint() {
  if (document.getElementById('install-hint')) return
  if (!gateInstallHint({ playCount: readDailyPlayCount(), dismissed: installDismissed(), standalone: standalone() })) return
  const hint = document.createElement('aside')
  hint.id = 'install-hint'
  const ios = iosDevice()
  const canPrompt = typeof window.__INSTALL_EVENT?.prompt === 'function'
  hint.innerHTML = `
    <p><strong>Add to Home Screen</strong><br>${
      ios && !canPrompt
        ? 'Tap Share, then “Add to Home Screen”, and the daily streak is one tap away.'
        : 'Keep the daily streak on your home screen.'
    }</p>
    <div class="row">
      <button type="button" data-add>${canPrompt ? 'ADD' : 'OK'}</button>
      <button type="button" data-close>NOT NOW</button>
    </div>
  `
  document.body.append(hint)
  const close = () => {
    dismissInstallHint()
    hint.remove()
  }
  hint.querySelector('[data-close]').addEventListener('click', close)
  hint.querySelector('[data-add]').addEventListener('click', async () => {
    const event = window.__INSTALL_EVENT
    if (event?.prompt) {
      try {
        await event.prompt()
        await event.userChoice
      } catch {
        /* the player closed the prompt */
      }
      window.__INSTALL_EVENT = null
    }
    close()
  })
}
