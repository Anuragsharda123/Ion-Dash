import { S, profile } from '../core/State.js'
import { biome } from '../config/Zones.js'
function tone(freq, d = 0.08) {
  if (!S.audio || S.mute || S.sdkMute || document.hidden) return
  let o = S.audio.createOscillator(),
    v = S.audio.createGain()
  const now = S.audio.currentTime
  o.type = freq < 220 ? 'triangle' : freq < 500 ? 'sawtooth' : 'sine'
  o.frequency.value = freq
  o.frequency.exponentialRampToValueAtTime(freq * 0.45, S.audio.currentTime + d)
  v.gain.setValueAtTime(0.0001, now)
  v.gain.linearRampToValueAtTime(freq < 220 ? 0.085 : freq < 500 ? 0.024 : 0.047, now + 0.005)
  v.gain.exponentialRampToValueAtTime(0.001, S.audio.currentTime + d)
  o.connect(v).connect(S.audio.destination)
  o.start()
  o.stop(S.audio.currentTime + d)
}
// Layer a short low transient under each weapon's pitched report.
export function report(hz, heavy) {
  tone(hz, heavy ? 0.25 : 0.09)
  if (!S.audio || S.mute || S.sdkMute || document.hidden) return
  const a = S.audio,
    now = a.currentTime,
    o = a.createOscillator(),
    gain = a.createGain()
  o.frequency.setValueAtTime(heavy ? 165 : 235, now)
  o.frequency.exponentialRampToValueAtTime(48, now + 0.075)
  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.linearRampToValueAtTime(heavy ? 0.095 : 0.045, now + 0.004)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.115)
  o.connect(gain).connect(a.destination)
  o.start()
  o.stop(now + 0.12)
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
