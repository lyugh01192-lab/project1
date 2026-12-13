// fighter.js — fighter state machine, physics, attacks, defence, projectiles
'use strict';
const GRAV = 0.82;
const SPECIAL_COST = 40;
const WALL_L = 50, WALL_R = W - 50;

class Fighter {
  constructor(def, side, o = {}) {
    this.def = def; this.side = side; this.o = o;
    this.maxHp = Math.round(def.stats.hp * (o.hpMul || 1));
    this.meter = 0;
    this.resetRound();
  }
  resetRound() {
    this.x = this.side ? 860 : 420; this.y = 0; this.vx = 0; this.vy = 0;
    this.facing = this.side ? -1 : 1;
    this.hp = this.maxHp; this.hpTrail = this.maxHp;
    this.state = 'intro'; this.t = 0; this.age = Math.floor(Math.random() * 100);
    this.buf = { light: 0, heavy: 0, special: 0, up: 0, dodge: 0 };
    this.move = null; this.mname = ''; this.anim = 'jab'; this.chain = 0;
    this.hitDone = false; this.hitConfirm = false; this.comboTaken = 0; this.juggle = 0;
    this.stunLen = 0; this.invuln = 0; this.dodgeCd = 0; this.dodgeLen = 20; this.airUsed = false; this.djUsed = false;
    this.flashT = 0; this.blockT = 0; this.walkDir = 0; this.alpha = 1; this.spToggle = false;
    this.stats = this.stats || { hits: 0, maxCombo: 0, specials: 0, blocks: 0 };
  }
  get grounded() { return this.y >= 0; }
  get air() { return this.y < 0; }
  neutral() { return this.state === 'idle' || this.state === 'walk'; }
  faceOpp(opp) { if (Math.abs(opp.x - this.x) > 4) this.facing = opp.x > this.x ? 1 : -1; }
  setState(s) { this.state = s; this.t = 0; }

  hurtbox() {
    if (this.state === 'down' || this.state === 'lose' || this.state === 'win') return null;
    const d = this.def, h = this.state === 'dodge' && d.dodge === 'slide' ? d.height * 0.45 : d.height;
    return [this.x - d.hurtW / 2, GROUND + this.y - h, d.hurtW, h];
  }
  hitbox() {
    const m = this.move;
    if (!m || !m.hb || this.hitDone) return null;
    const active = this.t >= m.st && this.t < m.st + m.ac;
    if (!active) return null;
    const [cx, cy, w, h] = m.hb;
    return [this.x + this.facing * cx - w / 2, GROUND + this.y + cy - h / 2, w, h];
  }
  dodgeInv() {
    const t = this.t, d = this.def.dodge;
    if (d === 'roll') return t >= 2 && t <= 20;
    if (d === 'teleport') return t >= 1 && t <= 20;
    if (d === 'slide') return t >= 2 && t <= 16;
    return t >= 1 && t <= 13;
  }

  startMove(name, M) {
    let m = this.def.moves[name];
    if (name === 'special') {
      if (this.def.moves.special2) { this.spToggle = !this.spToggle; if (!this.spToggle) m = this.def.moves.special2; }
      this.meter -= this.def.boss ? 30 : SPECIAL_COST;
      this.stats.specials++;
      M.superFlash(this, m.name);
      Sound.sfx.voice(this.def.voice, 'special');
    } else Sound.sfx.voice(this.def.voice, name === 'heavy' ? 'heavy' : 'atk');
    if (name !== 'light') this.chain = 0;
    this.move = m; this.mname = name; this.anim = m.anim;
    if (name === 'light' && this.chain % 2 === 1 && m.anim === 'jab') this.anim = 'jab2';
    this.state = 'attack'; this.t = 0; this.hitDone = false; this.hitConfirm = false;
    this.buf.light = this.buf.heavy = this.buf.special = 0;
  }
  startDodge(opp) {
    const d = this.def.dodge;
    this.setState('dodge'); this.dodgeCd = 42; this.buf.dodge = 0;
    this.dodgeLen = { roll: 26, backstep: 18, teleport: 26, slide: 24, moonwalk: 22 }[d] || 20;
    Sound.sfx.dodge();
  }

