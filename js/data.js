// data.js — the 11 original fighters, the stage-10 boss, and the 10 stages
'use strict';

// Hitbox helpers: [forward center x, center y (negative = up), w, h], computed from body size
const BOX = {
  punch: (b, r) => [b.arm * 0.8 + 14 + r * 0.6, -(b.leg + b.torso * 0.8), b.arm * 0.6 + 30 + r, 44],
  high: (b, r) => [b.arm * 0.45 + 16 + r * 0.5, -(b.leg + b.torso + b.head * 0.8), b.arm * 0.6 + 34 + r, b.torso * 0.9 + b.head * 2],
  kick: (b, r) => [b.leg * 0.85 + 6 + r * 0.6, -(b.leg * 0.95), b.leg * 0.6 + 34 + r, 50],
  low: (b, r) => [b.leg * 0.95 + 10 + r * 0.6, -26, b.leg * 0.7 + 40 + r, 44],
  body: (b, r) => [b.tw * 0.5 + 24 + r * 0.5, -(b.leg + b.torso * 0.45), b.tw * 0.7 + 34 + r, b.torso + 30],
  air: (b, r) => [b.arm * 0.45 + 22 + r * 0.6, -(b.leg * 0.4), b.arm * 0.6 + 40 + r, b.leg + 30],
  swing: (b, r) => [b.arm * 0.6 + 26 + r * 0.6, -(b.leg + b.torso * 0.75), b.arm * 0.7 + 40 + r, b.torso + 50]
};

