// input.js — keyboard, Xbox gamepad (HTML5 Gamepad API), bindings, menu input, mouse
'use strict';
const Input = (() => {
  const ACTIONS = ['left', 'right', 'up', 'down', 'light', 'heavy', 'special', 'dodge'];
  const ACTION_NAMES = {
    left: 'Move Left', right: 'Move Right', up: 'Jump', down: 'Block',
    light: 'Light Attack', heavy: 'Heavy Attack', special: 'Special Attack', dodge: 'Dodge'
  };
  const PAD_ACTIONS = ['up', 'light', 'heavy', 'special', 'down', 'dodge'];
  const BTN_NAMES = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'View', 'Menu', 'LS', 'RS', 'D-Up', 'D-Down', 'D-Left', 'D-Right', 'Xbox'];

  const DEF_KB = [
    { left: ['KeyA'], right: ['KeyD'], up: ['KeyW'], down: ['KeyS'], light: ['KeyF'], heavy: ['KeyG'], special: ['KeyH'], dodge: ['KeyR'] },
    { left: ['ArrowLeft'], right: ['ArrowRight'], up: ['ArrowUp'], down: ['ArrowDown'], light: ['Digit1', 'Numpad1'], heavy: ['Digit2', 'Numpad2'], special: ['Digit3', 'Numpad3'], dodge: ['Digit4', 'Numpad4'] }
  ];
  // Xbox standard mapping: A0 B1 X2 Y3 LB4 RB5
  const DEF_PAD = { up: 0, light: 1, heavy: 2, special: 3, down: 4, dodge: 5 };

  const clone = o => JSON.parse(JSON.stringify(o));
  const saved = Store.get('toonbrawl.input.v1', null);
  const cfg = {
    kb: saved && saved.kb ? saved.kb : clone(DEF_KB),
    pad: saved && saved.pad ? saved.pad : [clone(DEF_PAD), clone(DEF_PAD)],
    device: saved && saved.device ? saved.device : ['kb', 'kb']
  };
  function save() { Store.set('toonbrawl.input.v1', cfg); }
  function resetDefaults() { cfg.kb = clone(DEF_KB); cfg.pad = [clone(DEF_PAD), clone(DEF_PAD)]; save(); }

  const keys = new Set();
  const tapped = new Set(); // keys pressed since the last frame (catches very short taps)
  const down = c => keys.has(c) || tapped.has(c);
  let keyQueue = [];   // codes pressed this frame (for capture)
  let anyKeyPressed = false;
  const mouse = { x: 0, y: 0, moved: false, click: false, down: false };

  const BLOCK_DEFAULT = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Backspace', 'Tab']);
  window.addEventListener('keydown', e => {
    if (BLOCK_DEFAULT.has(e.code)) e.preventDefault();
    if (!e.repeat) { keyQueue.push(e.code); tapped.add(e.code); anyKeyPressed = true; }
    keys.add(e.code);
    if (typeof Sound !== 'undefined') Sound.unlock();
  });
  window.addEventListener('keyup', e => keys.delete(e.code));
  window.addEventListener('blur', () => keys.clear());

  let canvasEl = null;
  function attachCanvas(c) {
    canvasEl = c;
    const pos = e => {
      const r = c.getBoundingClientRect();
      mouse.x = (e.clientX - r.left) / r.width * W;
      mouse.y = (e.clientY - r.top) / r.height * H;
    };
    c.addEventListener('mousemove', e => { pos(e); mouse.moved = true; });
    c.addEventListener('mousedown', e => { pos(e); mouse.down = true; mouse.click = true; mouse.moved = true; if (typeof Sound !== 'undefined') Sound.unlock(); });
    window.addEventListener('mouseup', () => { mouse.down = false; });
    c.addEventListener('touchstart', e => { const t = e.touches[0]; pos(t); mouse.click = true; mouse.moved = true; if (typeof Sound !== 'undefined') Sound.unlock(); }, { passive: true });
  }

  // ---------- gamepads ----------
  let pads = [];            // connected gamepads (snapshot each frame)
  const padPrev = {};       // index -> previous button array
  const padPressed = {};    // index -> array of newly pressed buttons
  let padEvents = [];       // connect/disconnect messages
  window.addEventListener('gamepadconnected', e => { padEvents.push({ t: 'connected', id: e.gamepad.id, i: e.gamepad.index }); });
  window.addEventListener('gamepaddisconnected', e => { padEvents.push({ t: 'disconnected', id: e.gamepad.id, i: e.gamepad.index }); });

  function pollPads() {
    let list = [];
    try { list = navigator.getGamepads ? Array.from(navigator.getGamepads()) : []; } catch (e) { list = []; }
    pads = list.filter(p => p && p.connected);
    for (const p of pads) {
      const now = p.buttons.map(b => b.pressed || b.value > 0.5);
      const prev = padPrev[p.index] || now.map(() => false);
      padPressed[p.index] = now.map((v, i) => v && !prev[i]);
      padPrev[p.index] = now;
    }
  }
  function padName(p) {
    if (!p) return 'None';
    const id = p.id || 'Gamepad';
    const xbox = /xbox|xinput|045e/i.test(id);
    let n = id.replace(/\(.*?\)/g, '').replace(/\s+/g, ' ').trim();
    if (!n) n = 'Gamepad';
    if (n.length > 34) n = n.slice(0, 34) + '…';
    return (xbox ? 'Xbox: ' : '') + n;
  }
  function isXbox(p) { return p && /xbox|xinput|045e/i.test(p.id); }

  // Which pad belongs to player p: players that chose 'pad' take connected pads in order
  function padFor(p) {
    if (cfg.device[p] !== 'pad') return null;
    let slot = 0;
    for (let i = 0; i < p; i++) if (cfg.device[i] === 'pad') slot++;
    return pads[slot] || null;
  }
  function deviceOk(p) { return cfg.device[p] === 'kb' || !!padFor(p); }

  // ---------- per-player gameplay state ----------
  const state = [mk(), mk()];
  function mk() { const o = { held: {}, pressed: {}, prev: {} }; for (const a of ACTIONS) { o.held[a] = false; o.pressed[a] = false; o.prev[a] = false; } o.held.pause = o.pressed.pause = o.prev.pause = false; return o; }

  function readRaw(p) {
    const r = {};
    if (cfg.device[p] === 'kb' || !padFor(p)) {
      // keyboard (also used as fallback when the chosen pad is missing)
      for (const a of ACTIONS) r[a] = cfg.kb[p][a].some(down);
      r.pause = down('Escape') || (p === 0 && down('KeyP'));
      if (cfg.device[p] === 'pad') { /* fallback */ }
    } else {
      const pad = padFor(p), b = pad.buttons, ax = pad.axes;
      const bp = i => !!b[i] && (b[i].pressed || b[i].value > 0.5);
      const lx = ax[0] || 0, ly = ax[1] || 0;
      r.left = bp(14) || lx < -0.45;
      r.right = bp(15) || lx > 0.45;
      const m = cfg.pad[p];
      r.up = bp(m.up) || bp(12) || ly < -0.8;
      r.down = bp(m.down) || bp(13) || ly > 0.7;
      r.light = bp(m.light); r.heavy = bp(m.heavy); r.special = bp(m.special); r.dodge = bp(m.dodge);
      r.pause = bp(9) || down('Escape');
    }
    return r;
  }

  // ---------- menu input with auto-repeat ----------
  const rep = {};
  function repeatEdge(id, held) {
    const s = rep[id] || (rep[id] = { t: 0 });
    if (!held) { s.t = 0; return false; }
    s.t++;
    return s.t === 1 || (s.t > 20 && (s.t - 20) % 6 === 0);
  }
  let menu = {}, pmenu = [{}, {}];
  const kbHas = list => list.some(down);
  function padMenuRaw(pad) {
    const b = pad.buttons, ax = pad.axes, bp = i => !!b[i] && (b[i].pressed || b[i].value > 0.5);
    return {
      up: bp(12) || (ax[1] || 0) < -0.5, down: bp(13) || (ax[1] || 0) > 0.5,
      left: bp(14) || (ax[0] || 0) < -0.5, right: bp(15) || (ax[0] || 0) > 0.5,
      confirm: bp(0), back: bp(1), start: bp(9), x: bp(2), y: bp(3)
    };
  }
  const prevBtn = {};
  function edge(id, v) { const was = prevBtn[id]; prevBtn[id] = v; return v && !was; }

  function buildMenu() {
    // global: any keyboard or any pad
    let up = kbHas(['ArrowUp', 'KeyW']), down = kbHas(['ArrowDown', 'KeyS']), left = kbHas(['ArrowLeft', 'KeyA']), right = kbHas(['ArrowRight', 'KeyD']);
    let confirm = kbHas(['Enter', 'Space', 'NumpadEnter', 'KeyF', 'Digit1', 'Numpad1']);
    let back = kbHas(['Escape', 'Backspace', 'KeyG', 'Digit2', 'Numpad2']);
    let start = kbHas(['Escape', 'Enter']);
    for (const p of pads) {
      const m = padMenuRaw(p);
      up = up || m.up; down = down || m.down; left = left || m.left; right = right || m.right;
      confirm = confirm || m.confirm; back = back || m.back; start = start || m.start;
    }
    menu = {
      up: repeatEdge('g_up', up), down: repeatEdge('g_down', down), left: repeatEdge('g_left', left), right: repeatEdge('g_right', right),
      confirm: edge('g_confirm', confirm), back: edge('g_back', back), start: edge('g_start', start)
    };
    // per player (character select in versus)
    for (let p = 0; p < 2; p++) {
      let r;
      const pad = padFor(p);
      if (pad) {
        r = padMenuRaw(pad);
      } else {
        const k = cfg.kb[p];
        r = {
          up: kbHas(k.up), down: kbHas(k.down), left: kbHas(k.left), right: kbHas(k.right),
          confirm: kbHas(k.light) || (p === 0 ? kbHas(['Space']) : kbHas(['Enter', 'NumpadEnter'])),
          back: kbHas(k.heavy), start: false
        };
      }
      pmenu[p] = {
        up: repeatEdge(p + 'up', r.up), down: repeatEdge(p + 'down', r.down), left: repeatEdge(p + 'left', r.left), right: repeatEdge(p + 'right', r.right),
        confirm: edge(p + 'confirm', r.confirm), back: edge(p + 'back', r.back)
      };
    }
  }

  // ---------- capture for remapping ----------
  let capture = null; // {type:'key'|'pad', padIndex, cb}
  function captureKey(cb) { capture = { type: 'key', cb, skip: 1 }; }
  function capturePad(padIndex, cb) { capture = { type: 'pad', padIndex, cb, skip: 1 }; }
  function cancelCapture() { capture = null; }
  function capturing() { return !!capture; }

  function update() {
    pollPads();
    if (capture) {
      if (capture.skip > 0) { capture.skip--; }
      else if (capture.type === 'key' && keyQueue.length) {
        const code = keyQueue[0]; const c = capture; capture = null; c.cb(code);
      } else if (capture.type === 'pad') {
        if (keyQueue.includes('Escape')) { const c = capture; capture = null; c.cb(null); }
        else {
          const pr = padPressed[capture.padIndex];
          if (pr) { const i = pr.findIndex((v, idx) => v && idx < 12); if (i >= 0) { const c = capture; capture = null; c.cb(i); } }
        }
      }
      // swallow menu input while capturing
      menu = {}; pmenu = [{}, {}];
      for (const k in prevBtn) prevBtn[k] = true;
    } else {
      buildMenu();
    }
    for (let p = 0; p < 2; p++) {
      const s = state[p], r = readRaw(p);
      for (const a in r) { s.pressed[a] = r[a] && !s.prev[a]; s.held[a] = r[a]; s.prev[a] = r[a]; }
    }
  }
  function endFrame() { keyQueue = []; tapped.clear(); mouse.click = false; mouse.moved = false; anyKeyPressed = false; padEvents = []; }

  function anyPadPress() { for (const p of pads) { const pr = padPressed[p.index]; if (pr && pr.some(v => v)) return true; } return false; }
  function keyName(code) {
    if (!code) return '—';
    return code.replace(/^Key/, '').replace(/^Digit/, '').replace(/^Numpad/, 'Num ').replace('Arrow', '').replace('Left', 'Left').replace('ShiftLeft', 'L-Shift');
  }

  return {
    ACTIONS, ACTION_NAMES, PAD_ACTIONS, BTN_NAMES, cfg, save, resetDefaults, state, update, endFrame,
    get menu() { return menu; }, get pmenu() { return pmenu; }, mouse, attachCanvas,
    get pads() { return pads; }, padPressed, padName, isXbox, padFor, deviceOk,
    captureKey, capturePad, cancelCapture, capturing, keys, keyName,
    get anyKey() { return anyKeyPressed || anyPadPress(); }, get padEvents() { return padEvents; }
  };
})();
