import { climbAt } from '../core/Terrain.js'
import { profile as p, S } from '../core/State.js'
import { clear, wake } from '../core/Input.js'
import { routes } from '../config/Routes.js'
import { profilePaths } from './RouteProfile.js'
import { start, rescue } from '../core/Engine.js'
import { tone } from '../core/Audio.js'
import { sync } from '../integrations/CrazyGamesSDK.js'
import { refresh, option, save, learn, daily, today, resetProgress } from '../systems/Save.js'
import { lessons } from '../systems/Storage.js'
import {
  attributes,
  branches,
  upgrade,
  stats,
  messages,
  required,
  rewards,
} from '../systems/Progression.js'
import { weapons, trade, weaponStats, price } from '../systems/Inventory.js'
import {
  rollover,
  utcDay,
  claim,
  login,
  achievements,
  descriptions,
  progress,
} from '../systems/Challenges.js'
import { worlds, skins, prices, bosses } from '../config/Zones.js'
import { runner } from './Renderer.js'
const menu = document.querySelector('#menu'),
  guide = document.querySelector('#guide'),
  toast = document.querySelector('output'),
  warning = document.querySelector('#warning')
let touchInput = matchMedia('(pointer:coarse)').matches
const touch = () => touchInput
window.addEventListener(
  'pointerdown',
  (event) => {
    if (S.mode !== 'title') return
    if (event.pointerType === 'touch') touchInput = true
    else if (event.pointerType === 'mouse') touchInput = false
  },
  true,
)
const pages = {
  zones: 'Zone select',
  character: 'Character',
  skills: 'Skill tree',
  inventory: 'Inventory',
  badges: 'Achievements',
  daily: 'Daily missions',
  weekly: 'Weekly missions',
  login: 'Daily rewards',
  settings: 'Settings',
}
const icons = {
  zones: 'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2z M9 3v16M15 5v16',
  character: 'M8 11l-2-3V4l3-2h6l3 2v4l-2 3zM4 21v-5l5-2 3 3 3-3 5 2v5z',
  skills: 'M10 2h4v4h-4z M12 6v5M4 16v-5h16v5 M2 16h4v5H2z M18 16h4v5h-4z',
  inventory: 'M2 8l10-6 10 6v9l-10 5-10-5zM2 8l10 5 10-5M12 13v9M7 5l10 5',
  badges: 'M6 3h12v6q0 6-6 6T6 9zM6 5H2q0 6 5 6M18 5h4q0 6-5 6M12 15v5M7 21h10',
  daily:
    'M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2M7 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0',
  weekly: 'M3 5h18v16H3zM3 10h18M8 2v5M16 2v5M8 15l3 3 5-5',
  login: 'M2 8h20v5H2zM4 13v8h16v-8M12 8v13M12 8Q3 8 6 3q4-3 6 5Q21 8 18 3q-4-3-6 5',
  settings: 'M3 6h4m4 0h10M7 4h4v4H7zM3 12h11m4 0h3M14 10h4v4h-4zM3 18h6m4 0h8M9 16h4v4H9z',
}
const icon = (id) => `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${icons[id]}"/></svg>`
const btn = (id, text, disabled = false, cls = '') =>
  `<button class="${cls}" data-action="${id}" ${disabled ? 'disabled' : ''}>${text}</button>`
const bar = (n, max) => `<progress value="${Math.min(n, max)}" max="${max}"></progress>`
const coins = (n) => n + ' C'
const on = (v) => (v ? 'ON' : 'OFF')
const fmt = (n) => +n.toFixed(2)
const title = () =>
  `<b>LV ${p.level}</b><span>${p.points} SP</span><strong>${coins(p.coins)}</strong>`
const xp = () =>
  p.level === 100
    ? 'MAX LEVEL'
    : `${p.xp} / ${required(p.level)} XP ${bar(p.xp, required(p.level))}`
const dailyButton = () =>
  btn('t', `Daily zone ${daily()} · ${p.daily >= today() ? 'Complete' : '+30 C'}`)
let page = '',
  previous = '',
  lastDay = utcDay(),
  lastHint = '',
  nextToast = 0
