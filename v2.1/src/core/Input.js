import { movement } from './Physics.js'
import { S, c, K, profile } from '../core/State.js'
import { save } from '../systems/Save.js'
import { sync } from '../integrations/CrazyGamesSDK.js'

import { activate } from '../systems/Overdrive.js'
const rootEl = document.documentElement
const rotated = () =>
  rootEl.classList.contains('land') && matchMedia('(orientation:portrait)').matches
function coords(e) {
  const b = c.getBoundingClientRect(),
    u = (e.clientX - b.left) / b.width,
    v = (e.clientY - b.top) / b.height
  return rotated() ? [640 * v, 360 * (1 - u)] : [640 * u, 360 * v]
}
export function wake() {
  try {
    if (!S.audio && window.AudioContext) S.audio = new AudioContext()
    if (S.audio?.state === 'suspended') S.audio.resume().catch(() => {})
  } catch {}
}
const pointers = new Map(),
  held = new Set()
export function clear() {
  pointers.clear()
  held.clear()
  for (const k in K) K[k] = false
  if (S.p) {
    S.p.buffer = 0
    S.p.request = false
  }
}
export function setup(command) {
  function press(k) {
    wake()

    if (S.mode !== 'run') {
      command(k)
      return
    }
    if (k === 'p' || k === 'escape') {
      clear()
      S.mode = 'pause'
      sync()
      return
    }
    if (k === 'e') activate(S.p)
    if (k === 'g') {
      S.p.gun = profile.equipped
      S.notice = 'EQUIPPED'
      S.p.message = 40
    }
    if (k === 'm') {
      S.mute = !S.mute
      save()
    }
    if (['w', 'arrowup', ' '].includes(k)) S.p.buffer = movement.buffer
    if (k === 'shift') S.p.request = true
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      pauseForFocus()
      S.audio?.suspend().catch(() => {})
    } else S.audio?.resume().catch(() => {})
  })

  window.oncontextmenu = (e) => e.preventDefault()
  window.onkeydown = (e) => {
    if (e.target.closest?.('button') && ['Space', 'Enter'].includes(e.code)) return
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code))
      e.preventDefault()
    const k = e.key.toLowerCase()
    if (e.repeat || e.code === 'ShiftRight') return
    held.add(k)
    K[k] = true
    press(k)
  }
  window.onkeyup = (e) => {
    const k = e.key.toLowerCase()
    held.delete(k)
    K[k] = [...pointers.values()].includes(k)
  }
  function pauseForFocus() {
    clear()
    if (S.mode === 'run') {
      S.mode = 'pause'
      save()
    }
  }
  window.addEventListener('blur', pauseForFocus)
  window.addEventListener('orientationchange', clear)
  screen.orientation?.addEventListener?.('change', clear)
  function steer(e) {
    let dx = coords(e)[0] - (S.p.x - S.cam)
    K.arrowright = dx > 14
    K.arrowleft = dx < -14
  }
  c.onpointermove = (e) => {
    if (S.mode === 'run' && e.pointerType === 'mouse' && K.mouse) steer(e)
  }
  c.onlostpointercapture = () => {
    if (K.mouse) K.arrowleft = K.arrowright = K.mouse = K.x = false
  }
  c.onpointerdown = (e) => {
    let [x, y] = coords(e)
    if (S.mode === 'run' && y > 46 && e.pointerType === 'mouse') {
      if (e.button === 2) {
        press('w')
        return
      }
      c.setPointerCapture(e.pointerId)
      K.mouse = K.x = true
      steer(e)
      press('w')
      return
    }
    if (S.mode === 'run' && y <= 46)
      press(x >= 275 && x < 354 ? 'e' : x > 130 && x < 275 ? 'g' : x > 490 && x < 566 ? 'm' : 'p')
  }
  for (const b of document.querySelectorAll('nav button')) {
    const k = b.dataset.k
    b.onpointerdown = (e) => {
      if (S.mode !== 'run') return
      e.preventDefault()
      b.setPointerCapture(e.pointerId)
      pointers.set(e.pointerId, k)
      K[k] = true
      press(k)
    }
    b.onpointerup =
      b.onpointercancel =
      b.onlostpointercapture =
        (e) => {
          pointers.delete(e.pointerId)
          K[k] = held.has(k) || [...pointers.values()].includes(k)
        }
  }
}
