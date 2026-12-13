// match.js — rounds, timer, hit resolution, effects, HUD
'use strict';
const POW_WORDS = ['POW!', 'BAM!', 'WHAM!', 'KAPOW!', 'SMASH!', 'BONK!', 'THWACK!', 'ZOK!'];

class Match {
  // cfg: {defs:[d1,d2], stage, mode, diff, level, roundsToWin, time, ai:[bool,bool], onEnd(winnerIdx)}
  constructor(cfg) {
    this.cfg = cfg;
    const dk = DIFF[cfg.diff] || DIFF.normal;
    const L = cfg.level || 0;
    this.f = cfg.defs.map((d, i) => {
      const isAI = cfg.ai[i];
      const o = isAI ? { hpMul: dk.hp * (1 + L * 0.035) * (d.boss ? 1 : 1), dmgMul: dk.dmg * (1 + L * 0.03) } : { hpMul: 1, dmgMul: 1 };
      return new Fighter(d, i, o);
    });
    this.ai = cfg.ai.map((a, i) => a ? new AI(this.f[i], this.f[1 - i], cfg.diff, L) : null);
    this.round = 1; this.wins = [0, 0]; this.projs = []; this.fx = [];
    this.shakeAmt = 0; this.freeze = 0; this.flashName = null; this.frame = 0;
    this.slow = 0; this.combo = [0, 0]; this.comboShow = [0, 0];
    this.startRound();
  }
  startRound() {
    this.f.forEach(f => f.resetRound());
    this.projs = []; this.phase = 'intro'; this.pt = 0;
    this.timer = this.cfg.time > 0 ? this.cfg.time * 60 : Infinity;
    this.banner = null; this.roundWinner = -1; this.perfect = false;
  }
  opponentOf(f) { return this.f[0] === f ? this.f[1] : this.f[0]; }

  // ---------- effects ----------
  shake(a) { this.shakeAmt = Math.max(this.shakeAmt, a); }
  dust(x, y, n = 5) { for (let i = 0; i < n; i++) this.fx.push({ k: 'dust', x: x + rnd(-20, 20), y: GROUND - 4, vx: rnd(-2, 2), vy: rnd(-2, -0.5), r: rnd(6, 12), life: 24, t: 0 }); }
  ring(x, y, col) { this.fx.push({ k: 'ring', x, y, col, life: 18, t: 0, r: 10 }); }
  puff(x, y, kind) {
    const cols = { fire: ['#ff6a00', '#ffb703', '#fff3b0'], wind: ['#e9f5db', '#b7e4c7'], quake: ['#8d6e63', '#bcaaa4'], zap: ['#7df9ff', '#ffe066'], water: ['#48cae4', '#ade8f4'], hex: ['#c77dff', '#ffd60a'], steel: ['#dee2e6', '#adb5bd'], sound: ['#ff006e', '#ffbe0b'], ice: ['#a2d2ff', '#fff'] }[kind] || ['#fff'];
    this.fx.push({ k: 'puff', x: x + rnd(-6, 6), y: y + rnd(-6, 6), col: pick(cols), vx: rnd(-1, 1), vy: rnd(-1.5, 0), r: rnd(6, 12), life: 20, t: 0 });
  }
  debris(x, y, col) { for (let i = 0; i < 3; i++) this.fx.push({ k: 'rock', x: x + rnd(-20, 20), y: y - 4, vx: rnd(-3, 3), vy: rnd(-8, -3), r: rnd(3, 6), col, life: 30, t: 0 }); }
  spark(x, y, power, col = '#fff6a5') {
    const n = 6 + power * 4;
    for (let i = 0; i < n; i++) { const a = rnd(TAU), s = rnd(4, 9) * (0.7 + power * 0.3); this.fx.push({ k: 'spark', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 14 + power * 3, t: 0, col }); }
    this.fx.push({ k: 'burst', x, y, life: 10, t: 0, r: 26 + power * 14, col });
  }
  text(x, y, s, col = '#ffe066', size = 46) { this.fx.push({ k: 'text', x, y, s, col, size, life: 40, t: 0, rot: rnd(-0.25, 0.25) }); }
  explode(x, y, kind) {
    const col = { anchor: '#ade8f4', meatball: '#ff6a00', meteor: '#ff6a00' }[kind] || '#fff';
    this.spark(x, y, 2, col); this.debris(x, GROUND, '#8d6e63'); Sound.sfx.explode(); this.shake(kind === 'meteor' ? 8 : 5);
    for (let i = 0; i < 6; i++) this.puff(x, y, kind === 'anchor' ? 'water' : 'fire');
  }
  superFlash(f, name) {
    this.freeze = Math.max(this.freeze, 22);
    this.flashName = { name, side: f.side, t: 0, x: f.x, y: GROUND + f.y - f.def.height * 0.6, col: f.side ? '#4cc9f0' : '#ff6b6b' };
    Sound.sfx.super();
  }
  spawnProj(f, o) {
    const base = { x: f.x + f.facing * 60, y: GROUND + f.y + (o.y || -100), vx: f.facing * (o.spd || 0), vy: o.vy || 0 };
    if (o.x !== undefined) { base.x = o.x; base.y = o.wy !== undefined ? o.wy : GROUND + o.y; base.vx = o.vx || 0; base.vy = o.vy || 0; }
    if (o.both) {
      this.projs.push(new Proj(f, Object.assign({}, o, base, { x: f.x + 50, vx: o.spd })));
      this.projs.push(new Proj(f, Object.assign({}, o, base, { x: f.x - 50, vx: -o.spd })));
    } else if (o.count) {
      for (let i = 0; i < o.count; i++) this.projs.push(new Proj(f, Object.assign({}, o, base, { vx: f.facing * o.spds[i], vy: o.vy - i * 0.6 })));
    } else this.projs.push(new Proj(f, Object.assign({}, o, base)));
  }