const CHARS = [
  {
    id: 'rocco', name: 'ROCCO FLINT', title: 'The Rumble Rocket', style: 'Street Boxer',
    desc: 'A loud-mouthed boxer with rocket fists. Fast jabs, crushing hooks and a flaming uppercut.',
    quote: "Ding ding! That's the bell for YOU!",
    body: { leg: 70, arm: 58, torso: 62, tw: 54, hw: 34, head: 27, limb: 16, hand: 15, belly: 0 },
    col: { skin: '#f1bd8f', top: '#e63946', bottom: '#1d3557', hand: '#d62828', shoe: '#f1faee', hair: '#5a3a22', acc: '#ffd166' },
    stats: { hp: 1000, spd: 4.8, jump: 17, def: 1.0 }, bars: [4, 4, 3, 2],
    voice: { base: 190, wave: 'square' },
    guard: 'parry', dodge: 'backstep', win: 'flex', lose: 'dizzy', fx: 'fire',
    moves: {
      light: { anim: 'jab', st: 4, ac: 3, rc: 8, dmg: 42, kb: 2.5, hs: 15, box: 'punch', reach: 0 },
      heavy: { anim: 'hook', st: 11, ac: 4, rc: 16, dmg: 95, kb: 7, kbY: 3, hs: 22, box: 'punch', reach: 12, lunge: 4 },
      air: { anim: 'airpunch', st: 6, ac: 10, rc: 6, dmg: 68, kb: 4, hs: 18, box: 'air', reach: 0 },
      special: { name: 'METEOR UPPERCUT', anim: 'uppercut', type: 'rise', st: 6, ac: 18, rc: 16, dmg: 150, kb: 4, kbY: 15, hs: 30, box: 'high', reach: 6, launch: true, rise: -15, fwd: 4, snd: 'fire' }
    }
  },
  {
    id: 'miko', name: 'MIKO GALE', title: 'Wind-Step Ninja', style: 'Wind Ninjutsu',
    desc: 'A tiny, lightning-quick ninja who can double jump and throws spinning tornadoes.',
    quote: 'Too slow! The wind waits for no one.',
    body: { leg: 60, arm: 46, torso: 48, tw: 40, hw: 28, head: 26, limb: 12, hand: 10, belly: 0 },
    col: { skin: '#ffd9b8', top: '#2a9d8f', bottom: '#264653', hand: '#ffd9b8', shoe: '#264653', hair: '#2b2d6e', acc: '#e9c46a' },
    stats: { hp: 900, spd: 6.0, jump: 18, def: 1.08, dj: true }, bars: [2, 5, 2, 3],
    voice: { base: 420, wave: 'triangle' },
    guard: 'normal', dodge: 'teleport', win: 'backflip', lose: 'kneel', fx: 'wind',
    moves: {
      light: { anim: 'kick', st: 4, ac: 3, rc: 7, dmg: 36, kb: 2.5, hs: 14, box: 'kick', reach: 0 },
      heavy: { anim: 'spinkick', st: 9, ac: 5, rc: 15, dmg: 82, kb: 7, kbY: 4, hs: 21, box: 'high', reach: 16, lunge: 3 },
      air: { anim: 'divekick', st: 5, ac: 12, rc: 6, dmg: 62, kb: 4, hs: 17, box: 'air', reach: 4, dive: true },
      special: { name: 'GALE SPIRAL', anim: 'cast', type: 'proj', st: 12, ac: 2, rc: 18, snd: 'wind', proj: { kind: 'tornado', spd: 8, w: 64, h: 120, dmg: 40, kb: 3, kbY: 6, hs: 16, life: 110, hits: 3, gap: 9, y: -62, launchLast: true } }
    }
  },
  {
    id: 'bruno', name: 'BIG BRUNO', title: 'The Timber Titan', style: 'Lumberjack Wrestling',
    desc: 'A gentle giant with an armored guard. Slow but every blow fells a tree.',
    quote: 'TIMBERRRR!',
    body: { leg: 76, arm: 70, torso: 84, tw: 86, hw: 54, head: 28, limb: 24, hand: 19, belly: 22 },
    col: { skin: '#e8a87c', top: '#c0392b', bottom: '#34495e', hand: '#e8a87c', shoe: '#5d4037', hair: '#b5532a', acc: '#222' },
    stats: { hp: 1250, spd: 3.3, jump: 15.5, def: 0.9 }, bars: [5, 1, 5, 3],
    voice: { base: 85, wave: 'sawtooth' },
    guard: 'armor', dodge: 'backstep', win: 'chestbeat', lose: 'timber', fx: 'quake',
    moves: {
      light: { anim: 'shove', st: 7, ac: 4, rc: 10, dmg: 55, kb: 4, hs: 16, box: 'punch', reach: 6 },
      heavy: { anim: 'smash', st: 17, ac: 5, rc: 20, dmg: 130, kb: 8, kbY: 9, hs: 26, box: 'swing', reach: 10, launch: true },
      air: { anim: 'splash', st: 8, ac: 14, rc: 8, dmg: 95, kb: 6, hs: 20, box: 'air', reach: 10 },
      special: { name: 'TIMBER QUAKE', anim: 'stomp', type: 'proj', st: 18, ac: 2, rc: 22, snd: 'quake', shake: 14, proj: { kind: 'quake', spd: 9, w: 70, h: 54, dmg: 120, kb: 6, kbY: 12, hs: 28, life: 75, both: true, ground: true, y: -27, launch: true } }
    }
  },
  {
    id: 'voltz', name: 'PROF. VOLTZ', title: 'The Mad Megawatt', style: 'Electro Science',
    desc: 'A lanky inventor whose shocking guard zaps attackers. Fires slow multi-hit Tesla orbs.',
    quote: 'Fascinating! Your defeat was 100% predictable.',
    body: { leg: 82, arm: 64, torso: 64, tw: 44, hw: 30, head: 24, limb: 10, hand: 11, belly: 0 },
    col: { skin: '#f5d0b0', top: '#f8f9fa', bottom: '#495057', hand: '#2ecc71', shoe: '#212529', hair: '#f8f9fa', acc: '#ffe066' },
    stats: { hp: 950, spd: 4.4, jump: 16.5, def: 1.0 }, bars: [3, 3, 3, 5],
    voice: { base: 260, wave: 'sawtooth' },
    guard: 'zap', dodge: 'backstep', win: 'laugh', lose: 'smoke', fx: 'zap',
    moves: {
      light: { anim: 'zap', st: 5, ac: 4, rc: 9, dmg: 40, kb: 2.5, hs: 15, box: 'punch', reach: 16, elec: true },
      heavy: { anim: 'kick', st: 11, ac: 5, rc: 16, dmg: 88, kb: 7, kbY: 3, hs: 22, box: 'kick', reach: 22 },
      air: { anim: 'divekick', st: 6, ac: 11, rc: 6, dmg: 64, kb: 4, hs: 17, box: 'air', reach: 10 },
      special: { name: 'TESLA ORB', anim: 'cast', type: 'proj', st: 14, ac: 2, rc: 18, snd: 'zap', proj: { kind: 'orb', spd: 4.2, w: 58, h: 58, dmg: 34, kb: 2, kbY: 0, hs: 15, life: 170, hits: 4, gap: 11, y: -118 } }
    }
  },
  {
    id: 'coral', name: 'CAPTAIN CORAL', title: 'Terror of the Tides', style: 'Anchor Fencing',
    desc: 'A swashbuckling pirate who swings a giant anchor with long reach and lobs it across the arena.',
    quote: 'Arr! Walk the plank, landlubber!',
    body: { leg: 70, arm: 58, torso: 60, tw: 46, hw: 34, head: 25, limb: 13, hand: 12, belly: 0 },
    col: { skin: '#d9a07a', top: '#1d4e89', bottom: '#f1e3c8', hand: '#3b2a20', shoe: '#3b2a20', hair: '#c0392b', acc: '#f4d35e' },
    stats: { hp: 1000, spd: 4.4, jump: 16.5, def: 1.0 }, bars: [4, 3, 3, 4],
    voice: { base: 240, wave: 'square' },
    guard: 'normal', dodge: 'roll', win: 'salute', lose: 'flat', fx: 'water', weapon: 'anchor',
    moves: {
      light: { anim: 'swing', st: 6, ac: 4, rc: 10, dmg: 46, kb: 3, hs: 15, box: 'swing', reach: 26 },
      heavy: { anim: 'bigswing', st: 14, ac: 5, rc: 18, dmg: 105, kb: 9, kbY: 5, hs: 24, box: 'swing', reach: 44 },
      air: { anim: 'plunge', st: 7, ac: 11, rc: 7, dmg: 78, kb: 5, hs: 19, box: 'air', reach: 14 },
      special: { name: 'ANCHOR TOSS', anim: 'throw', type: 'proj', st: 13, ac: 2, rc: 20, snd: 'anchor', noWeapon: true, proj: { kind: 'anchor', spd: 9, vy: -13, grav: 0.6, w: 54, h: 54, dmg: 130, kb: 7, kbY: 10, hs: 26, life: 100, y: -150, launch: true, dieOnGround: true } }
    }
  },
  {
    id: 'pip', name: 'PIP SPROCKET', title: 'Pint-Sized Mechanic', style: 'Wrench Fu',
    desc: 'A tiny gearhead with a huge wrench and a rocket backpack. Hard to hit, rockets across the screen.',
    quote: 'Needs more boost!',
    body: { leg: 38, arm: 38, torso: 38, tw: 40, hw: 30, head: 32, limb: 12, hand: 11, belly: 4 },
    col: { skin: '#ffcfa0', top: '#f77f00', bottom: '#f77f00', hand: '#ffcfa0', shoe: '#3d405b', hair: '#6b4226', acc: '#81b29a' },
    stats: { hp: 880, spd: 5.4, jump: 16, def: 1.1 }, bars: [3, 4, 2, 3],
    voice: { base: 520, wave: 'square' },
    guard: 'normal', dodge: 'slide', win: 'cheer', lose: 'sparks', fx: 'fire', weapon: 'wrench',
    moves: {
      light: { anim: 'poke', st: 4, ac: 3, rc: 8, dmg: 38, kb: 2.5, hs: 14, box: 'punch', reach: 34 },
      heavy: { anim: 'smash', st: 12, ac: 5, rc: 16, dmg: 92, kb: 6, kbY: 6, hs: 22, box: 'swing', reach: 30 },
      air: { anim: 'airswing', st: 5, ac: 11, rc: 6, dmg: 62, kb: 4, hs: 17, box: 'air', reach: 16 },
      special: { name: 'ROCKET RUSH', anim: 'rush', type: 'rush', st: 10, ac: 24, rc: 18, spd: 15, dmg: 120, kb: 8, kbY: 10, hs: 28, box: 'body', reach: 10, launch: true, snd: 'rocket' }
    }
  },
  {
    id: 'gustavo', name: 'CHEF GUSTAVO', title: 'The Sizzling Saucier', style: 'Kitchen Combat',
    desc: 'A round, jolly chef. Bonks with a frying pan, belly-bumps hard, and flings flaming meatballs.',
    quote: 'Magnifico! You were... well done!',
    body: { leg: 50, arm: 50, torso: 64, tw: 62, hw: 44, head: 28, limb: 16, hand: 14, belly: 34 },
    col: { skin: '#f3c09b', top: '#ffffff', bottom: '#2b2d42', hand: '#ffffff', shoe: '#2b2d42', hair: '#2b2d42', acc: '#e63946' },
    stats: { hp: 1100, spd: 3.9, jump: 15.5, def: 0.95 }, bars: [4, 2, 4, 3],
    voice: { base: 150, wave: 'triangle' },
    guard: 'normal', dodge: 'roll', win: 'chefkiss', lose: 'flat', fx: 'fire', weapon: 'pan',
    moves: {
      light: { anim: 'swing', st: 6, ac: 4, rc: 9, dmg: 48, kb: 3, hs: 15, box: 'swing', reach: 18 },
      heavy: { anim: 'belly', st: 12, ac: 6, rc: 18, dmg: 100, kb: 11, kbY: 4, hs: 24, box: 'body', reach: 14, lunge: 6 },
      air: { anim: 'plunge', st: 6, ac: 11, rc: 7, dmg: 74, kb: 4, hs: 18, box: 'air', reach: 8 },
      special: { name: 'FLAMBE BARRAGE', anim: 'throw', type: 'proj', st: 12, ac: 2, rc: 20, snd: 'sizzle', proj: { kind: 'meatball', count: 3, spds: [6, 8.5, 11], vy: -11, grav: 0.55, w: 38, h: 38, dmg: 52, kb: 4, kbY: 7, hs: 18, life: 100, y: -140, dieOnGround: true } }
    }
  },
  {
    id: 'luna', name: 'LUNA HEX', title: 'Moonlit Witch', style: 'Hex Staff Magic',
    desc: 'A mischievous witch who teleports behind foes, reflects projectiles with her barrier and fires homing hexes.',
    quote: 'Hee hee! Did that sting?',
    body: { leg: 72, arm: 56, torso: 56, tw: 40, hw: 30, head: 24, limb: 11, hand: 10, belly: 0, skirt: true },
    col: { skin: '#e8d5f0', top: '#6a3d9a', bottom: '#4a2672', hand: '#e8d5f0', shoe: '#2d1b45', hair: '#d8dee9', acc: '#ffd60a' },
    stats: { hp: 920, spd: 4.6, jump: 17, def: 1.05 }, bars: [3, 4, 2, 5],
    voice: { base: 330, wave: 'sine' },
    guard: 'reflect', dodge: 'teleport', win: 'float', lose: 'kneel', fx: 'hex', weapon: 'staff',
    moves: {
      light: { anim: 'poke', st: 5, ac: 4, rc: 9, dmg: 40, kb: 3, hs: 15, box: 'punch', reach: 40 },
      heavy: { anim: 'sweep', st: 12, ac: 5, rc: 17, dmg: 88, kb: 5, kbY: 8, hs: 24, box: 'low', reach: 40, launch: true },
      air: { anim: 'airswing', st: 6, ac: 10, rc: 7, dmg: 62, kb: 4, hs: 17, box: 'air', reach: 18 },
      special: { name: 'HOMING HEX', anim: 'cast', type: 'proj', st: 13, ac: 2, rc: 18, snd: 'hex', proj: { kind: 'hex', spd: 7, w: 46, h: 46, dmg: 115, kb: 5, kbY: 8, hs: 24, life: 150, y: -125, homing: 0.28, launch: true } }
    }
  },
  {
    id: 'clank', name: 'SIR CLANK', title: 'The Rusty Paladin', style: 'Sword & Shield',
    desc: 'A very small knight in very big armor. His shield guard takes no chip damage and his charge cannot be stopped.',
    quote: 'For honor! ...and for snacks!',
    body: { leg: 36, arm: 46, torso: 50, tw: 58, hw: 40, head: 34, limb: 15, hand: 13, belly: 6 },
    col: { skin: '#f2c9a0', top: '#9aa5b1', bottom: '#7b8794', hand: '#9aa5b1', shoe: '#52606d', hair: '#e63946', acc: '#f7b801' },
    stats: { hp: 1150, spd: 3.7, jump: 15, def: 0.88 }, bars: [4, 2, 5, 3],
    voice: { base: 210, wave: 'square' },
    guard: 'armor', dodge: 'roll', win: 'swordup', lose: 'pile', fx: 'steel', weapon: 'sword', shield: true,
    moves: {
      light: { anim: 'poke', st: 5, ac: 3, rc: 9, dmg: 44, kb: 2.5, hs: 15, box: 'punch', reach: 38 },
      heavy: { anim: 'smash', st: 14, ac: 5, rc: 18, dmg: 112, kb: 7, kbY: 6, hs: 24, box: 'swing', reach: 36 },
      air: { anim: 'plunge', st: 7, ac: 12, rc: 7, dmg: 80, kb: 5, hs: 19, box: 'air', reach: 12 },
      special: { name: 'BULWARK CHARGE', anim: 'rush', type: 'rush', st: 9, ac: 26, rc: 18, spd: 11, dmg: 115, kb: 9, kbY: 8, hs: 26, box: 'body', reach: 14, launch: true, armor: true, snd: 'charge' }
    }
  },
  {
    id: 'dj', name: 'DJ BOOMBOX', title: 'Master of the Drop', style: 'Breakdance',
    desc: 'A tall, smooth-moving DJ. Moonwalks away from danger and fires a wall of bass that hits again and again.',
    quote: "Drop the beat... and you're dropped!",
    body: { leg: 84, arm: 62, torso: 62, tw: 46, hw: 30, head: 25, limb: 12, hand: 11, belly: 0 },
    col: { skin: '#8d5a3b', top: '#ffbe0b', bottom: '#3a86ff', hand: '#8d5a3b', shoe: '#ff006e', hair: '#111', acc: '#ff006e' },
    stats: { hp: 960, spd: 5.0, jump: 17, def: 1.0 }, bars: [3, 4, 3, 4],
    voice: { base: 140, wave: 'square' },
    guard: 'normal', dodge: 'moonwalk', win: 'dance', lose: 'flat', fx: 'sound',
    moves: {
      light: { anim: 'kick', st: 5, ac: 3, rc: 8, dmg: 40, kb: 2.5, hs: 14, box: 'kick', reach: 8 },
      heavy: { anim: 'sweep', st: 11, ac: 6, rc: 16, dmg: 86, kb: 5, kbY: 8, hs: 23, box: 'low', reach: 20, launch: true },
      air: { anim: 'divekick', st: 5, ac: 12, rc: 6, dmg: 66, kb: 4, hs: 17, box: 'air', reach: 12, dive: true },
      special: { name: 'BASS DROP', anim: 'cast', type: 'proj', st: 14, ac: 2, rc: 18, snd: 'bass', shake: 8, proj: { kind: 'wave', spd: 7, w: 72, h: 180, dmg: 34, kb: 3, kbY: 0, hs: 15, life: 110, hits: 4, gap: 9, y: -92 } }
    }
  },
  {
    id: 'yuki', name: 'YUKI FROST', title: 'Blizzard Brawler', style: 'Glacier Karate',
    desc: 'A parka-clad karate champ with ice gauntlets. Parries on block and erupts glacier spikes along the floor.',
    quote: 'Chill out. You lost.',
    body: { leg: 66, arm: 56, torso: 58, tw: 50, hw: 34, head: 27, limb: 14, hand: 16, belly: 0 },
    col: { skin: '#ffe0cc', top: '#4cc9f0', bottom: '#3a0ca3', hand: '#bde0fe', shoe: '#f1faee', hair: '#f8f9fa', acc: '#a2d2ff' },
    stats: { hp: 1000, spd: 4.7, jump: 16.5, def: 1.0 }, bars: [4, 3, 3, 4],
    voice: { base: 300, wave: 'triangle' },
    guard: 'parry', dodge: 'roll', win: 'spin', lose: 'frozen', fx: 'ice',
    moves: {
      light: { anim: 'jab', st: 4, ac: 3, rc: 8, dmg: 44, kb: 2.5, hs: 15, box: 'punch', reach: 4 },
      heavy: { anim: 'knee', st: 10, ac: 5, rc: 16, dmg: 92, kb: 5, kbY: 10, hs: 24, box: 'body', reach: 0, launch: true, lunge: 5 },
      air: { anim: 'groundpound', st: 7, ac: 12, rc: 7, dmg: 74, kb: 4, hs: 18, box: 'air', reach: 4 },
      special: { name: 'GLACIER SPIKES', anim: 'slam', type: 'spikes', st: 14, ac: 2, rc: 22, snd: 'ice', shake: 6, count: 4, start: 110, gap: 96, delay: 7, proj: { kind: 'spike', w: 62, h: 120, dmg: 48, kb: 3, kbY: 11, hs: 22, life: 26, launch: true } }
    }
  }
];