  update(inp, opp, M) {
    this.age++; this.t++;
    if (this.flashT > 0) this.flashT--;
    if (this.dodgeCd > 0) this.dodgeCd--;
    if (this.invuln > 0) this.invuln--;
    if (this.hpTrail > this.hp) this.hpTrail = Math.max(this.hp, this.hpTrail - this.maxHp * 0.006); else this.hpTrail = this.hp;
    for (const a of ['light', 'heavy', 'special', 'up', 'dodge']) {
      if (inp.pressed[a]) this.buf[a] = 9; else if (this.buf[a] > 0) this.buf[a]--;
    }
    const held = inp.held, dirIn = (held.right ? 1 : 0) - (held.left ? 1 : 0);
    const st = this.state;
    const cost = this.def.boss ? 30 : SPECIAL_COST;

    if (st === 'idle' || st === 'walk') {
      this.comboTaken = 0; this.juggle = 0;
      this.faceOpp(opp);
      if (this.buf.special && this.meter >= cost) this.startMove('special', M);
      else if (this.buf.heavy) this.startMove('heavy', M);
      else if (this.buf.light) { this.chain = 0; this.startMove('light', M); }
      else if (this.buf.dodge && this.dodgeCd === 0) this.startDodge(opp);
      else if (held.down) { this.setState('block'); this.blockT = 0; }
      else if (this.buf.up) {
        this.buf.up = 0; this.vy = -this.def.stats.jump; this.vx = dirIn * this.def.stats.spd * 1.05; this.y = -1;
        this.setState('jump'); Sound.sfx.jump(); M.dust(this.x, 0);
      } else if (dirIn) {
        this.vx = dirIn * this.def.stats.spd * (dirIn === this.facing ? 1 : 0.78);
        if (st !== 'walk') this.setState('walk');
        this.walkDir = dirIn;
      } else { if (st !== 'idle') this.setState('idle'); this.vx *= 0.5; }
    } else if (st === 'jump') {
      this.comboTaken = 0;
      if (dirIn) this.vx = clamp(this.vx + dirIn * 0.4, -this.def.stats.spd * 1.1, this.def.stats.spd * 1.1);
      if ((this.buf.light || this.buf.heavy) && !this.airUsed) { this.airUsed = true; this.startMove('air', M); }
      else if (this.buf.up && this.def.stats.dj && !this.djUsed && this.t > 6) {
        this.djUsed = true; this.buf.up = 0; this.vy = -this.def.stats.jump * 0.85; this.vx = dirIn * this.def.stats.spd; Sound.sfx.jump(); M.ring(this.x, GROUND + this.y, '#e9f5db');
      }
    } else if (st === 'attack') {
      this.updateAttack(inp, opp, M);
    } else if (st === 'block') {
      this.blockT++; this.faceOpp(opp); this.vx *= 0.6;
      if (!held.down) this.setState('idle');
      else if (this.buf.dodge && this.dodgeCd === 0) this.startDodge(opp);
    } else if (st === 'blockstun') {
      this.blockT++;
      if (this.t >= this.stunLen) { if (held.down) this.state = 'block'; else this.setState('idle'); }
    } else if (st === 'hitstun') {
      if (this.t >= this.stunLen) { if (this.grounded) this.setState('idle'); else this.setState('jump'); }
    } else if (st === 'down') {
      this.vx *= 0.8;
      if (this.hp > 0 && this.t >= 38) { this.setState('getup'); this.invuln = 22; }
    } else if (st === 'getup') {
      if (this.t >= 20) { this.setState('idle'); this.juggle = 0; this.comboTaken = 0; }
    } else if (st === 'dodge') {
      this.updateDodge(opp);
    } else if (st === 'land') {
      if (this.t >= 7) this.setState('idle');
    } else if (st === 'parried') {
      this.vx *= 0.8;
      if (this.t >= 32) this.setState('idle');
    }

    // physics
    const wasAir = this.y < 0;
    if (this.y < 0 || this.vy < 0) this.vy += GRAV;
    if (this.state === 'win' && this.def.win === 'backflip') { /* pose handles motion */ }
    this.x += this.vx; this.y += this.vy;
    if (this.y >= 0) {
      this.y = 0;
      if (wasAir) this.onLand(M);
      this.vy = 0;
      if (this.state !== 'walk' && !(this.state === 'attack' && this.move && this.move.type === 'rush') && this.state !== 'dodge') this.vx *= 0.78;
    }
    if (this.x < WALL_L) { this.x = WALL_L; if (this.state === 'fall' || this.state === 'hitstun') this.vx = Math.abs(this.vx) * 0.3; }
    if (this.x > WALL_R) { this.x = WALL_R; if (this.state === 'fall' || this.state === 'hitstun') this.vx = -Math.abs(this.vx) * 0.3; }
  }

