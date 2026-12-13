// ui.js — every menu screen: main menu, modes, difficulty, devices, controls, remapping,
// controller test, character/stage select, stage intro, fight + pause, victory/defeat, ending
'use strict';
const TITLE = 'TOON TUSSLE';

// ---------- shared UI helpers ----------
function hitR(r) { const m = Input.mouse; return m.x >= r[0] && m.x <= r[0] + r[2] && m.y >= r[1] && m.y <= r[1] + r[3]; }
const BACK_R = [24, H - 74, 160, 50];
function backClicked() { return Input.mouse.click && hitR(BACK_R); }
function drawBack(ctx, label = 'BACK') {
  const hov = hitR(BACK_R);
  ctx.fillStyle = hov ? '#ffd166' : '#1a1022'; rrect(ctx, ...BACK_R, 12); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#fff'; ctx.stroke();
  txt(ctx, '◀ ' + label, BACK_R[0] + BACK_R[2] / 2, BACK_R[1] + BACK_R[3] / 2 + 2, { size: 26, color: hov ? '#1a1022' : '#fff', sw: 0 });
}
function hint(ctx, s, y = H - 26) { txt(ctx, s, W / 2, y, { size: 17, font: FONT_B, color: '#f1faee', sw: 4 }); }
function bg(ctx, t, c1 = '#ff6b35', c2 = '#f7c548') {
  ctx.fillStyle = c1; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(t * 0.0015);
  ctx.fillStyle = c2;
  for (let i = 0; i < 16; i++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 1200, i * TAU / 16, i * TAU / 16 + TAU / 32); ctx.fill(); }
  ctx.restore();
  ctx.fillStyle = 'rgba(26,16,34,0.12)';
  for (let y = 0; y < H; y += 22) for (let x = (y / 22) % 2 ? 11 : 0; x < W; x += 22) { ctx.beginPath(); ctx.arc(x, y, 4, 0, TAU); ctx.fill(); }
  const g = ctx.createRadialGradient(W / 2, H / 2, 200, W / 2, H / 2, 800); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(26,16,34,0.55)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function heading(ctx, s, sub) {
  txt(ctx, s, W / 2, 70, { size: 64, color: '#fff', sw: 12 });
  if (sub) txt(ctx, sub, W / 2, 118, { size: 20, font: FONT_B, color: '#1a1022', sw: 0 });
}
function panel(ctx, x, y, w, h, col = 'rgba(26,16,34,0.82)') { ctx.fillStyle = col; rrect(ctx, x, y, w, h, 18); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#fff'; ctx.stroke(); }

class Menu {
  constructor(items, o = {}) {
    this.items = items; this.i = 0; this.x = o.x || W / 2; this.y = o.y || 220; this.w = o.w || 460; this.h = o.h || 56; this.gap = o.gap || 12; this.size = o.size || 32;
    while (this.dis(this.i)) this.i++;
  }
  dis(k) { const it = this.items[k]; return it && it.disabled && it.disabled(); }
  rect(k) { return [this.x - this.w / 2, this.y + k * (this.h + this.gap), this.w, this.h]; }
  move(d) { const n = this.items.length; let k = this.i; for (let s = 0; s < n; s++) { k = (k + d + n) % n; if (!this.dis(k)) break; } if (k !== this.i) { this.i = k; Sound.sfx.move(); } }
  update(mi = Input.menu) {
    if (mi.up) this.move(-1); if (mi.down) this.move(1);
    const it = this.items[this.i];
    if (it && it.change) { if (mi.left) { it.change(-1); Sound.sfx.move(); } if (mi.right) { it.change(1); Sound.sfx.move(); } }
    if (mi.confirm && it && !this.dis(this.i)) { if (it.act) { Sound.sfx.select(); it.act(); } else if (it.change) { it.change(1); Sound.sfx.move(); } return; }
    const m = Input.mouse;
    for (let k = 0; k < this.items.length; k++) {
      const r = this.rect(k);
      if (!hitR(r) || this.dis(k)) continue;
      if (m.moved && this.i !== k) { this.i = k; }
      if (m.click) {
        const t = this.items[k];
        if (t.act) { Sound.sfx.select(); t.act(); }
        else if (t.change) { t.change(m.x < r[0] + r[2] / 2 ? -1 : 1); Sound.sfx.move(); }
        return;
      }
    }
  }
  draw(ctx) {
    this.items.forEach((it, k) => {
      const [x, y, w, h] = this.rect(k), sel = k === this.i, dis = this.dis(k);
      ctx.save();
      if (sel) { ctx.translate(Math.sin(Game.t * 0.15) * 3, 0); }
      ctx.fillStyle = dis ? 'rgba(60,60,70,0.8)' : sel ? '#ffd166' : 'rgba(26,16,34,0.85)';
      rrect(ctx, x, y, w, h, 14); ctx.fill(); ctx.lineWidth = sel ? 5 : 3; ctx.strokeStyle = sel ? '#fff' : 'rgba(255,255,255,0.6)'; ctx.stroke();
      const label = typeof it.label === 'function' ? it.label() : it.label;
      const col = dis ? '#888' : sel ? '#1a1022' : '#fff';
      if (it.value) {
        txt(ctx, label, x + 24, y + h / 2 + 2, { size: this.size * 0.85, align: 'left', color: col, sw: 0 });
        txt(ctx, '◀ ' + it.value() + ' ▶', x + w - 22, y + h / 2 + 2, { size: this.size * 0.8, align: 'right', color: sel ? '#9d0208' : '#ffd166', sw: 0 });
      } else txt(ctx, label, x + w / 2, y + h / 2 + 2, { size: this.size, color: col, sw: 0 });
      ctx.restore();
    });
    const it = this.items[this.i];
    if (it && it.desc) { const d = typeof it.desc === 'function' ? it.desc() : it.desc; const r = this.rect(this.items.length - 1); txt(ctx, d, W / 2, r[1] + r[3] + 34, { size: 19, font: FONT_B, color: '#fff', sw: 5 }); }
  }
}

// ---------- 1. Title / Main menu ----------
class TitleScene {
  constructor(pressed) {
    this.t = 0; this.pressed = !!pressed;
    this.l = pick(CHARS); this.r = pick(CHARS.filter(c => c !== this.l));
    this.menu = new Menu([
      { label: 'START GAME', act: () => Game.go(new ModeScene()), desc: 'Story Mode or local Versus Mode' },
      { label: 'CONTROL SETTINGS', act: () => Game.go(new ControlsScene(() => new TitleScene(true))), desc: 'Input devices, key remapping, volume' },
      { label: 'CONTROLLER SETUP & TEST', act: () => Game.go(new PadScene(() => new TitleScene(true))), desc: 'Xbox controller layout, live button test, remapping' },
      { label: 'HOW TO PLAY', act: () => Game.go(new HelpScene()), desc: 'Moves, combos and defence' }
    ], { y: 350, w: 480 });
  }
  enter() { Sound.play('menu'); }
  update() {
    this.t++;
    if (!this.pressed) { if (Input.anyKey || Input.mouse.click) { this.pressed = true; Sound.unlock(); Sound.play('menu'); Sound.sfx.select(); } return; }
    this.menu.update();
  }
  draw(ctx) {
    bg(ctx, this.t, '#ff4f5e', '#ff7b54');
    const bob = Math.sin(this.t * 0.05) * 6;
    Art.fighter(ctx, this.l, 190, 640, 1, Pose.win(this.l.win, this.t), { t: this.t, scale: 1.45 });
    Art.fighter(ctx, this.r, W - 190, 640, -1, Pose.win(this.r.win, this.t + 30), { t: this.t, scale: 1.45 });
    ctx.save(); ctx.translate(W / 2, 150 + bob); ctx.rotate(-0.04);
    Art.star(ctx, 0, 0, 270, '#ffd166');
    txt(ctx, TITLE, 0, -10, { size: 120, color: '#fff', sw: 18 });
    txt(ctx, 'CARTOON FIGHTING CHAMPIONSHIP', 0, 66, { size: 30, color: '#1a1022', sw: 0 });
    ctx.restore();
    if (!this.pressed) {
      if (Math.floor(this.t / 30) % 2 === 0) txt(ctx, 'PRESS ANY KEY, BUTTON OR CLICK', W / 2, 470, { size: 40, color: '#fff' });
      hint(ctx, 'Keyboard or Xbox controller · 11 fighters · 10 stages');
    } else { this.menu.draw(ctx); hint(ctx, 'Arrows / WASD / D-pad to move · Enter / A to select · Esc / B to go back'); }
  }
}

// ---------- 2. Game mode selection ----------
class ModeScene {
  constructor() {
    this.t = 0;
    const save = Store.get('toonbrawl.story.v1', null);
    const items = [];
    if (save && CHARS[save.ci] && save.idx > 0 && save.idx < 10) items.push({ label: 'CONTINUE STORY', act: () => { Game.story = save; Game.session.mode = 'story'; Game.session.diff = save.diff; Game.go(new DeviceScene('story', () => new StageIntroScene())); }, desc: 'Resume: ' + CHARS[save.ci].name + ' · stage ' + (save.idx + 1) + ' of 10 · ' + DIFF[save.diff].name });
    items.push(
      { label: 'STORY MODE', act: () => { Game.session.mode = 'story'; Game.go(new DifficultyScene()); }, desc: 'One player. Beat 10 stages in a row and face the Tyrant King.' },
      { label: 'VERSUS MODE', act: () => { Game.session.mode = 'versus'; Game.go(new VersusOptScene()); }, desc: 'Two players on one device: keyboard + keyboard, controller + controller or mixed.' },
      { label: 'BACK', act: () => Game.go(new TitleScene(true)) }
    );
    this.menu = new Menu(items, { y: 250, w: 520, h: 66, size: 40 });
  }
  update() { this.t++; this.menu.update(); if (Input.menu.back || backClicked()) { Sound.sfx.back(); Game.go(new TitleScene(true)); } }
  draw(ctx) { bg(ctx, this.t, '#3a86ff', '#4cc9f0'); heading(ctx, 'SELECT MODE', 'Choose how you want to play'); this.menu.draw(ctx); drawBack(ctx); }
}

// ---------- 3. Difficulty ----------
class DifficultyScene {
  constructor() {
    this.t = 0;
    const set = d => () => { Game.session.diff = d; Game.go(new DeviceScene('story', () => new CharSelectScene('story'))); };
    this.menu = new Menu([
      { label: 'EASY', act: set('easy'), desc: 'Slow reactions, fewer attacks, weaker opponents.' },
      { label: 'NORMAL', act: set('normal'), desc: 'Balanced AI and damage. The intended challenge.' },
      { label: 'HARD', act: set('hard'), desc: 'Aggressive AI, fast reactions, long combos, tougher opponents.' }
    ], { y: 250, w: 420, h: 70, size: 44 });
    this.menu.i = ['easy', 'normal', 'hard'].indexOf(Game.session.diff || 'normal');
  }
  update() { this.t++; this.menu.update(); if (Input.menu.back || backClicked()) { Sound.sfx.back(); Game.go(new ModeScene()); } }
  draw(ctx) {
    bg(ctx, this.t, ['#52b788', '#ff9f1c', '#e63946'][this.menu.i], ['#95d5b2', '#ffbf69', '#ff6b6b'][this.menu.i]);
    heading(ctx, 'DIFFICULTY', 'Affects AI reactions, aggression, combos and opponent strength');
    this.menu.draw(ctx);
    const d = DIFF[['easy', 'normal', 'hard'][this.menu.i]];
    const rows = [['Reaction speed', 1 - d.react / 34], ['Aggression', d.aggr], ['Blocking', d.block], ['Combos', d.combo], ['Opponent power', (d.dmg - 0.5) / 0.9]];
    panel(ctx, W / 2 - 260, 520, 520, 130);
    rows.forEach(([n, v], i) => { const y = 538 + i * 22; txt(ctx, n, W / 2 - 236, y, { size: 16, font: FONT_B, align: 'left', sw: 0 }); ctx.fillStyle = '#2b2d42'; ctx.fillRect(W / 2 - 60, y - 7, 290, 14); ctx.fillStyle = '#ffd166'; ctx.fillRect(W / 2 - 60, y - 7, 290 * clamp(v, 0.05, 1), 14); });
    drawBack(ctx);
  }
}

// ---------- Versus options (configurable rounds) ----------
class VersusOptScene {
  constructor() {
    this.t = 0; const s = Game.session;
    if (!s.rounds) s.rounds = 2; if (s.time === undefined) s.time = 99;
    const times = [30, 60, 99, 0];
    this.menu = new Menu([
      { label: 'ROUNDS TO WIN', value: () => s.rounds + '  (best of ' + (s.rounds * 2 - 1) + ')', change: d => { s.rounds = clamp(s.rounds + d, 1, 5); } },
      { label: 'ROUND TIME', value: () => s.time ? s.time + ' s' : 'NO LIMIT', change: d => { s.time = times[(times.indexOf(s.time) + d + times.length) % times.length]; } },
      { label: 'CONTINUE', act: () => Game.go(new DeviceScene('versus', () => new CharSelectScene('versus'))) },
      { label: 'BACK', act: () => Game.go(new ModeScene()) }
    ], { y: 250, w: 620, h: 64, size: 38 });
  }
  update() { this.t++; this.menu.update(); if (Input.menu.back || backClicked()) { Sound.sfx.back(); Game.go(new ModeScene()); } }
  draw(ctx) { bg(ctx, this.t, '#7209b7', '#b5179e'); heading(ctx, 'VERSUS RULES', 'Use left / right to change values'); this.menu.draw(ctx); drawBack(ctx); }
}

// ---------- 5. Control device selection (before every match) ----------
function devLabel(p) { return Input.cfg.device[p] === 'kb' ? 'KEYBOARD' : 'XBOX CONTROLLER'; }
function devStatus(p) {
  if (Input.cfg.device[p] === 'kb') { const k = Input.cfg.kb[p], n = c => Input.keyName(c[0]); return { ok: true, s: 'Move ' + n(k.left) + '/' + n(k.right) + '  Jump ' + n(k.up) + '  Block ' + n(k.down) + '  L ' + n(k.light) + '  H ' + n(k.heavy) + '  Sp ' + n(k.special) + '  Dodge ' + n(k.dodge) }; }
  const pad = Input.padFor(p);
  if (pad) return { ok: true, s: 'Connected: ' + Input.padName(pad) + (pad.mapping === 'standard' ? '' : ' (non-standard mapping)') };
  return { ok: false, s: 'No controller detected for P' + (p + 1) + '. Connect one (USB or Bluetooth) and press a button. Keyboard is used until then.' };
}
class DeviceScene {
  constructor(mode, next) {
    this.t = 0; this.mode = mode; this.next = next;
    const two = mode === 'versus';
    const tog = p => () => { Input.cfg.device[p] = Input.cfg.device[p] === 'kb' ? 'pad' : 'kb'; Input.save(); };
    const items = [{ label: 'PLAYER 1', value: () => devLabel(0), change: tog(0) }];
    if (two) items.push({ label: 'PLAYER 2', value: () => devLabel(1), change: tog(1) });
    items.push(
      { label: 'CONFIGURE CONTROLS', act: () => Game.go(new ControlsScene(() => new DeviceScene(mode, next))) },
      { label: 'CONTROLLER TEST', act: () => Game.go(new PadScene(() => new DeviceScene(mode, next))) },
      { label: 'CONTINUE ▶', act: () => this.go() }
    );
    this.menu = new Menu(items, { y: 150, w: 640, h: 50, gap: 10, size: 32 });
    if (two && Input.cfg.device[0] === 'kb' && Input.cfg.device[1] === 'kb' && Input.pads.length) { /* keep user's choice */ }
  }
  go() {
    const two = this.mode === 'versus';
    Game.go(this.next());
  }
  update() {
    this.t++;
    this.menu.update();
    if (Input.menu.back || backClicked()) { Sound.sfx.back(); Game.go(this.mode === 'versus' ? new VersusOptScene() : new DifficultyScene()); }
  }
  draw(ctx) {
    bg(ctx, this.t, '#06d6a0', '#1b9aaa');
    heading(ctx, 'CHOOSE INPUT DEVICE', 'Keyboard, Xbox controller, or one of each');
    this.menu.draw(ctx);
    const two = this.mode === 'versus';
    const y0 = 500;
    for (let p = 0; p < (two ? 2 : 1); p++) {
      const s = devStatus(p), y = y0 + p * 58;
      panel(ctx, 140, y, W - 280, 50, s.ok ? 'rgba(26,16,34,0.85)' : 'rgba(157,2,8,0.85)');
      txt(ctx, 'P' + (p + 1), 176, y + 26, { size: 28, color: p ? '#4cc9f0' : '#ff6b6b', sw: 0 });
      txt(ctx, s.s, 210, y + 26, { size: 16, font: FONT_B, align: 'left', sw: 0, color: s.ok ? '#fff' : '#ffe066' });
    }
    const pads = Input.pads;
    txt(ctx, 'Controllers detected: ' + pads.length + (pads.length ? '  —  ' + pads.map((p, i) => '#' + (i + 1) + ' ' + Input.padName(p)).join('   ') : '  —  press any button on a connected controller'), W / 2, 478, { size: 16, font: FONT_B, color: '#fff', sw: 4 });
    drawBack(ctx);
    hint(ctx, 'Controllers are assigned automatically: first connected → first player who picked a controller');
  }
}

// ---------- Control settings ----------
class ControlsScene {
  constructor(back) {
    this.t = 0; this.back = back;
    const tog = p => () => { Input.cfg.device[p] = Input.cfg.device[p] === 'kb' ? 'pad' : 'kb'; Input.save(); };
    const vol = k => ({ value: () => Math.round(Sound.vol[k] * 10) + ' / 10', change: d => Sound.setVol(k, Sound.vol[k] + d * 0.1) });
    this.menu = new Menu([
      { label: 'P1 DEVICE', value: () => devLabel(0), change: tog(0) },
      { label: 'P2 DEVICE', value: () => devLabel(1), change: tog(1) },
      { label: 'REMAP P1 KEYBOARD', act: () => Game.go(new KeyScene(0, () => new ControlsScene(back))) },
      { label: 'REMAP P2 KEYBOARD', act: () => Game.go(new KeyScene(1, () => new ControlsScene(back))) },
      { label: 'CONTROLLER SETUP & TEST', act: () => Game.go(new PadScene(() => new ControlsScene(back))) },
      Object.assign({ label: 'MASTER VOLUME' }, vol('master')),
      Object.assign({ label: 'MUSIC VOLUME' }, vol('music')),
      Object.assign({ label: 'SFX VOLUME' }, vol('sfx')),
      { label: 'ANNOUNCER VOICE', value: () => Sound.vol.voice === false ? 'OFF' : 'ON', change: () => Sound.setVoice(Sound.vol.voice === false) },
      { label: 'RESET CONTROLS TO DEFAULT', act: () => { Input.resetDefaults(); this.msg = 90; } },
      { label: 'DONE', act: () => Game.go(this.back()) }
    ], { y: 132, w: 640, h: 42, gap: 7, size: 28 });
  }
  update() { this.t++; if (this.msg) this.msg--; this.menu.update(); if (Input.menu.back || backClicked()) { Sound.sfx.back(); Game.go(this.back()); } }
  draw(ctx) {
    bg(ctx, this.t, '#5a189a', '#7b2cbf'); heading(ctx, 'CONTROL SETTINGS');
    this.menu.draw(ctx);
    if (this.msg) txt(ctx, 'Controls reset to defaults', W / 2, H - 70, { size: 26, color: '#ffe066' });
    drawBack(ctx);
  }
}

// ---------- Keyboard remapping + key test ----------
class KeyScene {
  constructor(p, back) {
    this.p = p; this.back = back; this.t = 0; this.wait = null;
    const items = Input.ACTIONS.map(a => ({ label: Input.ACTION_NAMES[a].toUpperCase(), value: () => this.wait === a ? 'PRESS A KEY…' : Input.cfg.kb[p][a].map(Input.keyName).join(' / ') || '—', act: () => this.capture(a), a }));
    items.push({ label: 'DONE', act: () => Game.go(this.back()) });
    this.menu = new Menu(items, { y: 150, w: 640, h: 44, gap: 8, size: 30 });
  }
  capture(a) {
    this.wait = a;
    Input.captureKey(code => {
      this.wait = null;
      if (!code || code === 'Escape') return;
      for (let q = 0; q < 2; q++) for (const b of Input.ACTIONS) Input.cfg.kb[q][b] = Input.cfg.kb[q][b].filter(c => c !== code);
      Input.cfg.kb[this.p][a] = [code];
      Input.save(); Sound.sfx.select();
    });
  }
  update() {
    this.t++;
    if (Input.capturing()) return;
    this.menu.update();
    if (Input.menu.back && !Input.keys.has('KeyG') || backClicked()) { Sound.sfx.back(); Game.go(this.back()); }
  }
  draw(ctx) {
    bg(ctx, this.t, this.p ? '#0077b6' : '#c1121f', this.p ? '#00b4d8' : '#e63946');
    heading(ctx, 'PLAYER ' + (this.p + 1) + ' KEYBOARD', 'Select an action, then press the new key · Esc cancels · keys light up when pressed');
    this.menu.draw(ctx);
    // live key test
    Input.ACTIONS.forEach((a, k) => {
      const on = Input.cfg.kb[this.p][a].some(c => Input.keys.has(c));
      if (on) { const r = this.menu.rect(k); ctx.fillStyle = '#06d6a0'; ctx.beginPath(); ctx.arc(r[0] - 24, r[1] + r[3] / 2, 12, 0, TAU); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#fff'; ctx.stroke(); }
    });
    drawBack(ctx);
  }
}

// ---------- 6. Controller configuration (visual Xbox layout, live test, remap) ----------
class PadScene {
  constructor(back) {
    this.back = back; this.t = 0; this.p = 0; this.wait = null;
    const items = [{ label: 'MAPPING FOR', value: () => 'PLAYER ' + (this.p + 1), change: d => { this.p = 1 - this.p; } }];
    Input.PAD_ACTIONS.forEach(a => items.push({ label: Input.ACTION_NAMES[a].toUpperCase(), value: () => this.wait === a ? 'PRESS A BUTTON…' : Input.BTN_NAMES[Input.cfg.pad[this.p][a]], act: () => this.capture(a) }));
    items.push({ label: 'RESET MAPPING', act: () => { Input.cfg.pad[this.p] = { up: 0, light: 1, heavy: 2, special: 3, down: 4, dodge: 5 }; Input.save(); } });
    items.push({ label: 'DONE', act: () => Game.go(this.back()) });
    this.menu = new Menu(items, { x: 960, y: 150, w: 500, h: 42, gap: 7, size: 26 });
  }
  pad() {
    const pads = Input.pads;
    return Input.padFor(this.p) || pads[this.p] || pads[0] || null;
  }
  capture(a) {
    const pad = this.pad();
    if (!pad) { this.noPad = 100; return; }
    this.wait = a;
    Input.capturePad(pad.index, btn => {
      this.wait = null; if (btn === null || btn === undefined) return;
      const m = Input.cfg.pad[this.p];
      for (const k in m) if (m[k] === btn && k !== a) m[k] = m[a]; // swap
      m[a] = btn; Input.save(); Sound.sfx.select();
    });
  }
  update() {
    this.t++; if (this.noPad) this.noPad--;
    if (Input.capturing()) return;
    this.menu.update();
    if ((Input.menu.back && !this.pad()) || backClicked() || Input.keys.has('Escape') && Input.menu.back) { Sound.sfx.back(); Game.go(this.back()); }
  }
  draw(ctx) {
    bg(ctx, this.t, '#107c10', '#2fa82f');
    heading(ctx, 'CONTROLLER SETUP', 'Press buttons to test them · select an action and press a button to remap');
    const pad = this.pad();
    drawXbox(ctx, 330, 350, pad, Input.cfg.pad[this.p]);
    // status list
    const pads = Input.pads;
    panel(ctx, 40, 520, 640, 120);
    if (!pads.length) {
      txt(ctx, 'NO CONTROLLER DETECTED', 360, 548, { size: 30, color: '#ffe066', sw: 0 });
      txt(ctx, 'Connect an Xbox One / Series X|S controller by USB or Bluetooth,', 360, 584, { size: 16, font: FONT_B, sw: 0 });
      txt(ctx, 'then press any button: browsers only reveal a controller after a press.', 360, 608, { size: 16, font: FONT_B, sw: 0 });
    } else {
      pads.slice(0, 4).forEach((p, i) => {
        const owner = [0, 1].filter(q => Input.padFor(q) === p).map(q => 'P' + (q + 1)).join(', ') || 'unassigned (set device to controller)';
        txt(ctx, '● #' + (i + 1) + ' ' + Input.padName(p) + ' → ' + owner, 64, 546 + i * 26, { size: 16, font: FONT_B, align: 'left', sw: 0, color: '#06d6a0' });
      });
      if (pad) txt(ctx, 'Axes  LX ' + (pad.axes[0] || 0).toFixed(2) + '  LY ' + (pad.axes[1] || 0).toFixed(2) + '  RX ' + (pad.axes[2] || 0).toFixed(2) + '  RY ' + (pad.axes[3] || 0).toFixed(2), 64, 626, { size: 15, font: FONT_B, align: 'left', sw: 0, color: '#adb5bd' });
    }
    this.menu.draw(ctx);
    if (this.noPad) txt(ctx, 'Connect a controller first', 960, 640, { size: 26, color: '#ffe066' });
    drawBack(ctx);
  }
}
function drawXbox(ctx, cx, cy, pad, map) {
  const b = i => pad && pad.buttons[i] ? pad.buttons[i] : { pressed: false, value: 0 };
  const on = i => b(i).pressed || b(i).value > 0.5;
  ctx.save(); ctx.translate(cx, cy);
  // body
  ctx.fillStyle = pad ? '#f1f3f5' : '#adb5bd';
  ctx.beginPath();
  ctx.moveTo(-200, -70); ctx.quadraticCurveTo(0, -110, 200, -70); ctx.quadraticCurveTo(290, 40, 250, 130); ctx.quadraticCurveTo(220, 170, 170, 120);
  ctx.quadraticCurveTo(120, 60, 0, 60); ctx.quadraticCurveTo(-120, 60, -170, 120); ctx.quadraticCurveTo(-220, 170, -250, 130); ctx.quadraticCurveTo(-290, 40, -200, -70);
  ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = OUT; ctx.stroke();
  // triggers / bumpers
  const trig = (x, i, lbl) => { const v = b(i).value || (on(i) ? 1 : 0); ctx.fillStyle = '#343a40'; rrect(ctx, x - 40, -168, 80, 46, 10); ctx.fill(); ctx.fillStyle = '#06d6a0'; ctx.fillRect(x - 36, -164 + 38 * (1 - v), 72, 38 * v); txt(ctx, lbl, x, -145, { size: 20, sw: 3 }); };
  trig(-160, 6, 'LT'); trig(160, 7, 'RT');
  const bump = (x, i, lbl) => { ctx.fillStyle = on(i) ? '#06d6a0' : '#495057'; rrect(ctx, x - 60, -112, 120, 26, 12); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = OUT; ctx.stroke(); txt(ctx, lbl, x, -98, { size: 18, sw: 3 }); };
  bump(-160, 4, 'LB'); bump(160, 5, 'RB');
  // sticks
  const stick = (x, y, ax, ay, i) => { ctx.fillStyle = '#212529'; ctx.beginPath(); ctx.arc(x, y, 38, 0, TAU); ctx.fill(); const sx = pad ? (pad.axes[ax] || 0) * 18 : 0, sy = pad ? (pad.axes[ay] || 0) * 18 : 0; ctx.fillStyle = on(i) ? '#06d6a0' : '#495057'; ctx.beginPath(); ctx.arc(x + sx, y + sy, 26, 0, TAU); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#111'; ctx.stroke(); };
  stick(-150, -20, 0, 1, 10); stick(70, 50, 2, 3, 11);
  // dpad
  const dp = [[12, 0, -1], [13, 0, 1], [14, -1, 0], [15, 1, 0]];
  ctx.fillStyle = '#343a40'; ctx.fillRect(-90, 40, 60, 20); ctx.fillRect(-70, 20, 20, 60);
  for (const [i, dx, dy] of dp) if (on(i)) { ctx.fillStyle = '#06d6a0'; ctx.fillRect(-70 + dx * 20, 40 + dy * 20, 20, 20); }
  // face buttons
  const face = [[0, 150, 20, '#2fbf4a', 'A'], [1, 186, -16, '#e63946', 'B'], [2, 114, -16, '#3a86ff', 'X'], [3, 150, -52, '#ffbe0b', 'Y']];
  for (const [i, x, y, col, l] of face) { ctx.fillStyle = on(i) ? '#fff' : col; ctx.beginPath(); ctx.arc(x, y, 18, 0, TAU); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = OUT; ctx.stroke(); txt(ctx, l, x, y + 2, { size: 22, color: on(i) ? col : '#fff', sw: 3 }); }
  // view / menu / guide
  for (const [i, x, l] of [[8, -40, 'View'], [9, 40, 'Menu']]) { ctx.fillStyle = on(i) ? '#06d6a0' : '#495057'; ctx.beginPath(); ctx.arc(x, -30, 11, 0, TAU); ctx.fill(); txt(ctx, l, x, -8, { size: 13, font: FONT_B, sw: 0, color: '#1a1022' }); }
  ctx.fillStyle = on(16) ? '#06d6a0' : '#adb5bd'; ctx.beginPath(); ctx.arc(0, -66, 16, 0, TAU); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = OUT; ctx.stroke();
  // mapping labels
  if (map) {
    const name = {}; for (const k in map) name[map[k]] = Input.ACTION_NAMES[k];
    const lab = [[0, 150, 20, 236, 64], [1, 186, -16, 236, 14], [2, 114, -16, 236, -36], [3, 150, -52, 236, -86], [4, -160, -168, -160, -190], [5, 160, -168, 160, -190]];
    ctx.lineWidth = 2; ctx.strokeStyle = '#fff';
    for (const [i, x, y, lx, ly] of lab) {
      if (!name[i]) continue;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(lx, ly); ctx.stroke();
      const top = i === 4 || i === 5;
      txt(ctx, name[i], top ? lx : lx + 6, ly, { size: 17, font: FONT_B, align: top ? 'center' : 'left', sw: 4 });
    }
    txt(ctx, 'Move: Left Stick / D-pad', -150, 150, { size: 16, font: FONT_B, sw: 4 });
    txt(ctx, 'Pause: Menu', 100, 150, { size: 16, font: FONT_B, sw: 4 });
  }
  if (!pad) txt(ctx, 'NOT CONNECTED', 0, 100, { size: 34, color: '#e63946', sw: 5 });
  ctx.restore();
}

// ---------- How to play ----------
class HelpScene {
  constructor() { this.t = 0; }
  update() { this.t++; if (Input.menu.back || Input.menu.confirm || backClicked()) { Sound.sfx.back(); Game.go(new TitleScene(true)); } }
  draw(ctx) {
    bg(ctx, this.t, '#ef476f', '#ffd166'); heading(ctx, 'HOW TO PLAY');
    panel(ctx, 80, 120, W - 160, 500);
    const k0 = Input.cfg.kb[0], k1 = Input.cfg.kb[1], n = a => Input.keyName(a[0]);
    const rows = [
      ['MOVE', 'P1 ' + n(k0.left) + ' / ' + n(k0.right) + '   ·   P2 ' + n(k1.left) + ' / ' + n(k1.right) + '   ·   Pad: Left Stick / D-pad'],
      ['JUMP', 'P1 ' + n(k0.up) + '   ·   P2 ' + n(k1.up) + '   ·   Pad: A   (Miko can double jump)'],
      ['BLOCK (hold)', 'P1 ' + n(k0.down) + '   ·   P2 ' + n(k1.down) + '   ·   Pad: LB — face your opponent'],
      ['LIGHT / HEAVY', 'P1 ' + n(k0.light) + ' / ' + n(k0.heavy) + '   ·   P2 ' + n(k1.light) + ' / ' + n(k1.heavy) + '   ·   Pad: B / X'],
      ['SPECIAL', 'P1 ' + n(k0.special) + '   ·   P2 ' + n(k1.special) + '   ·   Pad: Y — costs 40 energy'],
      ['DODGE', 'P1 ' + n(k0.dodge) + '   ·   P2 ' + n(k1.dodge) + '   ·   Pad: RB — invincible for a moment'],
      ['COMBOS', 'Light → Light → Light, or Light → Heavy → Special. Chains continue only when a hit connects.'],
      ['AIR ATTACK', 'Press Light or Heavy while jumping.'],
      ['ENERGY', 'Fill the energy meter by hitting, getting hit and blocking.'],
      ['DEFENCE', 'Each fighter has a unique guard: parry, armor, zap, reflect, or normal chip-guard.'],
      ['PAUSE', 'Esc / P on keyboard, Menu button on controller.']
    ];
    rows.forEach(([a, b], i) => { const y = 154 + i * 42; txt(ctx, a, 110, y, { size: 26, align: 'left', color: '#ffd166', sw: 0 }); txt(ctx, b, 330, y, { size: 17, font: FONT_B, align: 'left', sw: 0 }); });
    drawBack(ctx);
  }
}

// ---------- 4. Character selection ----------
const GRID = { cols: 6, x0: W / 2 - 3 * 112 + 4, y0: 452, w: 104, h: 104, gap: 8 };
function tileRect(i) { const c = i % GRID.cols, r = Math.floor(i / GRID.cols); return [GRID.x0 + c * (GRID.w + GRID.gap), GRID.y0 + r * (GRID.h + GRID.gap), GRID.w, GRID.h]; }
class CharSelectScene {
  constructor(mode) {
    this.mode = mode; this.t = 0; this.two = mode === 'versus';
    const prev = Game.session.picks || [0, 1];
    this.cur = [prev[0] || 0, this.two ? (prev[1] !== undefined ? prev[1] : 1) : 0];
    this.lock = [false, !this.two]; this.lockT = [0, 0]; this.done = 0; this.rand = [null, null];
  }
  enter() { Sound.play('select'); }
  pickDef(i) { return CHARS[i]; }
  mv(p, mi) {
    if (this.lock[p]) { if (mi.back) { this.lock[p] = false; Sound.sfx.back(); } return; }
    let c = this.cur[p], n = 12;
    if (mi.left) c = (c + n - 1) % n; if (mi.right) c = (c + 1) % n;
    if (mi.up || mi.down) c = (c + 6) % 12;
    if (c !== this.cur[p]) { this.cur[p] = c; Sound.sfx.move(); }
    if (mi.confirm) this.confirm(p);
    else if (mi.back) { Sound.sfx.back(); this.leave(); }
  }
  confirm(p) {
    let c = this.cur[p];
    if (c === 11) c = rint(0, 10);
    this.rand[p] = c; this.lock[p] = true; this.lockT[p] = 0;
    Sound.sfx.select(); Sound.sfx.voice(CHARS[c].voice, 'win');
  }
  leave() { Game.go(this.two ? new DeviceScene('versus', () => new CharSelectScene('versus')) : new DifficultyScene()); }
  update() {
    this.t++; this.lockT[0]++; this.lockT[1]++;
    if (this.two) { this.mv(0, Input.pmenu[0]); this.mv(1, Input.pmenu[1]); }
    else this.mv(0, Input.menu);
    // mouse
    const m = Input.mouse;
    for (let i = 0; i < 12; i++) if (hitR(tileRect(i))) {
      const p = !this.lock[0] ? 0 : (this.two && !this.lock[1] ? 1 : -1);
      if (p >= 0 && m.moved && this.cur[p] !== i) { this.cur[p] = i; }
      if (p >= 0 && m.click) { this.cur[p] = i; this.confirm(p); }
    }
    if (backClicked()) { Sound.sfx.back(); this.leave(); return; }
    if (this.lock[0] && this.lock[1]) {
      this.done++;
      if (this.done > 50) {
        const p1 = this.rand[0], p2 = this.two ? this.rand[1] : null;
        Game.session.picks = [this.cur[0], this.cur[1]];
        if (this.two) { Game.session.p = [p1, p2]; Game.go(new StageSelectScene()); }
        else { Game.newStory(p1); Game.go(new StageIntroScene()); }
      }
    } else this.done = 0;
  }
  draw(ctx) {
    bg(ctx, this.t, '#ff006e', '#fb5607');
    heading(ctx, this.two ? 'CHOOSE YOUR FIGHTERS' : 'CHOOSE YOUR FIGHTER');
    for (let p = 0; p < (this.two ? 2 : 1); p++) {
      const i = this.lock[p] ? this.rand[p] : this.cur[p];
      const x = p ? W - 200 : 200, col = p ? '#4cc9f0' : '#ff6b6b';
      ctx.save(); ctx.fillStyle = col; ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.ellipse(x, 430, 160, 26, 0, 0, TAU); ctx.fill(); ctx.restore();
      if (i === 11) { txt(ctx, '?', x, 300, { size: 200, color: '#fff' }); txt(ctx, 'RANDOM', x, 470, { size: 40 }); }
      else {
        const d = CHARS[i], s = clamp(250 / d.height, 1.0, 1.75);
        const pose = this.lock[p] ? Pose.win(d.win, this.lockT[p]) : Pose.idle(this.t);
        Art.fighter(ctx, d, x, 430, p ? -1 : 1, pose, { t: this.t, scale: s });
        txt(ctx, d.name, x, 478, { size: 40, color: '#fff' });
        txt(ctx, d.title, x, 514, { size: 22, color: '#ffe066' });
      }
      txt(ctx, (this.two ? (Input.cfg.device[p] === 'kb' ? 'P' + (p + 1) + ' KEYBOARD' : 'P' + (p + 1) + ' CONTROLLER') : 'PLAYER 1') + (this.lock[p] ? ' · READY!' : ''), x, 548, { size: 24, color: col });
    }
    // info card
    const ip = this.two ? -1 : 0;
    const ci = ip === 0 ? (this.lock[0] ? this.rand[0] : this.cur[0]) : -1;
    if (!this.two && ci >= 0 && ci < 11) {
      const d = CHARS[ci];
      panel(ctx, 640, 150, 580, 280);
      txt(ctx, d.style.toUpperCase(), 670, 180, { size: 30, align: 'left', color: '#ffd166', sw: 0 });
      wrap(ctx, d.desc, 670, 212, 520, 22);
      txt(ctx, 'SPECIAL: ' + d.moves.special.name, 670, 266, { size: 22, align: 'left', color: '#4cc9f0', sw: 0 });
      txt(ctx, 'Guard: ' + guardName(d.guard) + '   ·   Dodge: ' + d.dodge, 670, 292, { size: 16, font: FONT_B, align: 'left', sw: 0 });
      ['POWER', 'SPEED', 'DEFENSE', 'RANGE'].forEach((n, k) => { const y = 324 + k * 22; txt(ctx, n, 670, y, { size: 18, align: 'left', sw: 0 }); for (let s = 0; s < 5; s++) { ctx.fillStyle = s < d.bars[k] ? '#ffd166' : '#3d3d50'; rrect(ctx, 790 + s * 46, y - 7, 40, 14, 5); ctx.fill(); } });
      txt(ctx, '"' + d.quote + '"', 930, 414, { size: 16, font: FONT_B, color: '#ffe066', sw: 0 });
    }
    if (this.two) {
      for (let p = 0; p < 2; p++) {
        const i = this.lock[p] ? this.rand[p] : this.cur[p]; if (i >= 11) continue; const d = CHARS[i];
        const x = p ? 820 : 460;
        txt(ctx, d.style.toUpperCase(), x, 250, { size: 24, color: '#fff' });
        txt(ctx, d.moves.special.name, x, 280, { size: 20, color: '#ffe066' });
        txt(ctx, 'Guard: ' + guardName(d.guard), x, 306, { size: 15, font: FONT_B, sw: 4 });
      }
      txt(ctx, 'VS', W / 2, 290, { size: 80, color: '#ffe066', sw: 12 });
    }
    // grid
    const done = Store.get('toonbrawl.cleared.v1', {});
    for (let i = 0; i < 12; i++) {
      const [x, y, w, h] = tileRect(i);
      ctx.fillStyle = '#1a1022'; rrect(ctx, x, y, w, h, 12); ctx.fill();
      ctx.save(); rrect(ctx, x + 4, y + 4, w - 8, h - 8, 9); ctx.clip();
      ctx.fillStyle = i === 11 ? '#6c757d' : shade(CHARS[i].col.top, -0.2); ctx.fillRect(x, y, w, h);
      if (i < 11) Art.portrait(ctx, CHARS[i], x + w / 2, y + h / 2 + 8, 30, 'norm', this.t);
      else txt(ctx, '?', x + w / 2, y + h / 2, { size: 64 });
      ctx.restore();
      if (i < 11 && done[CHARS[i].id]) Art.star(ctx, x + w - 14, y + 14, 11, '#ffd166');
      for (let p = 0; p < (this.two ? 2 : 1); p++) if (this.cur[p] === i) {
        ctx.lineWidth = 6; ctx.strokeStyle = p ? '#4cc9f0' : '#ff6b6b'; if (this.two && this.cur[0] === i && this.cur[1] === i && p === 1) { rrect(ctx, x + 6, y + 6, w - 12, h - 12, 9); } else rrect(ctx, x - 2, y - 2, w + 4, h + 4, 14); ctx.stroke();
        txt(ctx, 'P' + (p + 1), x + (p ? w - 18 : 18), y + h - 14, { size: 20, color: p ? '#4cc9f0' : '#ff6b6b' });
      }
    }
    drawBack(ctx);
    hint(ctx, this.two ? 'Each player uses their own controls: move + Light/A to lock in, Heavy/B to cancel' : 'Move with arrows / stick · Enter or A to choose · a star marks fighters who cleared Story Mode');
  }
}
function guardName(g) { return { parry: 'PARRY (early block)', armor: 'ARMOR (no chip)', zap: 'SHOCK GUARD', reflect: 'MIRROR (reflects shots)', normal: 'STANDARD' }[g]; }
function wrap(ctx, s, x, y, w, lh, o = {}) {
  ctx.save(); ctx.font = '700 ' + (o.size || 18) + 'px ' + FONT_B; ctx.fillStyle = o.color || '#fff'; ctx.textAlign = o.align || 'left'; ctx.textBaseline = 'middle';
  const words = s.split(' '); let line = '', yy = y;
  for (const wd of words) { const tst = line ? line + ' ' + wd : wd; if (ctx.measureText(tst).width > w && line) { ctx.fillText(line, x, yy); line = wd; yy += lh; } else line = tst; }
  ctx.fillText(line, x, yy); ctx.restore();
}

// ---------- Stage select (versus) ----------
class StageSelectScene {
  constructor() { this.t = 0; this.i = Game.session.stageI || 0; }
  rect(i) { const c = i % 4, r = Math.floor(i / 4); return [110 + c * 270, 150 + r * 160, 250, 140]; }
  go(i) { if (i === 10) i = rint(0, 9); Game.session.stageI = this.i; Game.session.stage = STAGES[i].id; Sound.sfx.select(); Game.go(new StageIntroScene()); }
  update() {
    this.t++; const mi = Input.menu, n = 11;
    if (mi.left) { this.i = (this.i + n - 1) % n; Sound.sfx.move(); } if (mi.right) { this.i = (this.i + 1) % n; Sound.sfx.move(); }
    if (mi.up) { this.i = (this.i + n - 4) % n; Sound.sfx.move(); } if (mi.down) { this.i = (this.i + 4) % n; Sound.sfx.move(); }
    if (mi.confirm) { this.go(this.i); return; }
    for (let i = 0; i < n; i++) if (hitR(this.rect(i))) { if (Input.mouse.moved) this.i = i; if (Input.mouse.click) { this.go(i); return; } }
    if (mi.back || backClicked()) { Sound.sfx.back(); Game.go(new CharSelectScene('versus')); }
  }
  draw(ctx) {
    bg(ctx, this.t, '#3a0ca3', '#4361ee'); heading(ctx, 'SELECT STAGE');
    for (let i = 0; i < 11; i++) {
      const [x, y, w, h] = this.rect(i), sel = i === this.i;
      ctx.fillStyle = sel ? '#ffd166' : '#1a1022'; rrect(ctx, x - 6, y - 6, w + 12, h + 12, 14); ctx.fill();
      if (i < 10) Stages.thumb(ctx, STAGES[i].id, x, y, w, h, sel ? this.t : 0); else { ctx.fillStyle = '#495057'; ctx.fillRect(x, y, w, h); txt(ctx, '?', x + w / 2, y + h / 2 - 10, { size: 70 }); }
      txt(ctx, i < 10 ? STAGES[i].name : 'RANDOM', x + w / 2, y + h - 16, { size: 22 });
    }
    drawBack(ctx);
    hint(ctx, 'Arrows / stick to choose · Enter or A to fight');
  }
}

// ---------- 7. Stage introduction ----------
class StageIntroScene {
  constructor() {
    this.t = 0;
    const s = Game.session;
    if (s.mode === 'story') {
      const st = Game.story; this.idx = st.idx;
      this.stage = STAGES[st.idx]; this.p1 = CHARS[st.ci]; this.p2 = st.idx === 9 ? BOSS : CHARS[st.order[st.idx]];
    } else { this.stage = STAGES.find(x => x.id === s.stage); this.p1 = CHARS[s.p[0]]; this.p2 = CHARS[s.p[1]]; }
    this.story = s.mode === 'story';
  }
  enter() { Sound.play(this.stage.song); if (this.p2.boss) Sound.announce('Warning! The Tyrant King approaches'); }
  update() {
    this.t++;
    if (this.t > 40 && (Input.menu.confirm || Input.mouse.click) || this.t > 330) this.fight();
    if (Input.keys.has('Escape') && this.t > 10) { Sound.sfx.back(); Game.go(this.story ? new TitleScene(true) : new StageSelectScene()); }
  }
  fight() {
    const s = Game.session;
    if (this.story) {
      const st = Game.story;
      Game.go(new FightScene({ defs: [this.p1, this.p2], stage: this.stage.id, mode: 'story', diff: st.diff, level: st.idx, roundsToWin: 2, time: 99, ai: [false, true] }));
    } else Game.go(new FightScene({ defs: [this.p1, this.p2], stage: this.stage.id, mode: 'versus', diff: 'normal', level: 0, roundsToWin: s.rounds, time: s.time, ai: [false, false] }));
  }
  draw(ctx) {
    Stages.draw(ctx, this.stage.id, this.t);
    ctx.fillStyle = 'rgba(26,16,34,0.45)'; ctx.fillRect(0, 0, W, H);
    const k = ease(clamp(this.t / 30, 0, 1));
    // split banners
    ctx.save(); ctx.fillStyle = '#ff6b6b'; ctx.beginPath(); ctx.moveTo(-600 + 600 * k, 150); ctx.lineTo(560 * k + 40, 150); ctx.lineTo(500 * k, 560); ctx.lineTo(-600 + 600 * k, 560); ctx.fill(); ctx.fillStyle = '#4cc9f0'; ctx.beginPath(); ctx.moveTo(W + 600 - 600 * k, 150); ctx.lineTo(W - 500 * k, 150); ctx.lineTo(W - 560 * k - 40, 560); ctx.lineTo(W + 600 - 600 * k, 560); ctx.fill(); ctx.restore();
    const s1 = clamp(330 / this.p1.height, 1, 1.9), s2 = clamp((this.p2.boss ? 400 : 330) / this.p2.height, 1, 1.9);
    Art.fighter(ctx, this.p1, 300 - (1 - k) * 400, 560, 1, Pose.get({ state: 'intro', t: this.t, age: this.t, def: this.p1 }), { t: this.t, scale: s1 });
    Art.fighter(ctx, this.p2, W - 300 + (1 - k) * 400, 560, -1, Pose.get({ state: 'intro', t: this.t, age: this.t, def: this.p2 }), { t: this.t, scale: s2 });
    txt(ctx, this.p1.name, 280, 600, { size: 40 });
    txt(ctx, this.p2.name, W - 280, 600, { size: 40, color: this.p2.boss ? '#ff4d4d' : '#fff' });
    txt(ctx, '"' + this.p2.quote + '"', W - 280, 636, { size: 17, font: FONT_B, color: '#ffe066' });
    txt(ctx, 'VS', W / 2, 360, { size: 120 * (0.5 + 0.5 * k), color: '#ffd166', sw: 14 });
    txt(ctx, (this.story ? 'STAGE ' + (this.idx + 1) + ' · ' : '') + this.stage.name, W / 2, 60, { size: 56 });
    txt(ctx, this.stage.sub, W / 2, 104, { size: 20, font: FONT_B });
    if (this.p2.boss && Math.floor(this.t / 20) % 2) txt(ctx, '⚠ FINAL BOSS ⚠', W / 2, 460, { size: 50, color: '#ff4d4d' });
    if (this.story) {
      // progression path
      for (let i = 0; i < 10; i++) {
        const x = W / 2 - 270 + i * 60, y = 672, done = i < this.idx, curr = i === this.idx;
        if (i < 9) { ctx.fillStyle = done ? '#ffd166' : '#495057'; ctx.fillRect(x, y - 3, 60, 6); }
        ctx.beginPath(); ctx.arc(x, y, curr ? 18 : 13, 0, TAU); ctx.fillStyle = done ? '#ffd166' : curr ? '#ff006e' : '#2b2d42'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#fff'; ctx.stroke();
        txt(ctx, done ? '✓' : i === 9 ? '★' : String(i + 1), x, y + 1, { size: curr ? 22 : 16, sw: 0, color: done ? '#1a1022' : '#fff', font: FONT_B });
      }
      txt(ctx, DIFF[Game.story.diff].name, W / 2 + 330, 672, { size: 22, align: 'left' });
    }
    if (this.t > 40 && Math.floor(this.t / 25) % 2) txt(ctx, 'PRESS ENTER / A TO FIGHT', W / 2, 520, { size: 30 });
  }
}

// ---------- 8. Fighting screen + 9. Pause menu ----------
class FightScene {
  constructor(cfg) {
    this.cfg = cfg; this.paused = false; this.showMoves = false;
    cfg.onEnd = (w, m) => this.onEnd(w, m);
    this.match = new Match(cfg);
    this.pm = new Menu([
      { label: 'RESUME', act: () => { this.paused = false; } },
      { label: 'MOVE LIST', act: () => { this.showMoves = true; } },
      { label: 'RESTART MATCH', act: () => { Game.go(new FightScene(Object.assign({}, this.cfg))); } },
      { label: 'QUIT TO MAIN MENU', act: () => { Game.go(new TitleScene(true)); } }
    ], { y: 260, w: 460 });
  }
  enter() { Sound.play(STAGES.find(s => s.id === this.cfg.stage).song); }
  onEnd(w, m) {
    this.ended = { w, stats: m.f.map(f => f.stats), time: m.timer };
    setTimeout(() => { }, 0);
  }
  update() {
    if (this.ended) { Game.go(new ResultScene(this.cfg, this.ended)); return; }
    const pauseP = [0, 1].some(p => !this.cfg.ai[p] && Input.state[p].pressed.pause);
    if (this.paused) {
      if (this.showMoves) { if (Input.menu.back || Input.menu.confirm || Input.mouse.click || pauseP) { this.showMoves = false; } return; }
      if (pauseP || Input.menu.back) { this.paused = false; return; }
      this.pm.update(); return;
    }
    if (pauseP || Input.mouse.click && hitR([W / 2 - 25, H - 58, 50, 44])) { this.paused = true; this.pm.i = 0; Sound.sfx.select(); return; }
    this.match.update();
  }
  draw(ctx) {
    this.match.draw(ctx);
    ctx.fillStyle = 'rgba(26,16,34,0.6)'; rrect(ctx, W / 2 - 25, H - 58, 50, 44, 10); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(W / 2 - 9, H - 48, 6, 24); ctx.fillRect(W / 2 + 3, H - 48, 6, 24);
    if (this.paused) {
      ctx.fillStyle = 'rgba(26,16,34,0.75)'; ctx.fillRect(0, 0, W, H);
      if (this.showMoves) { this.drawMoves(ctx); return; }
      txt(ctx, 'PAUSED', W / 2, 170, { size: 90, color: '#ffd166' });
      this.pm.draw(ctx);
      hint(ctx, 'Esc / Menu button to resume');
    }
  }
  drawMoves(ctx) {
    txt(ctx, 'MOVE LIST', W / 2, 60, { size: 60, color: '#ffd166' });
    this.match.f.forEach((f, i) => {
      const x = i ? W * 0.75 : W * 0.25, d = f.def, m = d.moves;
      panel(ctx, x - 290, 100, 580, 520);
      txt(ctx, d.name, x, 135, { size: 36, color: i ? '#4cc9f0' : '#ff6b6b', sw: 0 });
      const human = !this.cfg.ai[i];
      const k = Input.cfg.kb[i], pm = Input.cfg.pad[i], usePad = human && Input.cfg.device[i] === 'pad';
      const key = a => !human ? 'CPU' : usePad ? Input.BTN_NAMES[pm[a]] : Input.keyName(k[a][0]);
      const rows = [
        ['Light', key('light'), m.light.anim.toUpperCase()],
        ['Heavy', key('heavy'), m.heavy.anim.toUpperCase()],
        ['Jump attack', human ? key('up') + ' + ' + key('light') : 'CPU', m.air.anim.toUpperCase()],
        ['Special (40)', key('special'), m.special.name],
        ['Block', key('down'), guardName(d.guard)],
        ['Dodge', key('dodge'), d.dodge.toUpperCase()],
        ['Combo', '', 'L > L > L  or  L > H > SP']
      ];
      rows.forEach(([a, b, c], r) => { const y = 190 + r * 60; txt(ctx, a, x - 260, y, { size: 24, align: 'left', sw: 0 }); txt(ctx, b, x - 60, y, { size: 22, color: '#ffe066', sw: 0, align: 'left', font: FONT_B }); txt(ctx, c, x + 270, y, { size: 16, font: FONT_B, align: 'right', sw: 0, color: '#adb5bd' }); });
    });
    hint(ctx, 'Press any button to return');
  }
}

// ---------- 10/11. Victory and defeat screens ----------
class ResultScene {
  constructor(cfg, res) {
    this.cfg = cfg; this.res = res; this.t = 0;
    this.story = cfg.mode === 'story';
    this.win = res.w === 0;
    const items = [];
    if (this.story) {
      const st = Game.story;
      if (this.win) {
        st.idx++;
        if (st.idx >= 10) { this.complete = true; items.push({ label: 'CONTINUE', act: () => Game.go(new CompleteScene(cfg, res)) }); }
        else { Store.set('toonbrawl.story.v1', st); items.push({ label: 'NEXT STAGE ▶', act: () => Game.go(new StageIntroScene()) }); items.push({ label: 'SAVE & QUIT', act: () => Game.go(new TitleScene(true)) }); }
      } else {
        st.continues = (st.continues || 0) + 1; Store.set('toonbrawl.story.v1', st);
        items.push({ label: 'RETRY STAGE', act: () => Game.go(new StageIntroScene()) });
        items.push({ label: 'CHANGE DIFFICULTY', act: () => Game.go(new DiffChange()) });
        items.push({ label: 'QUIT TO MAIN MENU', act: () => Game.go(new TitleScene(true)) });
      }
    } else {
      items.push({ label: 'REMATCH', act: () => Game.go(new FightScene(Object.assign({}, cfg))) });
      items.push({ label: 'CHARACTER SELECT', act: () => Game.go(new CharSelectScene('versus')) });
      items.push({ label: 'MAIN MENU', act: () => Game.go(new TitleScene(true)) });
    }
    this.menu = new Menu(items, { y: 470, w: 440, h: 54, size: 32 });
  }
  enter() { Sound.play(this.win || !this.story ? 'victory' : 'select'); if (this.story && !this.win) Sound.sfx.lose(); else Sound.sfx.win(); }
  update() { this.t++; if (this.t > 40) this.menu.update(); }
  draw(ctx) {
    const W0 = this.res.w, wd = this.cfg.defs[W0], ld = this.cfg.defs[1 - W0];
    if (this.story && !this.win) {
      bg(ctx, this.t, '#2b2d42', '#3d405b');
      txt(ctx, 'DEFEAT', W / 2, 90, { size: 110, color: '#ff4d4d', sw: 14 });
      txt(ctx, 'Stage ' + (Game.story.idx + 1) + ' · ' + STAGES[Game.story.idx].name, W / 2, 158, { size: 26, font: FONT_B });
      Art.fighter(ctx, ld, 330, 430, 1, Pose.lose(ld.lose, this.t), { t: this.t, scale: 1.5 });
      Art.fighter(ctx, wd, W - 330, 430, -1, Pose.win(wd.win, this.t), { t: this.t, scale: wd.boss ? 1.2 : 1.5 });
      txt(ctx, wd.name + ': "' + wd.quote + '"', W / 2, H - 30, { size: 20, font: FONT_B, color: '#ffe066' });
      txt(ctx, "Don't give up! Your progress is saved.", W / 2, 440, { size: 22, font: FONT_B });
    } else {
      bg(ctx, this.t, '#ffbe0b', '#fb8500');
      const title = this.story ? (this.complete ? 'FINAL VICTORY!' : 'STAGE CLEAR!') : 'PLAYER ' + (W0 + 1) + ' WINS!';
      txt(ctx, title, W / 2, 90, { size: 100, color: '#fff', sw: 14 });
      txt(ctx, wd.name + ' — "' + wd.quote + '"', W / 2, 156, { size: 22, font: FONT_B, color: '#1a1022', sw: 0 });
      Art.fighter(ctx, wd, 330, 440, 1, Pose.win(wd.win, this.t), { t: this.t, scale: wd.boss ? 1.2 : 1.6 });
      Art.fighter(ctx, ld, W - 300, 440, -1, Pose.lose(ld.lose, this.t), { t: this.t, scale: ld.boss ? 1.0 : 1.2 });
      const s = this.res.stats[W0];
      panel(ctx, W / 2 - 220, 200, 440, 230);
      const rows = [['Hits landed', s.hits], ['Best combo', s.maxCombo + ' hits'], ['Specials used', s.specials], ['Attacks blocked', s.blocks]];
      if (this.story && !this.complete) rows.push(['Next opponent', Game.story.idx === 9 ? BOSS.name + ' (BOSS)' : CHARS[Game.story.order[Game.story.idx]].name]);
      rows.forEach(([a, b], i) => { txt(ctx, a, W / 2 - 196, 236 + i * 40, { size: 22, align: 'left', sw: 0 }); txt(ctx, String(b), W / 2 + 196, 236 + i * 40, { size: 22, align: 'right', color: '#ffd166', sw: 0 }); });
    }
    if (this.t > 40) this.menu.draw(ctx);
  }
}
class DiffChange {
  constructor() {
    this.t = 0;
    const set = d => () => { Game.story.diff = d; Store.set('toonbrawl.story.v1', Game.story); Game.go(new StageIntroScene()); };
    this.menu = new Menu([{ label: 'EASY', act: set('easy') }, { label: 'NORMAL', act: set('normal') }, { label: 'HARD', act: set('hard') }], { y: 260, w: 400, h: 66, size: 40 });
  }
  update() { this.t++; this.menu.update(); }
  draw(ctx) { bg(ctx, this.t, '#52b788', '#95d5b2'); heading(ctx, 'CHANGE DIFFICULTY', 'Applies from the current stage onward'); this.menu.draw(ctx); }
}

// ---------- 12. Game completion ----------
class CompleteScene {
  constructor(cfg, res) {
    this.t = 0; this.st = Game.story; this.def = CHARS[this.st.ci];
    const c = Store.get('toonbrawl.cleared.v1', {}); c[this.def.id] = Object.assign(c[this.def.id] || {}, { [this.st.diff]: true }); Store.set('toonbrawl.cleared.v1', c);
    Store.set('toonbrawl.story.v1', null);
    this.mins = Math.max(1, Math.round((Date.now() - (this.st.start || Date.now())) / 60000));
    this.conf = Array.from({ length: 120 }, () => ({ x: rnd(W), y: rnd(-H, 0), v: rnd(1.5, 4), r: rnd(TAU), c: pick(['#ff006e', '#ffbe0b', '#3a86ff', '#06d6a0', '#fff']) }));
    this.menu = new Menu([{ label: 'MAIN MENU', act: () => Game.go(new TitleScene(true)) }, { label: 'PLAY AGAIN', act: () => { Game.session.mode = 'story'; Game.go(new DifficultyScene()); } }], { y: 560, w: 400, h: 52, size: 32 });
  }
  enter() { Sound.play('ending'); Sound.announce('Congratulations! You are the champion!'); }
  update() { this.t++; for (const c of this.conf) { c.y += c.v; c.r += 0.1; if (c.y > H) c.y = -10; } if (this.t > 60) this.menu.update(); }
  draw(ctx) {
    bg(ctx, this.t, '#7209b7', '#f72585');
    Art.star(ctx, W / 2, 300, 230 + Math.sin(this.t * 0.05) * 10, '#ffd166');
    Art.fighter(ctx, this.def, W / 2, 470, 1, Pose.win(this.def.win, this.t), { t: this.t, scale: clamp(330 / this.def.height, 1.2, 2.2) });
    // crown
    Art.poly(ctx, [[W / 2 - 34, 120], [W / 2 - 40, 80], [W / 2 - 16, 100], [W / 2, 70], [W / 2 + 16, 100], [W / 2 + 40, 80], [W / 2 + 34, 120]], '#ffd166');
    txt(ctx, 'CONGRATULATIONS!', W / 2, 46, { size: 60 });
    txt(ctx, this.def.name + ' IS THE ' + TITLE + ' CHAMPION', W / 2, 500, { size: 38, color: '#ffe066' });
    txt(ctx, DIFF[this.st.diff].name + ' · ' + (this.st.continues || 0) + ' continues · about ' + this.mins + ' min', W / 2, 536, { size: 20, font: FONT_B });
    // defeated rivals parade
    const rivals = this.st.order.slice(0, 9).map(i => CHARS[i]).concat([BOSS]);
    rivals.forEach((d, i) => { const x = 90 + i * 30 + (i > 4 ? W - 420 : 0), y = 640 + Math.sin(this.t * 0.1 + i) * 4; Art.portrait(ctx, d, i > 4 ? W - 210 + (i - 5) * 44 : 70 + i * 44, y, 18, 'ko', this.t); });
    for (const c of this.conf) { ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.r); ctx.fillStyle = c.c; ctx.fillRect(-5, -3, 10, 6); ctx.restore(); }
    if (this.t > 60) this.menu.draw(ctx);
  }
}