const BOSS = {
  id: 'gorvax', name: 'GORVAX', title: 'The Tyrant King', style: 'Tyranny', boss: true,
  desc: 'Self-crowned ruler of the Sky Throne. Rains meteors and charges like a runaway train.',
  quote: 'KNEEL BEFORE YOUR KING!',
  body: { leg: 88, arm: 80, torso: 98, tw: 108, hw: 62, head: 34, limb: 28, hand: 22, belly: 16 },
  col: { skin: '#7b5ea7', top: '#2b2d42', bottom: '#3d0e1f', hand: '#7b5ea7', shoe: '#1b1b1b', hair: '#ffd166', acc: '#ff3b3b' },
  stats: { hp: 1700, spd: 4.0, jump: 15, def: 0.85 }, bars: [5, 3, 5, 5],
  voice: { base: 70, wave: 'sawtooth' },
  guard: 'armor', dodge: 'teleport', win: 'roar', lose: 'crumble', fx: 'fire', weapon: 'mace',
  moves: {
    light: { anim: 'hook', st: 7, ac: 4, rc: 10, dmg: 60, kb: 4, hs: 16, box: 'punch', reach: 24 },
    heavy: { anim: 'smash', st: 15, ac: 6, rc: 18, dmg: 140, kb: 9, kbY: 8, hs: 26, box: 'swing', reach: 50, launch: true },
    air: { anim: 'groundpound', st: 8, ac: 14, rc: 8, dmg: 105, kb: 6, hs: 20, box: 'air', reach: 16 },
    special: { name: 'METEOR STORM', anim: 'cast', type: 'meteor', st: 16, ac: 2, rc: 22, snd: 'meteor', shake: 6, proj: { kind: 'meteor', w: 60, h: 60, dmg: 70, kb: 5, kbY: 8, hs: 22, life: 120, launch: true, dieOnGround: true } },
    special2: { name: 'TYRANT RUSH', anim: 'rush', type: 'rush', st: 12, ac: 28, rc: 20, spd: 14, dmg: 135, kb: 10, kbY: 10, hs: 28, box: 'body', reach: 20, launch: true, armor: true, snd: 'charge' }
  }
};