  onLand(M) {
    this.airUsed = false; this.djUsed = false;
    const st = this.state;
    if (st === 'jump') { this.setState('land'); Sound.sfx.land(); M.dust(this.x, 0); }
    else if (st === 'attack') {
      if (this.mname === 'air') { this.setState('land'); this.move = null; M.dust(this.x, 0); }
      else if (this.move && this.move.type === 'rise') { this.setState('land'); this.move = null; }
    } else if (st === 'fall') {
      this.setState('down'); this.vx *= 0.4; M.dust(this.x, 0, 8); M.shake(4); Sound.sfx.land();
    } else if (st === 'hitstun') { if (this.t >= this.stunLen) this.setState('idle'); }
  }

  updateAttack(inp, opp, M) {
    const m = this.move, t = this.t;
    if (t === m.st) {
      Sound.sfx.whoosh(this.mname === 'heavy' ? 0.7 : 1);
      if (m.lunge) this.vx += this.facing * m.lunge;
      if (m.snd) Sound.sfx.spec(m.snd);
      if (m.shake) M.shake(m.shake);
      if (m.type === 'rise') { this.vy = m.rise; this.vx = this.facing * m.fwd; this.y = -1; }
      if (m.type === 'proj') M.spawnProj(this, m.proj);
      if (m.type === 'spikes') for (let i = 0; i < m.count; i++) M.spawnProj(this, Object.assign({}, m.proj, { x: this.x + this.facing * (m.start + i * m.gap), y: -m.proj.h / 2, vx: 0, delay: i * m.delay, spd: 0 }));
      if (m.type === 'meteor') { const offs = shuffle([-220, -110, 0, 110, 220]); offs.forEach((o, i) => M.spawnProj(this, Object.assign({}, m.proj, { x: clamp(opp.x + o, 80, W - 80), wy: -40, vx: rnd(-1, 1), vy: 9, delay: i * 9, spd: 0 }))); }
    }
    if (m.type === 'rush' && t >= m.st && t < m.st + m.ac) {
      this.vx = this.facing * m.spd;
      if (t % 3 === 0) M.puff(this.x - this.facing * 30, GROUND - 40, this.def.fx);
    }
    if (m.type === 'rise' && t >= m.st && t < m.st + m.ac && t % 2 === 0) M.puff(this.x + this.facing * 20, GROUND + this.y - this.def.height * 0.7, this.def.fx);
    if (this.mname === 'air' && m.dive && t >= m.st && t < m.st + m.ac) { this.vy = Math.max(this.vy, 7); this.vx = this.facing * 6; }
    if (m.type === 'rush' && this.x <= WALL_L + 1 || m.type === 'rush' && this.x >= WALL_R - 1) { if (t >= m.st && t < m.st + m.ac) this.t = m.st + m.ac; }

    // combo cancels
    if (this.hitConfirm && t > m.st) {
      const cost = this.def.boss ? 30 : SPECIAL_COST;
      if ((this.mname === 'light' || this.mname === 'heavy') && this.buf.special && this.meter >= cost) { this.startMove('special', M); return; }
      if (this.mname === 'light' && this.buf.heavy) { this.startMove('heavy', M); return; }
      if (this.mname === 'light' && this.buf.light && this.chain < 2) { this.chain++; this.startMove('light', M); return; }
    }
    if (t >= m.st + m.ac + m.rc) {
      this.move = null;
      this.setState(this.air ? 'jump' : 'idle');
    }
  }

  updateDodge(opp) {
    const d = this.def.dodge, t = this.t;
    this.alpha = 1;
    if (d === 'roll') { this.vx = t < 20 ? this.facing * 7.5 : this.vx * 0.7; }
    else if (d === 'backstep') { this.vx = -this.facing * Math.max(0, 10 - t * 0.55); }
    else if (d === 'moonwalk') { this.vx = -this.facing * (t < 16 ? 7 : 2); }
    else if (d === 'slide') { this.vx = this.facing * Math.max(0, 10 - t * 0.35); }
    else if (d === 'teleport') {
      this.vx = 0;
      if (t >= 6 && t < 16) this.alpha = 0.1;
      if (t === 11) {
        const side = Math.sign(opp.x - this.x) || 1;
        let nx = opp.x + side * 95;
        if (nx < WALL_L + 10 || nx > WALL_R - 10) nx = opp.x - side * 95;
        this.x = clamp(nx, WALL_L, WALL_R); this.faceOpp(opp);
      }
    }
    if (t >= this.dodgeLen) { this.alpha = 1; this.setState('idle'); }
  }

