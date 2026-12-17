import { S, profile } from '../core/State.js'
import { biome } from '../config/Zones.js'
function tone(freq, d = 0.08) {
  if (!S.audio || S.mute || S.sdkMute || document.hidden) return
  let o = S.audio.createOscillator(),
    v = S.audio.createGain()
  o.type = 'square'
  o.frequency.value = freq
  o.frequency.exponentialRampToValueAtTime(freq * 0.45, S.audio.currentTime + d)
  v.gain.value = 0.021
  v.gain.exponentialRampToValueAtTime(0.001, S.audio.currentTime + d)
  o.connect(v).connect(S.audio.destination)
  o.start()
  o.stop(S.audio.currentTime + d)
}
function beat() {
  if (!profile.music || !S.audio || S.mute || S.sdkMute || document.hidden) return
  let h = biome(),
    step = 8 + (h % 3),
    i = Math.floor(S.clock / step) % 32
  if (S.clock % step) return
  let n = [0, 7, 12, 15, 10, 7, 3, 7, 0, 12, 10, 7, 15, 19, 12, 7][(i + h) % 16]
  let o = S.audio.createOscillator(),
    v = S.audio.createGain(),
    s = S.audio.currentTime
  o.type = i % 2 ? 'triangle' : 'sine'
  o.frequency.value = 110 * 2 ** (((h % 5) + (i % 2 ? n + 12 : [0, 3, 7, 5][i >> 3])) / 12)
  v.gain.value = 0.0001
  v.gain.linearRampToValueAtTime(0.045, s + 0.012)
  v.gain.exponentialRampToValueAtTime(0.0001, s + 0.21)
  o.connect(v).connect(S.audio.destination)
  o.start()
  o.stop(s + 0.22)
}

export { tone, beat }