function home() {
  const zone = S.choice
  const run = p.runs[zone]
  const name = routes[zone][0]
  const caption = run?.checkpoint
    ? 'Resume at flag ' + run.checkpoint
    : run || p.wins.includes(zone)
      ? 'Continue'
      : 'Start mission'
  return `<div class="console landing">
  <div class="eyebrow">CAMPAIGN <span>/</span> ${String(zone).padStart(2, '0')} of 30</div>
  <h1>${name}</h1>
  <p>Reach the arena and defeat ${bosses[zone - 1]}.</p>
  ${btn('play', '▶　' + caption, false, 'primary')}
  <div class="tiles routes">${btn('zones', icon('zones') + 'Zones')}${btn('hub', icon('inventory') + 'Hangar')}</div>
  <footer>${btn('sound', S.mute ? 'Sound off' : 'Sound on')}${btn('settings', icon('settings') + 'Settings')}</footer></div>`
}
function hub() {
  return `<div class="tiles hangar">${Object.keys(pages)
    .slice(1, -1)
    .map((id) =>
      btn(id, icon(id) + pages[id] + (id === 'login' && p.claimedDay < utcDay() ? '<i></i>' : '')),
    )
    .join('')}</div>`
}
function zones() {
  return `<div class="row">${dailyButton()}<span>${p.wins.length} / 30 cleared</span></div><div class="grid">${worlds
    .map(
      (world, i) =>
        `<article><h3>${world}</h3><div class="courses">${[1, 2, 3]
          .map((j) => {
            const n = i * 3 + j
            const { name, path, bridges, climbs } = profilePaths(n)
            const chart = `<svg aria-hidden="true" viewBox="-2 -2 124 32"><path d="${path}"/><path stroke="var(--gold)" d="${climbs}"/><path stroke="#fd86bc" d="${bridges}"/></svg>`
            return btn(
              'zone-' + n,
              chart +
                '<span>' +
                n +
                ' ' +
                name +
                (p.wins.includes(n)
                  ? ' ✓'
                  : n > S.unlocked
                    ? ' ×'
                    : p.runs[n]?.checkpoint
                      ? ' ⚑'
                      : '') +
                '</span>',
              n > S.unlocked,
              n === S.choice ? 'primary' : '',
            )
          })
          .join('')}</div></article>`,
    )
    .join('')}</div>`
}
const preview = () => '<canvas id="preview" width="240" height="192"></canvas>'
function character() {
  const s = stats(p)
  function stat(k, n) {
    if (['damage', 'rate'].includes(k)) return Math.round(n * 100) + '%'
    if (k === 'cooldown') return fmt(n / 60) + ' s'
    if (k === 'speed') return Math.round(n * 60) + ' px/s'
    return fmt(n)
  }
  return `<div class="row profile">${preview()}<div><h3>${skins[p.skin]} · Level ${p.level}</h3>${xp()}</div>${btn('skills', 'Skill tree →')}</div>
 <div class="grid">${Object.entries(attributes)
   .map(([k, name]) => {
     const level = p.upgrades[k],
       next = stats(p, { ...p.upgrades, [k]: level + 1 })
     return `<article><h3>${name}</h3>Rank ${level} / 10 ${bar(level, 10)}<p>${stat(k, s[k])} ${level < 10 ? ' → ' + stat(k, next[k]) : ''}</p>${btn('upgrade-' + k, level === 10 ? 'MAX' : 'Upgrade · 1 SP', level === 10 || !p.points)}</article>`
   })
   .join('')}</div>`
}
function tree() {
  return `<div class="grid">${Object.entries(branches)
    .map(
      ([key, nodes]) =>
        `<div><h2>${key}</h2>${nodes
          .map(([id, effect], i) => {
            const owned = p.skills.includes(id),
              req = i && nodes[i - 1][0],
              locked = req && !p.skills.includes(req)
            return `<article class="node ${owned ? 'lit' : ''}"><h3>${id}</h3><p>${effect}</p>${btn('upgrade-' + id, owned ? 'Unlocked' : locked ? 'Needs ' + req : 'Unlock · 1 SP', owned || locked || !p.points)}</article>`
          })
          .join('')}</div>`,
    )
    .join('')}</div>`
}
function inventory() {
  return `<p>Equipped gear starts each zone. Pickups replace it until you switch back with G or tap the weapon name.</p><div class="grid">${Object.keys(
    weapons,
  )
    .map((id) => {
      const l = p.weapons[id],
        w = weaponStats(p, id),
        next = weaponStats(p, id, (l || 1) + 1),
        cost = price(id, l || 1)
      const line = (name, k) =>
        `<div class="line">${name}<b>${fmt(w[k])} ${l && l < 10 ? '→ ' + fmt(next[k]) : ''}</b></div>`
      return `<article style="--accent:${w.color}"><small>${w.rarity} · ${l ? 'LV ' + l : 'LOCKED'}</small><h3>${w.name}</h3>
 ${line('Damage', 'damage')}${line('Shots/s', 'rate')}${w.speed ? line('Speed', 'speed') : ''}${line('Range', 'range')}
 <div class="line">Critical <b>${fmt(w.crit * 100)}%</b></div><p>${w.effect}</p>
 ${l ? btn('equip-' + id, p.equipped === id ? 'Equipped' : 'Equip', p.equipped === id) + btn('forge-' + id, l === 10 ? 'MAX' : 'Upgrade · ' + coins(cost), l === 10 || p.coins < cost) : btn('buy-' + id, 'Buy · ' + coins(w.cost), p.coins < w.cost)}</article>`
    })
    .join('')}</div>`
}
function badges() {
  return `<p>${p.badges.length} / ${achievements.length} unlocked · ${rewards.achievement} XP each</p><div class="grid">${achievements
    .map(([name, type, goal]) => {
      const value = progress(p, type),
        done = p.badges.includes(name)
      return `<article class="${done ? 'lit' : ''}"><h3>${name}</h3>${descriptions[type]}${bar(value, goal)}${done ? '✓ Unlocked' : 'Locked · ' + value + ' / ' + goal}</article>`
    })
    .join('')}</div>`
}
function tasks() {
  return `<p>Resets ${page === 'weekly' ? 'Monday' : 'daily'} at 00:00 UTC · Gameplay rewards only</p><div class="grid">${p[page + 'Tasks'].map((m) => `<article><h3>${descriptions[m.type]}</h3>${m.value} / ${m.goal} ${bar(m.value, m.goal)}${btn('claim-' + m.id, m.claimed ? 'Claimed' : 'Claim ' + rewards[page] + ' XP', m.claimed || m.value < m.goal || utcDay() < p.day)}</article>`).join('')}</div><div class="row">${dailyButton()}${btn(page === 'daily' ? 'weekly' : 'daily', page === 'daily' ? 'Weekly missions' : 'Daily missions')}</div>`
}
function rewardsPage() {
  const day = utcDay(),
    ready = day > p.claimedDay && day >= p.day
  return `<p>One claim per UTC day. Missed days keep your place.</p><div class="grid">${login.map((amount, i) => `<article class="${i === p.cycle ? 'lit' : ''}">Day ${i + 1}<h3>${coins(amount)} ${i < p.cycle ? '✓' : i === p.cycle ? '← Next' : ''}</h3></article>`).join('')}</div>
 ${btn('claim-login', ready ? 'Claim ' + coins(login[p.cycle]) : day < p.day ? 'Clock changed · Check device date' : 'Next at 00:00 UTC · ' + coins(login[p.cycle]), !ready, 'primary')}`
}
function settings() {
  const n = S.preview,
    kit = n === 5,
    owned = kit ? p.repair : p.owned.includes(n),
    cost = kit ? rewards.repair : prices[n]
  return `<div class="grid"><article>${kit ? '<h2>Repair +3 HP</h2>' : preview()}
 ${btn('s', (skins[n] || 'Repair kit') + ' ▸')}${btn('b', owned ? (kit ? 'Installed' : n === p.skin ? 'Equipped' : 'Equip') : 'Buy · ' + coins(cost), owned ? kit || n === p.skin : p.coins < cost)}</article>
 <article>${btn('d', 'Difficulty · ' + ['Easy', 'Normal', 'Hard'][p.rank])}${btn('a', 'Auto fire · ' + on(p.auto))}${btn('m', 'Music · ' + on(p.music))}${btn('sound', 'Sound · ' + on(!S.mute))}</article>
 <article>${btn('size', 'Touch size · ' + Math.round(p.size * 100) + '%')}${btn('opacity', 'Opacity · ' + Math.round(p.opacity * 100) + '%')}${btn('tutorial', 'Restart Zone 1 tutorial')}${btn('reset', 'Reset progress', false, 'danger')}</article></div>
 <p>Local top 3　${p.records.join('　') || '—'}　·　Best ${S.best}</p>
 <p>Medals　${[1, 10, 20, 30].map((n, i) => (p.wins.length >= n ? ['Rookie', 'Ace', 'Elite', 'Legend'][i] : n + ' wins')).join(' / ')}</p>
 <p>Chain hits, destroy robots and dash through shots to charge Overdrive. Press E or tap READY for five seconds of extra speed and firepower.</p><p>A/D or arrows move · Space/W/↑ jump twice · J/X fire · Left Shift dash · G restore equipment · P pause · M sound · E Overdrive</p>${dailyButton()}`
}
function result() {
  const lost = S.mode === 'lost',
    pause = S.mode === 'pause',
    final = S.mode === 'won'
  return `<div class="summary ${pause || lost ? '' : 'victory'}"><small>ZONE ${S.stage}　/　${worlds[Math.floor((S.stage - 1) / 3)]}</small>
 <h1>${pause ? 'Paused' : lost ? 'Mission failed' : final ? 'Campaign complete' : bosses[S.stage - 1] + ' defeated'}</h1>
 <p>Score ${S.score}　 Best ${S.best}　 Kills ${S.run.kills.length}</p><strong>+${S.run.xp} XP　 +${S.run.coins} coins</strong>
 ${!pause && !lost && p.points ? '<p>' + p.points + ' SP available · Hangar → Character</p>' : ''}
 <div class="row">${btn('play', pause ? 'Resume' : lost ? (S.run.checkpoint ? 'Retry checkpoint ' + S.run.checkpoint : 'Retry zone') : final ? 'Main menu' : 'Next zone', false, 'primary')}
 ${pause || lost ? btn('restart', 'Restart zone') : btn('zones', 'Zone select')}</div>
 ${lost && !S.revived ? btn('r', 'Revive here · ' + rewards.revive + ' C', p.coins < rewards.revive) : ''}
 ${pause ? `<div class="row">${btn('a', 'Auto fire ' + on(p.auto))}${btn('sound', 'Sound ' + on(!S.mute))}</div>` : ''}
 ${!final ? btn('q', 'Main menu [Q]') : ''}</div>`
}
const panels = {
  hub,
  zones,
  character,
  settings,
  skills: tree,
  inventory,
  badges,
  daily: tasks,
  weekly: tasks,
  login: rewardsPage,
}
function render(keep = false) {
  const scroll = keep ? menu.scrollTop : 0
  previous = S.mode
  S.redraw = false
  menu.className =
    S.mode === 'run' ? 'hidden' : S.mode !== 'title' ? 'overlay' : page ? 'panel' : 'home'
  if (S.mode === 'run') menu.innerHTML = ''
  else if (S.mode !== 'title') menu.innerHTML = result()
  else if (page === 'reset')
    menu.innerHTML = `<div class="summary"><h2>Erase all progress?</h2><p>This removes zones, records, purchases and rewards. Your settings stay.</p>${btn('settings', 'Cancel')}${btn('confirm', 'Erase progress permanently', false, 'danger')}</div>`
  else
    menu.innerHTML = page
      ? `<header>${btn('back', '‹ Back')}<h2>${page === 'hub' ? 'Hangar' : pages[page]}</h2>${title()}</header>${panels[page]()}`
      : home()
  menu.scrollTop = scroll
  const canvas = menu.querySelector('canvas')
  if (canvas) {
    const ctx = canvas.getContext('2d')
    ctx.scale(2, 2)
    runner(67, 90, 6, 1, false, ctx)
  }
  S.touch = touch()
  document.body.className =
    S.mode === 'run' ? (S.touch ? 'play touch' + (p.auto ? ' auto' : '') : 'play') : ''
  document.body.style.setProperty('--size', p.size)
  document.body.style.setProperty('--opacity', p.opacity)
  document.querySelector('[data-k=j]').hidden = p.auto
}
function begin(n, carry = false, restart = false) {
  clear()
  page = ''
  if (S.mode === 'title') {
    S.bank = 0
    if (touch()) {
      document.documentElement.classList.add('land')
    }
  }
  start(n, carry, restart)
  tone(740)
}
function homeScreen() {
  document.documentElement.classList.remove('land')
  clear()
  S.cam = 0
  S.mode = 'title'
  page = ''
  S.choice = p.current
  save()
}
function command(id) {
  wake()
  if (S.mode === 'title') refresh()
  const old = page
  if (id === 'sound' || (id === 'm' && page !== 'settings')) {
    S.mute = !S.mute
    save()
  } else if (id === 'q') {
    homeScreen()
  } else if (id === 'zones') {
    if (S.mode !== 'title') homeScreen()
    page = id
  } else if (S.mode === 'pause' && id === 'a') option(id)
  else if (id === 'restart' && ['pause', 'lost'].includes(S.mode)) begin(S.stage, false, true)
  else if (id === 'r' && S.mode === 'lost') rescue()
  else if (['play', 'enter', ' ', 'p', 'escape'].includes(id) && S.mode !== 'title') {
    clear()
    if (S.mode === 'pause') S.mode = 'run'
    else if (S.mode === 'lost') begin(S.stage)
    else if (S.mode === 'clear') {
      S.bank = S.score
      begin(S.stage + 1, true)
    } else if (S.mode === 'won') homeScreen()
  } else if (S.mode === 'title') {
    const [act, key] = id.split('-')
    if (id === 'back' || id === 'escape' || (id === 'h' && page))
      page = page === 'reset' ? 'settings' : ''
    else if (id === 'hub' || Object.hasOwn(pages, id) || id === 'h') {
      page = id === 'h' ? 'settings' : id
      S.preview = p.skin
    } else if (!page && ['play', 'enter', ' '].includes(id)) begin(S.choice)
    else if (!page && ['a', 'arrowleft', 'd', 'arrowright'].includes(id))
      S.choice = Math.max(
        1,
        Math.min(S.unlocked, S.choice + (['a', 'arrowleft'].includes(id) ? -1 : 1)),
      )
    else if (act === 'zone' && +key <= S.unlocked && +key > 0) begin(+key)
    else if (id === 't') begin(daily())
    else if (id === 'reset') page = 'reset'
    else if (id === 'confirm' && page === 'reset') {
      resetProgress()
      page = ''
      messages.length = 0
    } else if (id === 'tutorial') {
      p.tutorial = []
      save()
      begin(1, false, true)
    } else if (id === 'size' || id === 'opacity') {
      const values = id === 'size' ? [0.85, 1, 1.15] : [0.45, 0.65, 0.85, 1]
      p[id] = values[(values.indexOf(p[id]) + 1) % values.length]
      save()
    } else if (page === 'settings' && ['s', 'b', 'a', 'm', 'd'].includes(id)) option(id)
    else if (act === 'upgrade' && upgrade(p, key)) {
      learn('upgrade')
      save()
      tone(800)
    } else if (['equip', 'buy', 'forge'].includes(act) && trade(p, act, key)) {
      if (act === 'equip') for (const r of Object.values(p.runs)) r.gun = key
      save()
      tone(720)
    } else if (act === 'claim' && claim(p, id.slice(6))) {
      save()
      tone(960)
    }
  }
  sync()
  render(old === page)
}
export function keyCommand(k) {
  if (S.mode !== 'run') command(k)
}
menu.addEventListener('click', (e) => {
  const b = e.target.closest('button')
  if (!b || b.disabled) return
  const id = b.dataset.action
  if (id.startsWith('claim-') && window.isSecureContext && navigator.locks)
    navigator.locks.request('ion-reward', () => command(id)).catch(() => command(id))
  else command(id)
})
const hints = {
  climb: ['Jump between the cyan platforms ↑', 'Jump between cyan platforms ↑'],
  move: ['Hold <kbd>D</kbd> or <kbd>→</kbd> to run', 'Hold <kbd>▶</kbd> to run'],
  gap: ['Run + <kbd>Space</kbd> to jump', 'Hold ▶ + tap JUMP'],
  beam: ['<kbd>Shift</kbd> through red or wait for cyan', 'DASH through red or wait for cyan'],
  slide: ['Ride the cyan platforms'],
  crumble: ['Striped platforms collapse'],
  drive: ['<kbd>E</kbd> Boost speed and damage', 'Tap READY to boost'],
  arena: ['Face the boss and hold <kbd>J</kbd>', 'Face the boss to fire'],
  armor: ['Break the gold armor'],
  double: ['Press jump twice', 'Tap JUMP twice'],
  fire: ['Hold <kbd>J</kbd> or <kbd>X</kbd> to fire', 'Hold FIRE to shoot'],
  dash: ['Left Shift to dash', 'Tap DASH'],
  checkpoint: ['Pass a flag to save a checkpoint'],
}
guide.onclick = (event) => {
  if (event.target.closest('button')) skip()
}
function skip() {
  p.tutorial = [...lessons]
  save()
}
function tutorial() {
  let id = ''
  if (S.mode === 'run' && p.tutorial.length < lessons.length) {
    const { stage, p: hero } = S
    const x = hero.x
    if (climbAt(S, x)) id = 'climb'
    else if (S.bossSeen) {
      if (S.en.at(-1)?.armor) id = 'armor'
      else if (S.intro && !p.auto) id = 'arena'
    } else if (stage === 1 && x < 245) id = 'move'
    else if (stage === 1 && x <= 383) id = 'gap'
    else if (stage === 1 && x < 2450 && S.pits.some(([edge]) => edge > x && edge - x < 120))
      id = 'gap'
    else if (S.beams.some((b) => b.x > x && b.x - x < 230)) id = 'beam'
    else if (!p.auto && !p.tutorial.includes('fire')) id = 'fire'
    else if (stage === 2 && x < 480) id = 'slide'
    else if (stage === 4 && x < 570) id = 'crumble'
    else if (stage === 1 && x < 720 && !p.tutorial.includes('double')) id = 'double'
    else if (stage === 1 && x > S.checkpoints[0] - 220 && x < S.checkpoints[0]) id = 'checkpoint'
    else if (stage === 1 && x > 1180 && x < 1400 && !p.tutorial.includes('dash')) id = 'dash'
    if (hero.energy === 100 && !['gap', 'beam', 'armor', 'climb'].includes(id)) id = 'drive'
  }
  if (id === lastHint) return
  lastHint = id
  guide.innerHTML = id
    ? `<span>${hints[id][touch() ? 1 : 0] || hints[id][0]}</span><button>Skip</button>`
    : ''
}
export function updateUI(now) {
  if (previous !== S.mode || S.redraw) {
    if (previous !== S.mode) clear()
    sync()
    render()
  }
  if (warning.textContent !== (S.warning || '')) warning.textContent = S.warning || ''
  if (now > nextToast && messages.length) {
    toast.textContent = messages.shift()
    nextToast = now + 1900
    toast.getAnimations().forEach((a) => a.cancel())
    toast.animate(
      [
        { opacity: 0, transform: 'translateY(-10px)' },
        { opacity: 1, offset: 0.1 },
        { opacity: 1, offset: 0.85 },
        { opacity: 0 },
      ],
      { duration: 1850 },
    )
  }
  tutorial()
}
setInterval(() => {
  if (utcDay() !== lastDay) {
    lastDay = utcDay()
    if (rollover(p)) save()
    S.redraw = true
  }
}, 1500)