  // returns 'miss' | 'hit' | 'block' | 'parry' | 'reflect' | 'zap' | 'armor'
  takeHit(att, h, srcX) {
    const st = this.state;
    if (this.invuln > 0 || st === 'down' || st === 'getup' || st === 'win' || st === 'lose' || st === 'intro') return 'miss';
    if (st === 'dodge' && this.dodgeInv()) return 'miss';
    if (st === 'fall' && this.juggle >= 3) return 'miss';
    const toSrc = Math.sign(srcX - this.x) || -this.facing;
    const blocking = (st === 'block' || st === 'blockstun') && this.grounded && this.facing === toSrc;
    const g = this.def.guard;
    if (blocking) {
      this.stats.blocks++;
      if (g === 'parry' && this.blockT <= 10 && !h.proj) return 'parry';
      if (g === 'reflect' && h.proj) { this.blockT = 0; return 'reflect'; }
      const chip = g === 'armor' ? 0 : h.dmg * 0.12;
      this.hp = Math.max(1, this.hp - chip);
      this.state = 'blockstun'; this.t = 0; this.stunLen = Math.round(h.hs * 0.6);
      this.vx = -toSrc * h.kb * 0.8 * (g === 'armor' ? 0.35 : 1);
      this.meter = Math.min(100, this.meter + 4);
      return g === 'zap' && !h.proj ? 'zap' : 'block';
    }
    if (st === 'attack' && this.move && this.move.armor && this.t >= this.move.st - 2 && this.t < this.move.st + this.move.ac) {
      this.hp = Math.max(1, this.hp - h.dmg * 0.4); this.flashT = 6; return 'armor';
    }
    this.comboTaken++;
    const scale = Math.max(0.4, 1 - 0.1 * (this.comboTaken - 1));
    const dmg = h.dmg * scale * this.def.stats.def * (att.o.dmgMul || 1);
    this.hp = Math.max(0, this.hp - dmg); this.flashT = 6;
    const dir = -toSrc;
    this.move = null;
    if (this.hp <= 0) { this.state = 'fall'; this.t = 0; this.vy = -13; this.vx = dir * 7; this.y = Math.min(this.y, -1); }
    else if (h.launch || this.air) { this.state = 'fall'; this.t = 0; this.vy = -(h.kbY || 7); this.vx = dir * h.kb; this.y = Math.min(this.y, -1); this.juggle++; }
    else { this.state = 'hitstun'; this.t = 0; this.stunLen = h.hs; this.vx = dir * h.kb; if (h.kbY) { this.vy = -h.kbY * 0.4; this.y = -1; } }
    this.meter = Math.min(100, this.meter + dmg * 0.05);
    att.meter = Math.min(100, att.meter + dmg * 0.09);
    Sound.sfx.voice(this.def.voice, 'hurt');
    return 'hit';
  }
}

class Proj {
  constructor(owner, o) {
    Object.assign(this, o);
    this.owner = owner; this.t = 0; this.dead = false; this.hitCd = 0;
    this.hits = o.hits || 1; this.delay = o.delay || 0;
    this.dir = owner.facing;
  }
  get active() {
    if (this.delay > 0) return false;
    if (this.kind === 'spike') return this.t >= 4 && this.t <= 18;
    return this.hitCd <= 0;
  }
  box() { return [this.x - this.w / 2, this.y - this.h / 2, this.w, this.h]; }
  update(M) {
    if (this.delay > 0) { this.delay--; if (this.delay === 0 && this.kind === 'spike') { Sound.sfx.spec('ice'); M.debris(this.x, GROUND, '#a2d2ff'); } return; }
    this.t++;
    if (this.hitCd > 0) this.hitCd--;
    if (this.homing) {
      const tg = M.opponentOf(this.owner);
      const ty = GROUND + tg.y - tg.def.height * 0.55, tx = tg.x;
      const ang = Math.atan2(ty - this.y, tx - this.x), cur = Math.atan2(this.vy, this.vx);
      let d = ang - cur; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU;
      if (this.t < 70 && Math.abs(d) < 2.2) {
        const na = cur + clamp(d, -this.homing * 0.12, this.homing * 0.12), sp = Math.hypot(this.vx, this.vy);
        this.vx = Math.cos(na) * sp; this.vy = Math.sin(na) * sp;
      }
    }
    if (this.grav) this.vy += this.grav;
    this.x += this.vx || 0; this.y += this.vy || 0;
    if (this.kind === 'quake' && this.t % 4 === 0) M.debris(this.x, GROUND, '#8d6e63');
    if (this.kind === 'meteor' && this.t % 2 === 0) M.puff(this.x, this.y - 20, 'fire');
    if (this.dieOnGround && this.y + this.h / 2 >= GROUND) { this.dead = true; M.explode(this.x, GROUND - 20, this.kind); }
    if (--this.life <= 0) this.dead = true;
    if (this.x < -100 || this.x > W + 100) this.dead = true;
  }
}
