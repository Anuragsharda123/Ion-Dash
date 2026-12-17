import { S } from '../core/State.js'
const bosses =
  'Helios Tempest Quake Vesper Talon Prism Comet Warden Mirage Titan Hydra Nova Eclipse Kraken Cyclone Bastion Vortex Phantom Ember Leviathan Aurora Goliath Glitch Reaper Inferno Zenith Nemesis Ragnarok Singularity Omega'.split(
    ' ',
  )
const units =
  'Skipper Wisp Beetle Kite Scout Orb Jackal Moth Crab Harpy Viper Spark Prowler Raven Stag Hornet Ghost Spore Raptor Shrike Scarab Dragonfly Lynx Meteor Strider Phoenix Rhino Wyvern Specter Pulsar'.split(
    ' ',
  )
const guns = {
  I: 'RIFLE',
  S: 'SPREAD',
  M: 'MACHINE',
  L: 'LASER',
  F: 'FIREBALL',
  B: 'BARRIER',
  R: 'RAPID',
  A: 'SCREEN CLEAR',
  '+': 'REPAIR',
}
const kits = 'S S S M SM M MS F FS FM SF MF L LS LM LF SM FL MS SL FM ML FS LM SF ML LF SM FL LS'.split(
  ' ',
)
const debut = { 1: 'S', 4: 'M', 8: 'F', 13: 'L' }
const skins = ['ION', 'EMBER', 'MINT', 'NOVA', 'SOL'],
  colors = ['#32bcdc', '#ff6a42', '#6bf6a9', '#c695ff', '#ffda61'],
  prices = [0, 40, 80, 120, 200]
const worlds = [
  'Neon City',
  'Cyber Jungle',
  'Desert Outpost',
  'Frozen Peaks',
  'Magma Works',
  'Abyss Lab',
  'Alien Grove',
  'Orbital Station',
  'Dark Dimension',
  'Omega Fortress',
]
const palettes = [
  '392268 f45177 ffba5f 783674 412961 211b49',
  '042441 08685f bcea78 348578 145157 102539',
  '742e61 f36c46 ffd47c db7050 974354 522b48',
  '232464 4a96cc bcfcff 76b8dc 4984bd 274076',
  '400e40 d53b3f ff903b 8f3137 602238 291834',
  '07123c 075f8d 20cabb 147787 094565 0e2444',
  '2c175b 884daa f3a0cf 8d57ab 562f89 261d56',
  '050828 232269 8856cc 573791 34295e 151637',
  '100820 60176b f13068 72204e 47193f 1f1134',
  '110f21 702641 ef654c 802e42 421e36 19152c',
].map((a) => a.split(' ').map((x) => '#' + x))
function biome() {
  return (Math.floor(((S.mode === 'title' ? S.choice : S.stage) || 1) - 1) / 3) | 0
}

export { bosses, units, guns, kits, debut, skins, colors, prices, worlds, palettes, biome }
