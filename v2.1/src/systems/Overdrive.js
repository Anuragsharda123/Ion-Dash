import { tone } from '../core/Audio.js'
export const duration = 300
export function charge(p, amount) {
  if (p.drive || p.energy >= 100) return
  p.energy = Math.min(100, p.energy + amount)
  if (p.energy === 100) tone(1380, 0.22)
}
export function registerHit(p, clock) {
  p.chain = clock - p.lastHit < 75 ? Math.min(5, p.chain + 1) : 1
  p.lastHit = clock
  charge(p, 2 + p.chain)
}
export function activate(p) {
  if (p.energy !== 100 || p.drive) return false
  p.energy = 0
  p.drive = duration
  p.cooldown = 0
  tone(290, 0.42)
  tone(880, 0.28)
  return true
}