  // ---------- main update ----------
  inputFor(i) {
    if (this.ai[i]) return this.ai[i].input(this);
    return Input.state[i];
  }
  update() {
    this.frame++;
    if (this.banner) this.banner.t++;
    this.updateFx();
    if (this.shakeAmt > 0) this.shakeAmt *= 0.86, this.shakeAmt < 0.3 && (this.shakeAmt = 0);
    if (this.flashName) this.flashName.t++;
    if (this.freeze > 0) { this.freeze--; return; }
    if (this.slow > 0) { this.slow--; if (this.slow % 3 !== 0) return; }
    this.pt++;
    const [a, b] = this.f;
    const idle = { held: {}, pressed: {} };

    if (this.phase === 'intro') {
      if (this.pt === 20) { this.banner = { s: 'ROUND ' + this.round, t: 0 }; Sound.sfx.countdown(); Sound.announce(this.isFinal() ? 'Final round' : 'Round ' + this.round); }
      if (this.pt === 95) { this.banner = { s: 'FIGHT!', t: 0, big: true }; Sound.sfx.fight(); Sound.announce('Fight!'); }
      if (this.pt === 120) { this.phase = 'fight'; this.f.forEach(f => f.setState('idle')); }
      this.f.forEach(f => f.update(idle, this.opponentOf(f), this));
      return;
    }
    if (this.phase === 'fight') {
      const ia = this.inputFor(0), ib = this.inputFor(1);
      a.update(ia, b, this); b.update(ib, a, this);
      this.push();
      this.checkHits();
      this.updateProjs();
      if (this.timer !== Infinity) this.timer--;
      if (a.hp <= 0 || b.hp <= 0) this.endRound('ko');
      else if (this.timer <= 0) this.endRound('time');
      for (let i = 0; i < 2; i++) { const c = this.f[1 - i].comboTaken; if (c >= 2) { this.combo[i] = c; this.comboShow[i] = 70; } if (this.comboShow[i] > 0) this.comboShow[i]--; this.f[i].stats.maxCombo = Math.max(this.f[i].stats.maxCombo, this.combo[i]); }
      return;
    }
    if (this.phase === 'ko') {
      this.f.forEach(f => f.update(idle, this.opponentOf(f), this));
      this.updateProjs();
      if (this.pt > 70) {
        const w = this.roundWinner;
        this.f.forEach((f, i) => {
          if (w === -1) { if (f.grounded && f.state !== 'down') f.setState('lose'); }
          else if (i === w) { if (f.grounded) { f.setState('win'); f.vx = 0; Sound.sfx.voice(f.def.voice, 'win'); } }
          else if (f.state !== 'down' || f.hp > 0) { f.setState('lose'); f.vx = 0; Sound.sfx.voice(f.def.voice, 'lose'); }
          else { f.setState('lose'); }
        });
        this.phase = 'roundEnd'; this.pt = 0;
        const msg = w === -1 ? 'DRAW' : (this.perfect ? 'PERFECT!' : this.f[w].def.name + ' WINS');
        this.banner = { s: msg, t: 0, small: w !== -1 && !this.perfect };
      }
      return;
    }
    if (this.phase === 'roundEnd') {
      const idle2 = { held: {}, pressed: {} };
      this.f.forEach((f, i) => {
        if (f.state === 'win' || f.state === 'lose') { f.t++; f.age++; f.vx *= 0.8; f.x = clamp(f.x + f.vx, WALL_L, WALL_R); if (f.y < 0) { f.vy += GRAV; f.y = Math.min(0, f.y + f.vy); } }
        else {
          f.update(idle2, this.opponentOf(f), this);
          if (f.grounded && (f.neutral() || f.state === 'land' || f.state === 'down' || f.state === 'getup')) { f.setState(i === this.roundWinner ? 'win' : 'lose'); f.vx = 0; }
        }
      });
      if (this.pt === 190) {
        const need = this.cfg.roundsToWin;
        if (this.wins[0] >= need || this.wins[1] >= need) {
          this.phase = 'over';
          const w = this.wins[0] >= need && this.wins[1] >= need ? (this.f[0].hp >= this.f[1].hp ? 0 : 1) : (this.wins[0] >= need ? 0 : 1);
          this.cfg.onEnd(w, this);
        } else { this.round++; this.startRound(); }
      }
    }
  }
  isFinal() { const n = this.cfg.roundsToWin; return this.wins[0] === n - 1 && this.wins[1] === n - 1; }
  endRound(how) {
    const [a, b] = this.f;
    let w;
    if (how === 'ko') { w = a.hp <= 0 && b.hp <= 0 ? -1 : (a.hp <= 0 ? 1 : 0); this.banner = { s: 'K.O.!', t: 0, big: true }; Sound.sfx.ko(); Sound.announce('K O!'); this.slow = 70; this.shake(14); }
    else { const ra = a.hp / a.maxHp, rb = b.hp / b.maxHp; w = Math.abs(ra - rb) < 0.001 ? -1 : (ra > rb ? 0 : 1); this.banner = { s: 'TIME!', t: 0, big: true }; Sound.sfx.ko(); }
    this.roundWinner = w;
    if (w !== -1) { this.wins[w]++; this.perfect = this.f[w].hp >= this.f[w].maxHp; }
    else if (this.round >= 9) { this.wins[0]++; this.wins[1]++; }
    this.phase = 'ko'; this.pt = 0; this.projs = [];
  }
  push() {
    const [a, b] = this.f;
    const pass = f => f.state === 'dodge' && (f.def.dodge === 'roll' || f.def.dodge === 'teleport' || f.def.dodge === 'slide');
    if (pass(a) || pass(b) || a.state === 'down' || b.state === 'down') return;
    const minD = (a.def.hurtW + b.def.hurtW) * 0.42;
    const dx = b.x - a.x, dy = Math.abs(a.y - b.y);
    if (Math.abs(dx) < minD && dy < Math.min(a.def.height, b.def.height) * 0.8) {
      const o = (minD - Math.abs(dx)) / 2, s = dx >= 0 ? 1 : -1;
      a.x -= s * o; b.x += s * o;
      if (a.x < WALL_L) { b.x += WALL_L - a.x; a.x = WALL_L; } if (b.x < WALL_L) { a.x += WALL_L - b.x; b.x = WALL_L; }
      if (a.x > WALL_R) { b.x -= a.x - WALL_R; a.x = WALL_R; } if (b.x > WALL_R) { a.x -= b.x - WALL_R; b.x = WALL_R; }
    }
  }
  overlap(r1, r2) { return r1 && r2 && r1[0] < r2[0] + r2[2] && r1[0] + r1[2] > r2[0] && r1[1] < r2[1] + r2[3] && r1[1] + r1[3] > r2[1]; }
  checkHits() {
    for (const f of this.f) {
      const hb = f.hitbox(); if (!hb) continue;
      const o = this.opponentOf(f), hu = o.hurtbox();
      if (!this.overlap(hb, hu)) continue;
      const m = f.move;
      let dmg = m.dmg, kb = m.kb, kbY = m.kbY || 0, launch = m.launch;
      if (f.mname === 'light' && f.chain === 2) { dmg *= 1.25; kb = 6; kbY = 4; }
      const res = o.takeHit(f, { dmg, kb, kbY, hs: m.hs, launch, proj: false }, f.x);
      if (res === 'miss') continue;
      f.hitDone = true; f.hitConfirm = true;
      const hx = (Math.max(hb[0], hu[0]) + Math.min(hb[0] + hb[2], hu[0] + hu[2])) / 2;
      const hy = (Math.max(hb[1], hu[1]) + Math.min(hb[1] + hb[3], hu[1] + hu[3])) / 2;
      this.applyResult(res, f, o, hx, hy, f.mname, m);
      if (m.type === 'rush' && res !== 'armor') { f.t = m.st + m.ac; f.vx = -f.facing * 3; }
    }
  }
  applyResult(res, att, def, x, y, mname, m) {
    const power = mname === 'special' ? 3 : mname === 'heavy' ? 2 : mname === 'air' ? 1.5 : 1;
    if (res === 'hit' || res === 'armor') {
      att.stats.hits++;
      const col = m && m.elec ? '#7df9ff' : att.side ? '#bde0fe' : '#fff6a5';
      this.spark(x, y, power, col);
      Sound.sfx.hit(power);
      this.freeze = Math.max(this.freeze, power >= 2 ? 8 : 4);
      if (power >= 2) { this.shake(power * 3.5); this.text(x, y - 40, att.def.id === 'gustavo' ? 'BONK!' : att.def.id === 'dj' ? 'BOOM!' : pick(POW_WORDS)); }
      if (m && m.elec) for (let i = 0; i < 4; i++) this.puff(x, y, 'zap');
    } else if (res === 'block' || res === 'zap') {
      Sound.sfx.block(); this.ring(x, y, '#9bf6ff'); this.freeze = Math.max(this.freeze, 3);
      if (res === 'zap') { att.takeHit(def, { dmg: 18, kb: 4, hs: 16 }, def.x); for (let i = 0; i < 6; i++) this.puff(x, y, 'zap'); Sound.sfx.spec('zap'); this.text(x, y - 40, 'ZAP!', '#7df9ff', 36); }
      if (def.def.guard === 'armor') this.text(x, y - 30, 'CLANG!', '#dee2e6', 30);
    } else if (res === 'parry') {
      Sound.sfx.parry(); this.ring(x, y, '#ffffff'); this.ring(x, y, '#a2d2ff');
      att.setState('parried'); att.move = null; att.vx = -att.facing * 4;
      this.text(x, y - 40, 'PARRY!', '#a2d2ff', 42); this.freeze = 10;
      def.meter = Math.min(100, def.meter + 10);
    }
  }
  updateProjs() {
    for (const p of this.projs) {
      p.update(this);
      if (p.dead || !p.active) continue;
      const o = this.opponentOf(p.owner);
      if (p.kind === 'quake' && o.y < -24) continue;
      const hu = o.hurtbox();
      if (this.overlap(p.box(), hu)) {
        const last = p.hits <= 1;
        const res = o.takeHit(p.owner, { dmg: p.dmg, kb: p.kb, kbY: last && p.launchLast ? 9 : p.kbY, hs: p.hs, launch: p.launch || (last && p.launchLast), proj: true }, p.x - (p.vx || 0) * 3);
        if (res === 'miss') continue;
        if (res === 'reflect') {
          p.owner = o; p.vx = -p.vx; p.dir = -p.dir; p.life = Math.max(p.life, 80); if (p.homing) p.vy = 0;
          this.text(p.x, p.y - 40, 'REFLECT!', '#c77dff', 36); Sound.sfx.parry(); this.ring(p.x, p.y, '#c77dff');
          continue;
        }
        this.applyResult(res, p.owner, o, p.x, p.y, 'special', null);
        p.hits--; p.hitCd = p.gap || 999;
        if (p.hits <= 0) { p.dead = true; if (p.kind !== 'spike' && p.kind !== 'wave') this.explodeSmall(p); }
      }
    }
    // projectile clashes
    for (let i = 0; i < this.projs.length; i++) for (let j = i + 1; j < this.projs.length; j++) {
      const p = this.projs[i], q = this.projs[j];
      if (p.dead || q.dead || p.owner === q.owner || p.delay > 0 || q.delay > 0) continue;
      if (['spike', 'quake', 'meteor'].includes(p.kind) || ['spike', 'quake', 'meteor'].includes(q.kind)) continue;
      if (this.overlap(p.box(), q.box())) { p.dead = q.dead = true; this.spark((p.x + q.x) / 2, (p.y + q.y) / 2, 2, '#fff'); Sound.sfx.explode(); }
    }
    this.projs = this.projs.filter(p => !p.dead);
  }
  explodeSmall(p) { this.spark(p.x, p.y, 1, '#fff'); }
  updateFx() {
    for (const e of this.fx) {
      e.t++;
      if (e.vx !== undefined) { e.x += e.vx; e.y += e.vy; }
      if (e.k === 'spark') { e.vx *= 0.88; e.vy *= 0.88; }
      if (e.k === 'rock') e.vy += 0.5;
      if (e.k === 'dust' || e.k === 'puff') e.r += 0.4;
    }
    this.fx = this.fx.filter(e => e.t < e.life);
  }

