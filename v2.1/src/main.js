import { S } from './core/State.js'
import { tick } from './core/Engine.js'
import { draw } from './ui/Renderer.js'
import { setup } from './core/Input.js'
import { keyCommand, updateUI } from './ui/Menu.js'
setup(keyCommand)
let prev = 0,
  acc = 0,
  lastDraw = 0,
  lastMode = ''
function frame(now) {
  acc += Math.min(80, now - prev)
  prev = now
  while (acc >= 1000 / 60) {
    if (S.mode === 'run') tick()
    if (S.mode === 'run' || S.mode === 'title') S.t++
    acc -= 1000 / 60
  }
  updateUI(now)
  if (lastMode !== S.mode || S.mode === 'run' || now - lastDraw >= (S.mode === 'title' ? 32 : 250)) {
    draw()
    lastDraw = now
    lastMode = S.mode
  }
  requestAnimationFrame(frame)
}
frame(0)
