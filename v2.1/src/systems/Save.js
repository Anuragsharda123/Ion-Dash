import { tone } from '../core/Audio.js'
import { prices } from '../config/Zones.js'
import { rollover, evaluate, track } from './Challenges.js'
import { grant, rewards as pay, spend } from './Progression.js'
import { S, profile } from '../core/State.js'
import { load, persist, reset, key, lessons } from './Storage.js'
let store
try {
  store = window.localStorage
} catch {}
const state = load(store, matchMedia('(pointer:coarse)').matches)
Object.assign(profile, state.profile)
state.profile = profile
function apply() {
  S.preview = profile.skin
  S.choice = profile.current
  S.unlocked = profile.unlocked
  S.best = profile.best
  S.lives = profile.lives
  S.mute = profile.mute
  S.warning = state.warning
}
apply()
let timer
export function save() {
  rollover(profile)
  evaluate(profile, S.mode === 'title' ? null : S.run)
  clearTimeout(timer)
  timer = null
  Object.assign(profile, { best: S.best, unlocked: S.unlocked, lives: S.lives, mute: S.mute })
  persist(store, state)
  S.warning = state.warning
}
export function later() {
  timer ??= setTimeout(save, 450)
}
export function refresh() {
  if (!store || state.warning) return
  try {
    if (store.getItem(key) === state.raw) return
    if (S.mode !== 'title') {
      S.warning = state.warning = 'Progress changed in another tab. Reload to continue.'
      return
    }
    const fresh = load(store)
    Object.assign(profile, fresh.profile)
    state.raw = fresh.raw
    state.warning = fresh.warning
    apply()
    S.redraw = true
  } catch {
    S.warning = state.warning = 'Storage unavailable. Session only.'
  }
}
window.addEventListener('storage', (e) => {
  if (e.key === key) refresh()
})
window.addEventListener('pagehide', () => {
  if (timer) save()
})
export function resetProgress() {
  reset(profile)
  apply()
  save()
}
export function learn(k) {
  if (!profile.tutorial.includes(k) && lessons.includes(k)) {
    profile.tutorial.push(k)
    later()
  }
}
export const today = () => new Date().toISOString().slice(0, 10)
export function daily() {
  if (profile.date < today() || profile.target > S.unlocked) {
    profile.date = today()
    profile.target = 1 + (Math.floor(Date.now() / 86400000) % S.unlocked)
    save()
  }
  return profile.target
}
if (rollover(profile)) save()
export function rewards(m) {
  S.reward = 0
  if (['won', 'clear'].includes(m)) {
    S.reward = pay.win[profile.rank] + (S.p.h === S.stats.hp ? pay.full : 0)
    if (
      S.stage === daily() &&
      profile.daily < today() &&
      profile.day <= Math.floor(Date.now() / 86400000)
    ) {
      S.reward += pay.dailyZone
      profile.daily = today()
    }
    if (!profile.wins.includes(S.stage)) profile.wins.push(S.stage)
    grant(profile, pay.zone, S.reward, S.run)
    track(profile, 'earned', pay.zone)
    track(profile, 'gameCoins', S.reward)
    track(profile, 'clears')
    if (!S.run.damaged) track(profile, 'clean')
    if (S.run.elapsed < 2700) track(profile, 'fast')
    profile.records = [...profile.records, S.score].sort((a, b) => b - a).slice(0, 3)
    ;[660, 830, 990, 1320].forEach((f, i) => setTimeout(() => tone(f, 0.18), i * 95))
  }
}
export function option(k) {
  if (k === 'd') profile.rank = (profile.rank + 1) % 3
  if (k === 'a') profile.auto = !profile.auto
  if (k === 'm') profile.music = !profile.music
  if (k === 's') {
    S.preview = (S.preview + 1) % 6
    return
  }
  if (k === 'b' && S.preview === 5) {
    if (!profile.repair && spend(profile, pay.repair)) {
      profile.repair = true
    }
  } else if (k === 'b') {
    if (!profile.owned.includes(S.preview) && spend(profile, prices[S.preview])) {
      profile.owned.push(S.preview)
    }
    if (profile.owned.includes(S.preview)) profile.skin = S.preview
  }
  save()
}