  // ---------- drawing ----------
  draw(ctx) {
    ctx.save();
    if (this.shakeAmt > 0) ctx.translate(rnd(-this.shakeAmt, this.shakeAmt), rnd(-this.shakeAmt, this.shakeAmt));
    Stages.draw(ctx, this.cfg.stage, this.frame);
    const superOn = this.flashName && this.flashName.t < 26;
    if (superOn) { ctx.fillStyle = 'rgba(10,0,30,' + (0.55 * Math.min(1, (26 - this.flashName.t) / 8)) + ')'; ctx.fillRect(-20, -20, W + 40, H + 40); }
    // shadows
    for (const f of this.f) { const s = clamp(1 + f.y / 300, 0.4, 1); ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.beginPath(); ctx.ellipse(f.x, GROUND + 2, f.def.hurtW * 0.75 * s, 9 * s, 0, 0, TAU); ctx.fill(); }
    const order = this.f.slice().sort((p, q) => (p.state === 'attack') - (q.state === 'attack'));
    for (const f of order) this.drawFighter(ctx, f);
    for (const p of this.projs) this.drawProj(ctx, p);
    this.drawFx(ctx);
    if (superOn) {
      const fn = this.flashName, k = Math.min(1, fn.t / 6);
      ctx.save(); ctx.globalAlpha = 0.8; ctx.strokeStyle = fn.col; ctx.lineWidth = 4;
      for (let i = 0; i < 14; i++) { const a = i * TAU / 14 + fn.t * 0.05; ctx.beginPath(); ctx.moveTo(fn.x + Math.cos(a) * 60, fn.y + Math.sin(a) * 60); ctx.lineTo(fn.x + Math.cos(a) * (120 + fn.t * 6), fn.y + Math.sin(a) * (120 + fn.t * 6)); ctx.stroke(); }
      ctx.restore();
      const bx = fn.side ? W - 40 - 420 * k : -380 + 420 * k;
      ctx.save(); ctx.fillStyle = fn.col; ctx.beginPath(); ctx.moveTo(bx, 250); ctx.lineTo(bx + 380, 250); ctx.lineTo(bx + 360, 310); ctx.lineTo(bx - 20, 310); ctx.fill(); ctx.restore();
      txt(ctx, fn.name, bx + 180, 281, { size: 40, color: '#fff' });
    }
    ctx.restore();
    this.drawHud(ctx);
    this.drawBanner(ctx);
  }
  drawFighter(ctx, f) {
    const p = Pose.get(f);
    let alpha = f.alpha;
    if (f.state === 'getup' || (f.invuln > 0 && f.state !== 'down')) alpha = 0.55 + 0.45 * (Math.floor(f.age / 3) % 2);
    if (f.def.boss && f.hp < f.maxHp * 0.5 && f.hp > 0) { ctx.save(); ctx.globalAlpha = 0.35 + Math.sin(f.age * 0.2) * 0.15; ctx.fillStyle = '#ff3b3b'; ctx.beginPath(); ctx.ellipse(f.x, GROUND + f.y - f.def.height * 0.5, f.def.hurtW * 1.1, f.def.height * 0.62, 0, 0, TAU); ctx.fill(); ctx.restore(); }
    if (f.state === 'attack' && f.move && f.mname === 'special' && f.t >= f.move.st && f.t < f.move.st + f.move.ac) { ctx.save(); ctx.globalAlpha = 0.3; ctx.fillStyle = f.side ? '#4cc9f0' : '#ff6b6b'; ctx.beginPath(); ctx.ellipse(f.x, GROUND + f.y - f.def.height * 0.5, f.def.hurtW, f.def.height * 0.6, 0, 0, TAU); ctx.fill(); ctx.restore(); }
    const noW = f.state === 'attack' && f.move && f.move.noWeapon && f.t >= f.move.st;
    Art.fighter(ctx, f.def, f.x, GROUND + f.y, f.facing, p, { flash: f.flashT > 3, alpha, t: f.age, noWeapon: noW, scale: GS });
    if (f.state === 'block' || f.state === 'blockstun') {
      const g = f.def.guard, col = { armor: '#dee2e6', zap: '#7df9ff', reflect: '#c77dff', parry: f.blockT <= 10 ? '#ffffff' : '#9bf6ff' }[g] || '#9bf6ff';
      ctx.save(); ctx.globalAlpha = 0.35 + (f.state === 'blockstun' ? 0.3 : 0); ctx.strokeStyle = col; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(f.x + f.facing * f.def.hurtW * 0.4, GROUND + f.y - f.def.height * 0.55, f.def.height * 0.48, -Math.PI / 2.6, Math.PI / 2.6); if (f.facing < 0) { ctx.beginPath(); ctx.arc(f.x + f.facing * f.def.hurtW * 0.4, GROUND + f.y - f.def.height * 0.55, f.def.height * 0.48, Math.PI - Math.PI / 2.6, Math.PI + Math.PI / 2.6); } ctx.stroke();
      ctx.restore();
    }
    if (f.state === 'dodge' && f.def.dodge === 'teleport' && f.t > 3 && f.t < 18) { ctx.save(); ctx.globalAlpha = 0.6; for (let i = 0; i < 6; i++) Art.star(ctx, f.x + rnd(-40, 40), GROUND + f.y - rnd(20, f.def.height), 6, f.def.id === 'luna' ? '#c77dff' : '#e9f5db'); ctx.restore(); }
    if (Game.debug) { ctx.strokeStyle = 'lime'; const h = f.hurtbox(); if (h) ctx.strokeRect(...h); const b = f.hitbox(); ctx.strokeStyle = 'red'; if (b) ctx.strokeRect(...b); }
  }
  drawProj(ctx, p) {
    if (p.delay > 0) { if (p.kind === 'meteor') { ctx.fillStyle = 'rgba(255,60,0,0.35)'; ctx.beginPath(); ctx.ellipse(p.x, GROUND, 40, 8, 0, 0, TAU); ctx.fill(); } return; }
    const t = p.t; ctx.save(); ctx.translate(p.x, p.y);
    switch (p.kind) {
      case 'tornado': {
        ctx.globalAlpha = 0.85;
        for (let i = 0; i < 6; i++) { const y = -p.h / 2 + i * p.h / 6, w = 14 + i * 6, off = Math.sin(t * 0.5 + i) * 6; ctx.strokeStyle = i % 2 ? '#e9f5db' : '#b7e4c7'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(off, y + p.h / 12, w, 7, 0, 0, TAU); ctx.stroke(); }
        break;
      }
      case 'quake': { ctx.fillStyle = '#8d6e63'; for (let i = 0; i < 4; i++) { const h = 20 + ((i * 7 + t) % 4) * 8; ctx.beginPath(); ctx.moveTo(-30 + i * 16, p.h / 2); ctx.lineTo(-22 + i * 16, p.h / 2 - h); ctx.lineTo(-14 + i * 16, p.h / 2); ctx.fill(); } ctx.strokeStyle = '#ffe066'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, p.h / 2, 30 + (t % 10) * 2, Math.PI, 0); ctx.stroke(); break; }
      case 'orb': { ctx.shadowColor = '#7df9ff'; ctx.shadowBlur = 25; Art.circ(ctx, 0, 0, p.w * 0.38 + Math.sin(t * 0.5) * 3, '#caf0f8', 3); ctx.strokeStyle = '#7df9ff'; ctx.lineWidth = 3; for (let i = 0; i < 5; i++) { const a = rnd(TAU); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 20, Math.sin(a) * 20); ctx.lineTo(Math.cos(a + 0.3) * 38, Math.sin(a + 0.3) * 38); ctx.stroke(); } break; }
      case 'anchor': { ctx.rotate(t * 0.3 * p.dir); Art.weapon(ctx, 'anchor', 0, -30, 0, 0.9); break; }
      case 'meatball': { ctx.shadowColor = '#ff6a00'; ctx.shadowBlur = 18; Art.circ(ctx, 0, 0, 16, '#8b4513'); ctx.fillStyle = '#ffb703'; ctx.beginPath(); ctx.moveTo(-14, -6); ctx.quadraticCurveTo(-8 - (p.vx > 0 ? 18 : -18), -26, 0, -16); ctx.quadraticCurveTo(8, -24, 14, -6); ctx.fill(); break; }
      case 'hex': { ctx.shadowColor = '#c77dff'; ctx.shadowBlur = 24; ctx.rotate(t * 0.2); Art.star(ctx, 0, 0, 22, '#c77dff'); Art.circ(ctx, 0, 0, 8, '#ffd60a', 2); break; }
      case 'wave': { ctx.globalAlpha = 0.8; for (let i = 0; i < 4; i++) { ctx.strokeStyle = i % 2 ? '#ff006e' : '#ffbe0b'; ctx.lineWidth = 7; ctx.beginPath(); const off = ((t * 2 + i * 12) % 40) * p.dir; ctx.arc(-p.dir * 40 + off, 0, 60 + i * 8, p.dir > 0 ? -0.9 : Math.PI - 0.9, p.dir > 0 ? 0.9 : Math.PI + 0.9); ctx.stroke(); } Art.star(ctx, 0, -30 + Math.sin(t * 0.3) * 20, 8, '#fff'); break; }
      case 'spike': { const k = p.t < 4 ? p.t / 4 : p.t > 18 ? Math.max(0, 1 - (p.t - 18) / 8) : 1; ctx.translate(0, p.h / 2); ctx.scale(1, k); Art.poly(ctx, [[-30, 0], [-12, -p.h * 0.7], [0, -p.h], [12, -p.h * 0.6], [30, 0]], '#a2d2ff', 3); Art.poly(ctx, [[-8, 0], [0, -p.h * 0.8], [8, 0]], '#ffffff', 0); break; }
      case 'meteor': { ctx.shadowColor = '#ff6a00'; ctx.shadowBlur = 30; ctx.fillStyle = '#ffb703'; ctx.beginPath(); ctx.moveTo(-24, 0); ctx.lineTo(0, -70); ctx.lineTo(24, 0); ctx.fill(); Art.circ(ctx, 0, 0, 26, '#6a040f'); ctx.fillStyle = '#ff6a00'; ctx.beginPath(); ctx.arc(-6, -6, 8, 0, TAU); ctx.fill(); break; }
    }
    ctx.restore();
  }
  drawFx(ctx) {
    for (const e of this.fx) {
      const k = e.t / e.life;
      ctx.save(); ctx.globalAlpha = 1 - k;
      if (e.k === 'spark') { ctx.strokeStyle = e.col; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.lineTo(e.x - e.vx * 2.5, e.y - e.vy * 2.5); ctx.stroke(); }
      else if (e.k === 'burst') { ctx.globalAlpha = 1 - k; Art.star(ctx, e.x, e.y, e.r * (0.6 + k), e.col); }
      else if (e.k === 'ring') { ctx.strokeStyle = e.col; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(e.x, e.y, e.r + k * 50, 0, TAU); ctx.stroke(); }
      else if (e.k === 'dust') { ctx.fillStyle = 'rgba(230,220,200,0.8)'; ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, TAU); ctx.fill(); }
      else if (e.k === 'puff') { ctx.fillStyle = e.col; ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, TAU); ctx.fill(); }
      else if (e.k === 'rock') { ctx.fillStyle = e.col; ctx.fillRect(e.x, e.y, e.r, e.r); }
      else if (e.k === 'text') {
        ctx.globalAlpha = 1;
        const s = e.t < 6 ? 0.5 + e.t / 6 * 0.7 : 1.2 - Math.min(0.2, (e.t - 6) / 30);
        ctx.translate(e.x, e.y - e.t * 0.6); ctx.rotate(e.rot); ctx.scale(s, s);
        if (e.t > 30) ctx.globalAlpha = 1 - (e.t - 30) / 10;
        Art.star(ctx, 0, 0, e.size * 1.1, '#ff006e');
        txt(ctx, e.s, 0, 2, { size: e.size, color: e.col });
      }
      ctx.restore();
    }
  }
  drawHud(ctx) {
    const [a, b] = this.f;
    this.drawBar(ctx, a, 0); this.drawBar(ctx, b, 1);
    // timer
    ctx.save(); ctx.fillStyle = '#1a1022'; ctx.beginPath(); ctx.arc(W / 2, 54, 46, 0, TAU); ctx.fill(); ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 5; ctx.stroke(); ctx.restore();
    const tm = this.timer === Infinity ? '∞' : Math.max(0, Math.ceil(this.timer / 60));
    txt(ctx, String(tm), W / 2, 56, { size: 52, color: this.timer < 600 && this.timer !== Infinity && Math.floor(this.frame / 15) % 2 ? '#ff4d4d' : '#ffd166' });
    // combos
    for (let i = 0; i < 2; i++) if (this.comboShow[i] > 0 && this.combo[i] >= 2) {
      const x = i ? W - 120 : 120, al = Math.min(1, this.comboShow[i] / 15);
      txt(ctx, this.combo[i] + ' HITS', x, 250, { size: 54, color: i ? '#4cc9f0' : '#ff6b6b', alpha: al });
      txt(ctx, 'COMBO!', x, 296, { size: 32, color: '#ffe066', alpha: al });
    }
    // stage label
    const lbl = (this.cfg.mode === 'story' ? 'STAGE ' + (this.cfg.level + 1) + '  ·  ' + DIFF[this.cfg.diff].name + '  ·  ' : '') + STAGES.find(s => s.id === this.cfg.stage).name;
    txt(ctx, lbl, W / 2, 112, { size: 20, color: '#fff', font: FONT_B });
  }
  drawBar(ctx, f, side) {
    const x0 = side ? W / 2 + 60 : 30, w = 530, y = 26, h = 34;
    const dirX = (x, ww) => side ? x : W - x - ww; // mirror helper for P1 bar filling toward center
    ctx.save();
    // frame
    ctx.fillStyle = '#1a1022'; rrect(ctx, x0 - 6, y - 6, w + 12, h + 12, 10); ctx.fill();
    ctx.fillStyle = '#3d0b1a'; ctx.fillRect(x0, y, w, h);
    const trail = f.hpTrail / f.maxHp, hp = f.hp / f.maxHp;
    const fillFrom = (frac, col) => { const ww = w * frac; ctx.fillStyle = col; if (side) ctx.fillRect(x0, y, ww, h); else ctx.fillRect(x0 + w - ww, y, ww, h); };
    fillFrom(trail, '#ff4d4d');
    const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, hp > 0.3 ? '#ffe066' : '#ff9f1c'); g.addColorStop(1, hp > 0.3 ? '#f4a300' : '#e85d04');
    fillFrom(hp, g);
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(x0, y + 3, w, 6);
    ctx.restore();
    // portrait
    const px = side ? W - 52 : 52;
    ctx.save(); ctx.fillStyle = side ? '#4cc9f0' : '#ff6b6b'; ctx.beginPath(); ctx.arc(px, 112, 40, 0, TAU); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#1a1022'; ctx.stroke();
    ctx.beginPath(); ctx.arc(px, 112, 37, 0, TAU); ctx.clip();
    ctx.translate(px, 116); if (side) ctx.scale(-1, 1);
    Art.portrait(ctx, f.def, 0, 0, 26, f.hp <= 0 ? 'ko' : f.flashT > 0 ? 'hurt' : 'norm', f.age);
    ctx.restore();
    const nameX = side ? W - 100 : 100;
    txt(ctx, f.def.name, nameX, 90, { size: 28, align: side ? 'right' : 'left', color: '#fff' });
    const who = this.cfg.ai[side] ? 'CPU' : 'P' + (side + 1);
    txt(ctx, who, nameX, 122, { size: 22, align: side ? 'right' : 'left', color: side ? '#4cc9f0' : '#ff6b6b' });
    // round pips
    for (let i = 0; i < this.cfg.roundsToWin; i++) {
      const cx = side ? W / 2 + 80 + i * 30 : W / 2 - 80 - i * 30;
      ctx.beginPath(); ctx.arc(cx, 84, 10, 0, TAU); ctx.fillStyle = i < this.wins[side] ? '#ffd166' : '#2b2d42'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#1a1022'; ctx.stroke();
    }
    // meter
    const mw = 300, mx = side ? W - 30 - mw : 30, my = H - 46, cost = f.def.boss ? 30 : SPECIAL_COST;
    ctx.fillStyle = '#1a1022'; rrect(ctx, mx - 5, my - 5, mw + 10, 30, 8); ctx.fill();
    const ready = f.meter >= cost;
    const mg = ctx.createLinearGradient(mx, 0, mx + mw, 0); mg.addColorStop(0, '#3a86ff'); mg.addColorStop(1, '#c77dff');
    ctx.fillStyle = mg; const mf = mw * f.meter / 100; if (side) ctx.fillRect(mx + mw - mf, my, mf, 20); else ctx.fillRect(mx, my, mf, 20);
    ctx.fillStyle = '#1a1022'; for (let k = cost; k < 100; k += cost) { const xx = side ? mx + mw - mw * k / 100 : mx + mw * k / 100; ctx.fillRect(xx - 2, my, 4, 20); }
    txt(ctx, ready ? 'SPECIAL READY!' : 'SPECIAL', side ? mx + mw : mx, my - 16, { size: 20, align: side ? 'right' : 'left', color: ready ? (Math.floor(this.frame / 10) % 2 ? '#ffe066' : '#fff') : '#adb5bd' });
  }
  drawBanner(ctx) {
    const b = this.banner; if (!b) return;
    if (b.t > (b.s === 'FIGHT!' ? 45 : 75) && !(this.phase === 'roundEnd' || this.phase === 'over')) return;
    const k = Math.min(1, b.t / 10), s = b.big ? 110 : b.small ? 60 : 84;
    ctx.save(); ctx.globalAlpha = 0.85 * k; ctx.fillStyle = '#1a1022'; ctx.fillRect(0, H / 2 - s * 0.75, W, s * 1.5); ctx.restore();
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(0.6 + 0.4 * k + (b.big ? Math.max(0, 0.3 - b.t * 0.02) : 0), 0.6 + 0.4 * k); txt(ctx, b.s, 0, 4, { size: s, color: b.s === 'K.O.!' ? '#ff4d4d' : '#ffe066' }); ctx.restore();
  }
}
