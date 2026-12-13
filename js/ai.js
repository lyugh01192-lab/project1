// ai.js — CPU opponent: reaction delay, spacing, blocking, dodging, anti-air and combo strings
'use strict';
class AI {
  constructor(me, opp, diffKey, level) {
    const d = DIFF[diffKey] || DIFF.normal;
    const L = clamp(level || 0, 0, 9) / 9; // stage progression 0..1
    this.me = me; this.opp = opp; this.boss = !!me.def.boss;
    const k = this.boss ? 0.15 : 0;
    this.p = {
      react: Math.max(3, Math.round(d.react * (1 - L * 0.4))),
      aggr: clamp(d.aggr + L * 0.15 + k, 0, 0.97), block: clamp(d.block + L * 0.15 + k, 0, 0.95),
      combo: clamp(d.combo + L * 0.15 + k, 0, 1), special: clamp(d.special + L * 0.1, 0, 1),
      dodge: clamp(d.dodge + L * 0.06, 0, 0.5), antiAir: clamp(d.antiAir + L * 0.2 + k, 0, 0.95),
      think: Math.max(3, Math.round(d.think * (1 - L * 0.35)))
    };
    this.hist = [];      // delayed view of the opponent
    this.queue = [];     // {at, act}
    this.f = 0; this.nextThink = 30;
    this.walk = 0; this.walkT = 0; this.blockT = 0; this.jumpReq = false;
    this.held = { left: false, right: false, up: false, down: false, light: false, heavy: false, special: false, dodge: false, pause: false };
  }
  reach() { const m = this.me.def.moves.light.hb; return m[0] + m[2] / 2; }
  heavyReach() { const m = this.me.def.moves.heavy.hb; return m ? m[0] + m[2] / 2 : 100; }
  hasProj() { const t = this.me.def.moves.special.type; return t === 'proj' || t === 'spikes' || t === 'meteor'; }

  input(M) {
    const me = this.me, opp = this.opp;
    this.f++;
    this.hist.push({ state: opp.state, x: opp.x, y: opp.y, t: opp.t, move: opp.move, mname: opp.mname, vy: opp.vy });
    if (this.hist.length > 60) this.hist.shift();
    const view = this.hist[Math.max(0, this.hist.length - 1 - this.p.react)];
    const pressed = {};
    const toward = Math.sign(opp.x - me.x) || 1;
    const dist = Math.abs(opp.x - me.x);
    const cost = me.def.boss ? 30 : SPECIAL_COST;

    // queued combo presses
    while (this.queue.length && this.queue[0].at <= this.f) pressed[this.queue.shift().act] = true;

    const free = me.neutral() || me.state === 'block' || me.state === 'jump';

    // ---- defence: react to (delayed) threats ----
    if (free && this.blockT <= 0) {
      const oppAttacking = view.state === 'attack' && view.move && view.t < view.move.st + view.move.ac;
      const threatDist = view.move && view.move.hb ? view.move.hb[0] + view.move.hb[2] / 2 + 50 : 160;
      const incoming = M.projs.some(p => p.owner === opp && Math.abs(p.x - me.x) < 260 && Math.sign(me.x - p.x) === Math.sign(p.vx || toward * -1));
      if ((oppAttacking && Math.abs(view.x - me.x) < threatDist) || incoming || (view.move && view.move.type === 'rush' && view.state === 'attack')) {
        if (me.grounded && Math.random() < this.p.block) {
          if (Math.random() < this.p.dodge && me.dodgeCd === 0) pressed.dodge = true;
          else this.blockT = 14 + Math.floor(Math.random() * 12);
        }
      }
    }
    if (this.blockT > 0) {
      this.blockT--;
      this.setHeld({ down: true });
      if (me.state === 'block' || me.state === 'blockstun') {
        // block-punish: after the opponent finishes, counter-attack
        if (this.blockT < 4 && opp.state !== 'attack' && dist < this.reach() + 20 && Math.random() < this.p.aggr) { this.blockT = 0; pressed.light = true; }
      }
      return { held: this.held, pressed };
    }

    // ---- think: choose an intent ----
    if (this.f >= this.nextThink && (me.neutral() || me.state === 'jump')) {
      this.nextThink = this.f + this.p.think + Math.floor(Math.random() * this.p.think);
      const r = Math.random();
      const oppAir = view.y < -40 && Math.abs(view.x - me.x) < 200;
      const whiff = view.state === 'attack' && view.move && view.t >= view.move.st + view.move.ac; // opponent recovering
      if (oppAir && me.grounded && Math.random() < this.p.antiAir) {
        if (me.def.moves.special.type === 'rise' && me.meter >= cost) pressed.special = true; else pressed.heavy = true;
      } else if (whiff && dist < this.heavyReach() + 10 && Math.random() < this.p.aggr) {
        this.combo(me.meter >= cost);
      } else if (dist <= this.reach() + 6) {
        if (r < this.p.aggr) this.combo(me.meter >= cost);
        else if (r < this.p.aggr + 0.15) { this.walk = -toward; this.walkT = 12 + Math.random() * 20; }
        else if (Math.random() < 0.3) this.blockT = 16;
      } else if (dist < 320) {
        if (r < this.p.aggr * 0.5) { this.walk = toward; this.walkT = 16 + Math.random() * 20; }
        else if (r < this.p.aggr * 0.65 && me.grounded) { this.jumpReq = true; this.walk = toward; this.walkT = 10; }
        else if (r < this.p.aggr * 0.75 && this.hasProj() && me.meter >= cost && Math.random() < this.p.special) pressed.special = true;
        else if (r < 0.85) { this.walk = toward; this.walkT = 10 + Math.random() * 14; }
        else { this.walk = 0; this.walkT = 10; }
      } else {
        if (this.hasProj() && me.meter >= cost && Math.random() < this.p.special) pressed.special = true;
        else if (Math.random() < 0.15) { this.jumpReq = true; this.walk = toward; this.walkT = 14; }
        else { this.walk = toward; this.walkT = 20 + Math.random() * 30; }
      }
      if (Math.random() < this.p.dodge * 0.25 && me.dodgeCd === 0 && dist < 200) pressed.dodge = true;
    }
    // jump-in air attack
    if (me.state === 'jump' && !me.airUsed && dist < 150 && me.vy > -4) pressed.light = Math.random() < 0.5 || pressed.light;

    const h = { left: false, right: false, down: false, up: false };
    if (this.walkT > 0) { this.walkT--; if (this.walk < 0) h.left = true; else if (this.walk > 0) h.right = true; }
    if (this.jumpReq) { pressed.up = true; this.jumpReq = false; }
    this.setHeld(h);
    return { held: this.held, pressed };
  }
  setHeld(h) { for (const k of ['left', 'right', 'up', 'down']) this.held[k] = !!h[k]; }
  combo(canSpecial) {
    const strings = [['light'], ['light', 'light'], ['heavy']];
    if (Math.random() < this.p.combo) strings.push(['light', 'light', 'light'], ['light', 'heavy'], ['light', 'light', 'heavy']);
    if (canSpecial && Math.random() < this.p.combo * this.p.special) strings.push(['light', 'heavy', 'special'], ['light', 'light', 'special']);
    const s = pick(strings);
    let at = this.f + 1;
    for (const a of s) { this.queue.push({ at, act: a }); at += 7 + Math.floor(Math.random() * 4); }
  }
}
