// Decks are [left, top, pickup, behavior]. Patrols are [anchor, chassis].
export const missions = {
  1: {
    name: 'Neon Awakening',
    end: 3140,
    flags: [1120, 2320],
    hp: 15,
    pits: [
      [315, 68],
      [1450, 77],
      [2050, 85],
    ],
    decks: [
      [445, 213, 'S'],
      [655, 157, '$'],
      [960, 211],
      [1250, 202, '+'],
      [1580, 218],
      [1745, 150, 'B'],
      [1960, 205],
      [2200, 213, '+'],
    ],
    coins: [
      [111, 265],
      [207, 265],
      [348, 172],
      [485, 265],
      [910, 265],
      [1465, 170],
      [1860, 265],
      [2100, 176],
      [2450, 265],
    ],
    patrols: [
      [825, 0],
      [1050, 0],
      [1340, 0],
      [1695, 1],
      [1880, 0],
      [2190, 0],
      [2440, 1],
    ],
  },
  2: {
    name: 'Rooftop Rush',
    end: 3850,
    flags: [1610, 3040],
    hp: 20,
    pits: [
      [620, 96],
      [1220, 106],
      [1950, 96],
      [2730, 110],
    ],
    decks: [
      [172, 212, 'S'],
      [396, 154, '$', 'slide'],
      [650, 166, 'B'],
      [945, 218],
      [1160, 157, '$', 'slide'],
      [1440, 210, '+'],
      [1710, 207],
      [1920, 140, '$', 'slide'],
      [2170, 169, 'A'],
      [2480, 216],
      [2690, 156, '$', 'slide'],
      [2950, 206, '+'],
    ],
    coins: [111, 460, 825, 1090, 1535, 1870, 2400, 2900],
    patrols: [
      [560, 0],
      [830, 1],
      [1010, 0],
      [1350, 1],
      [1510, 0],
      [1810, 1],
      [2120, 0],
      [2330, 1],
      [2420, 0],
      [2680, 0],
      [3000, 1],
    ],
  },
  3: {
    name: 'Laser District',
    end: 3980,
    flags: [1600, 3170],
    hp: 23,
    pits: [
      [1290, 83],
      [2440, 96],
    ],
    beams: [515, 1110, 1850, 2210, 2870],
    decks: [
      [158, 215, 'S'],
      [720, 185, 'R'],
      [950, 211],
      [1370, 208, '+'],
      [1640, 165, 'B'],
      [1980, 210, '$'],
      [2400, 160, 'A', 'slide'],
      [2610, 202],
      [3010, 216, '+'],
    ],
    coins: [111, 410, 670, 1220, 1760, 2090, 2710, 3050],
    patrols: [
      [835, 2],
      [970, 0],
      [1430, 1],
      [1520, 2],
      [1975, 0],
      [2110, 1],
      [2500, 2],
      [2690, 0],
      [3010, 2],
      [3170, 1],
    ],
  },
  4: {
    name: 'Skyfall',
    end: 4320,
    flags: [1770, 3510],
    hp: 27,
    pits: [
      [570, 105],
      [1100, 115],
      [1550, 100],
      [2210, 112],
      [2630, 110],
      [3190, 120],
    ],
    decks: [
      [150, 215, 'M'],
      [365, 162, '$', 'fall'],
      [555, 206, '$', 'fall'],
      [805, 144, 'B'],
      [1050, 212, '$', 'fall'],
      [1260, 150, '$', 'fall'],
      [1510, 207, '+', 'fall'],
      [1940, 215],
      [2155, 160, '$', 'fall'],
      [2400, 212, '$', 'fall'],
      [2630, 154, 'A', 'fall'],
      [2920, 210],
      [3160, 179, '$', 'fall'],
      [3390, 216, '+'],
    ],
    coins: [111, 455, 775, 1020, 1400, 1870, 2080, 2520, 2950],
    patrols: [
      [490, 1],
      [785, 3],
      [970, 0],
      [1290, 3],
      [1460, 1],
      [1720, 0],
      [1930, 3],
      [2160, 1],
      [2390, 0],
      [2590, 3],
      [2790, 1],
      [3020, 0],
      [3280, 3],
      [3510, 1],
    ],
  },
  5: {
    name: 'Reactor Core',
    end: 4170,
    flags: [1580, 3360],
    hp: 30,
    armor: 10,
    pits: [
      [845, 100],
      [1970, 112],
      [2900, 114],
    ],
    beams: [565, 1380, 2430, 3200],
    decks: [
      [190, 208, 'M'],
      [765, 206, 'R', 'slide'],
      [1020, 148, '$'],
      [1170, 216, '+'],
      [1680, 201, 'S'],
      [1920, 157, '$', 'fall'],
      [2200, 208, 'B'],
      [2600, 214],
      [2850, 160, 'A', 'slide'],
      [3040, 211, '$'],
      [3310, 217, '+'],
    ],
    coins: [111, 472, 705, 1100, 1510, 1870, 2310, 2570, 3110],
    patrols: [
      [425, 4],
      [745, 2],
      [1010, 3],
      [1150, 0],
      [1500, 4],
      [1780, 1],
      [1850, 2],
      [2190, 0],
      [2320, 4],
      [2610, 1],
      [2800, 2],
      [2990, 4],
      [3140, 0],
      [3350, 3],
    ],
  },
}

export function buildMission(world, mission, attack) {
  world.end = mission.end
  world.maxHP = mission.hp
  world.checkpoints = [...mission.flags]
  world.pits = mission.pits
  world.notice = mission.name.toUpperCase()
  world.beams = (mission.beams || []).map((x, i) => ({ x, offset: i * 67, phase: 0 }))
  for (const [x, y, id, kind] of mission.decks) {
    const deck = [x, y]
    world.ledges.push(deck)
    if (id) world.loot.push({ x: x + 70, y: y - 19, id })
    if (kind)
      world.platforms.push({ deck, kind, x, y, item: id ? world.loot.at(-1) : null, timer: 0 })
  }
  for (const pos of mission.coins) {
    const [x, y] = Array.isArray(pos) ? pos : [pos, 265]
    world.loot.push({ x, y, id: '$' })
  }
  for (const [i, [x, type]] of mission.patrols.entries())
    world.en.push({
      base: x,
      x,
      y: 262,
      type,
      h: 2,
      cd: attack(i % 2) + [0, 80, 43, 30, 20, 10][world.stage],
      round: 0,
    })
}

export function updatePlatforms(world) {
  const p = world.p
  for (const a of world.platforms) {
    const [x, y] = a.deck
    const riding = p.ground && p.y === y && p.x >= x - 6 && p.x <= x + 146
    if (a.kind === 'slide') {
      a.deck[0] = a.x + Math.sin(world.clock * 0.025 + a.x) * 48
      if (riding) p.x += a.deck[0] - x
    } else {
      if (riding && !a.timer) a.timer = 1
      if (a.timer && ++a.timer >= 180) a.timer = 0
      a.deck[1] = a.timer > 38 ? a.y + Math.min(260, (a.timer - 38) ** 2 * 0.45) : a.y
    }
    if (a.item) {
      a.item.x = a.deck[0] + 70
      a.item.y = a.deck[1] - 19
    }
  }
  for (const beam of world.beams) beam.phase = (world.clock + beam.offset) % 180
}
