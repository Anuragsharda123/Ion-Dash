import { S } from '../core/State.js'
let sdk,
  playing = false
function sync() {
  let active = S.mode === 'run'
  if (sdk && active !== playing) {
    playing = active
    try {
      Promise.resolve(sdk.game[active ? 'gameplayStart' : 'gameplayStop']()).catch(() => {})
    } catch {}
  }
}
async function boot() {
  try {
    let api = window.CrazyGames.SDK
    await api.init()
    sdk = api
    sync()
    const settings = (value) => {
      S.sdkMute = !!value?.muteAudio
    }
    settings(api.game.settings)
    api.game.addSettingsChangeListener?.(settings)
  } catch {}
}
if (
  location.protocol.startsWith('http') &&
  !['127.0.0.1', 'localhost', '[::1]'].includes(location.hostname)
) {
  let script = document.createElement('script')
  script.src = 'https://sdk.crazygames.com/crazygames-sdk-v3.js'
  script.onload = boot
  document.head.append(script)
}

export { sync, boot }