const STAGES = [
  { id: 'park', name: 'SUNNY PARK', sub: 'A warm afternoon among the oak trees', song: 's0' },
  { id: 'roof', name: 'DOWNTOWN ROOFTOP', sub: 'Sunset over the city skyline', song: 's1' },
  { id: 'beach', name: 'CORAL BEACH', sub: 'Palm trees, surf and grumpy crabs', song: 's2' },
  { id: 'bamboo', name: 'BAMBOO GROVE', sub: 'Mist, lanterns and falling leaves', song: 's3' },
  { id: 'neon', name: 'NEON ALLEY', sub: 'Rain-soaked streets that never sleep', song: 's4' },
  { id: 'lava', name: 'MAGMA CAVERNS', sub: 'Deep below the fire mountain', song: 's5' },
  { id: 'snow', name: 'FROSTPEAK SUMMIT', sub: 'Thin air under the northern lights', song: 's6' },
  { id: 'ship', name: 'STORMY GALLEON', sub: 'Lightning on the high seas', song: 's7' },
  { id: 'manor', name: 'HAUNTED MANOR', sub: 'Where the ghosts come to watch', song: 's8' },
  { id: 'throne', name: "TYRANT'S SKY THRONE", sub: 'The final battle above the clouds', song: 's9', boss: true }
];

// Prepare computed data (hitboxes, heights)
const GS = 1.15; // in-fight drawing scale (hitboxes are scaled to match)
function prepChar(c) {
  const b = c.body;
  c.height = (b.leg + b.torso + b.head * 2 + 4) * GS;
  c.hurtW = (Math.max(b.tw, b.hw + b.belly) * 0.55 + 16) * GS;
  for (const k in c.moves) {
    const m = c.moves[k];
    if (m.box) m.hb = BOX[m.box](b, m.reach || 0).map(v => v * GS);
  }
}
CHARS.forEach(prepChar); prepChar(BOSS);

const DIFF = {
  easy: { name: 'EASY', react: 30, aggr: 0.35, block: 0.15, combo: 0.15, special: 0.25, dodge: 0.03, antiAir: 0.1, dmg: 0.7, hp: 0.85, think: 22 },
  normal: { name: 'NORMAL', react: 15, aggr: 0.6, block: 0.45, combo: 0.5, special: 0.5, dodge: 0.12, antiAir: 0.4, dmg: 1.0, hp: 1.0, think: 12 },
  hard: { name: 'HARD', react: 6, aggr: 0.85, block: 0.75, combo: 0.9, special: 0.8, dodge: 0.3, antiAir: 0.8, dmg: 1.25, hp: 1.15, think: 6 }
};
