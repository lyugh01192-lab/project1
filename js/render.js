// render.js — procedural cartoon character rendering: skeleton poses, faces, costumes, weapons
'use strict';
const Pose = (() => {
  const BASE = { lean: 0.06, aF: [0.7, 1.9], aB: [0.5, 2.1], lF: [0.3, -0.45], lB: [-0.25, -0.25], rot: 0, head: 0, wpn: 0, dy: 0, lie: 0, face: 'norm' };
  const JUMP = { aF: [1.2, 1.3], aB: [0.9, 1.5], lF: [0.9, -1.5], lB: [0.25, -1.1], lean: 0.1 };
  // Attack key poses: [windup, strike]
  const A = {
    jab: [{ aF: [0.6, 2.1], lean: 0.02 }, { aF: [1.57, 0.02], lean: 0.18, lF: [0.45, -0.4], face: 'angry' }],
    jab2: [{ aB: [0.5, 2.2] }, { aB: [1.57, 0.02], aF: [0.5, 2.1], lean: 0.24, face: 'angry' }],
    hook: [{ aF: [0.1, 1.3], lean: -0.15 }, { aF: [1.75, 0.35], aB: [0.2, 1.6], lean: 0.32, face: 'angry', lF: [0.5, -0.5] }],
    uppercut: [{ aF: [0.2, 0.7], lean: 0.25, lF: [0.6, -1.2], lB: [-0.2, -0.9] }, { aF: [3.0, 0.1], aB: [0.3, 1.2], lean: -0.12, lF: [0.25, -0.3], lB: [-0.35, -0.7], face: 'angry' }],
    kick: [{ lF: [1.2, -1.9], lean: -0.1 }, { lF: [1.62, -0.05], lean: -0.3, aF: [0.5, 1.6], aB: [-0.3, 1.0], face: 'angry' }],
    spinkick: [{ lF: [1.0, -1.7], lean: 0.25, aF: [1.6, 0.4], aB: [-1.2, 0.3] }, { lF: [2.15, -0.1], lB: [-0.1, -0.15], lean: -0.5, aF: [-0.6, 0.5], aB: [0.8, 0.6], face: 'angry' }],
    divekick: [{ lF: [1.2, -1.8], lB: [0.5, -1.6] }, { lF: [0.75, -0.1], lB: [0.1, -1.7], lean: 0.4, aF: [-0.6, 0.6], aB: [-0.7, 0.5], face: 'angry' }],
    airpunch: [{ aF: [0.5, 1.5], lF: [1.0, -1.6], lB: [0.6, -1.8] }, { aF: [1.15, 0.0], lF: [0.8, -1.4], lB: [0.4, -1.6], lean: 0.32, face: 'angry' }],
    shove: [{ aF: [0.6, 1.8], aB: [0.5, 1.9], lean: -0.1 }, { aF: [1.57, 0.1], aB: [1.4, 0.2], lean: 0.25, lF: [0.55, -0.5], face: 'angry' }],
    smash: [{ aF: [3.1, 0.2], aB: [3.0, 0.3], lean: -0.25, wpn: 0 }, { aF: [1.0, 0.1], aB: [0.9, 0.15], lean: 0.45, lF: [0.65, -0.9], lB: [-0.4, -0.5], face: 'angry', wpn: 0.4 }],
    splash: [{ aF: [2.6, 0.2], aB: [2.6, 0.2], lF: [0.4, -0.6] }, { rot: 1.2, aF: [2.0, 0], aB: [1.8, 0], lF: [0.2, -0.2], lB: [-0.1, -0.2], face: 'angry' }],
    zap: [{ aF: [0.4, 2.2], lean: -0.05 }, { aF: [1.62, -0.15], lean: 0.16, lF: [0.45, -0.45], face: 'angry' }],
    swing: [{ aF: [2.8, 0.3], lean: -0.15 }, { aF: [1.0, 0.3], lean: 0.3, lF: [0.5, -0.5], face: 'angry', wpn: 0.3 }],
    bigswing: [{ aF: [-0.6, 0.5], aB: [-0.4, 0.6], lean: -0.22 }, { aF: [1.8, 0.0], aB: [1.7, 0.0], lean: 0.36, lF: [0.6, -0.6], face: 'angry' }],
    plunge: [{ aF: [2.8, 0.2], lF: [1.0, -1.6], lB: [0.5, -1.6] }, { aF: [0.5, 0.0], lean: 0.3, lF: [0.9, -1.5], lB: [0.5, -1.6], face: 'angry', wpn: 0.5 }],
    poke: [{ aF: [0.8, 1.0], lean: -0.05 }, { aF: [1.57, 0.0], lean: 0.26, lF: [0.6, -0.6], face: 'angry', wpn: 0 }],
    airswing: [{ aF: [2.9, 0.2], lF: [1.0, -1.7], lB: [0.6, -1.8] }, { aF: [1.0, 0.1], lF: [0.9, -1.6], lB: [0.5, -1.7], lean: 0.35, face: 'angry', wpn: 0.4 }],
    belly: [{ lean: -0.05, aF: [0.5, 1.6], aB: [0.4, 1.7] }, { lean: -0.38, aF: [-0.8, 0.3], aB: [-0.9, 0.3], lF: [0.75, -0.5], lB: [-0.35, -0.3], face: 'angry' }],
    sweep: [{ lF: [0.3, -0.4], lean: 0.2, aF: [1.6, 0.5] }, { lF: [1.45, 0.05], lB: [0.7, -2.3], lean: 0.45, aF: [1.2, 0.0], aB: [0.2, 0.0], face: 'angry', wpn: 0.6 }],
    cast: [{ aF: [-0.3, 1.2], aB: [-0.4, 1.2], lean: -0.12 }, { aF: [1.6, -0.05], aB: [1.5, 0.0], lean: 0.16, lF: [0.55, -0.6], face: 'angry' }],
    throw: [{ aF: [3.4, 0.3], lean: -0.26 }, { aF: [1.3, 0.2], aB: [-0.3, 0.6], lean: 0.32, lF: [0.6, -0.6], face: 'angry' }],
    stomp: [{ lF: [1.3, -1.6], aF: [2.6, 0.4], aB: [2.5, 0.4], lean: -0.1 }, { lF: [0.45, -0.25], lB: [-0.5, -0.8], aF: [0.8, 0.2], aB: [0.7, 0.2], lean: 0.2, face: 'angry' }],
    knee: [{ lF: [0.8, -1.8], lean: 0.05 }, { lF: [1.9, -2.4], lean: -0.12, aF: [1.0, 1.5], aB: [0.9, 1.6], face: 'angry' }],
    slam: [{ aF: [3.0, 0.2], lean: -0.2 }, { aF: [0.55, 0.0], lean: 0.6, lF: [0.9, -1.4], lB: [-0.2, -1.4], face: 'angry' }],
    rush: [{ lean: 0.1, aF: [0.4, 1.8], lF: [0.6, -1.0], lB: [-0.2, -0.8] }, { lean: 0.55, aF: [1.5, 0.4], aB: [1.3, 0.5], lF: [0.9, -0.9], lB: [-0.8, -0.4], face: 'angry' }],
    groundpound: [{ aF: [2.9, 0.2], aB: [2.9, 0.2], lF: [1.0, -1.8], lB: [0.8, -1.8] }, { aF: [0.6, 0], aB: [0.6, 0], lean: 0.2, lF: [0.7, -1.0], lB: [0.3, -1.0], face: 'angry' }]
  };
  function mix(a, b, t) {
    const o = {};
    for (const k in a) {
      const va = a[k], vb = b[k] === undefined ? va : b[k];
      if (Array.isArray(va)) o[k] = [lerp(va[0], vb[0], t), lerp(va[1], vb[1], t)];
      else if (typeof va === 'number') o[k] = lerp(va, vb, t);
      else o[k] = t < 0.5 ? va : vb;
    }
    return o;
  }
  const full = p => Object.assign({}, BASE, p);
  const IDLE = full({});
  const JP = full(JUMP);
  const AF = {}; for (const k in A) AF[k] = [full(A[k][0]), full(A[k][1])];

  function idle(t, def) {
    const s = Math.sin(t * 0.09);
    return full({ lean: 0.06 + s * 0.02, aF: [0.7 + s * 0.05, 1.9], aB: [0.5 + s * 0.04, 2.1], lF: [0.3, -0.45 - s * 0.06], lB: [-0.25, -0.25 - s * 0.06] });
  }
  function walk(t, dir) {
    const s = Math.sin(t * 0.28 * dir);
    return full({
      lean: 0.1, lF: [0.2 + 0.45 * s, -0.35 - 0.55 * Math.max(0, -s)], lB: [-0.15 - 0.45 * s, -0.35 - 0.55 * Math.max(0, s)],
      aF: [0.7 + s * 0.12, 1.9], aB: [0.5 - s * 0.12, 2.1]
    });
  }
  function attackPose(f) {
    const m = f.move, k = AF[f.anim] ? f.anim : 'jab';
    const [w, s] = AF[k];
    const base = f.air ? JP : IDLE;
    const t = f.t;
    if (t < m.st) return mix(base, w, ease(t / Math.max(1, m.st)));
    if (t < m.st + m.ac) return s;
    return mix(s, f.air ? JP : IDLE, ease(clamp((t - m.st - m.ac) / Math.max(1, m.rc), 0, 1)));
  }

  function win(style, t) {
    const s = Math.sin(t * 0.15), c = Math.cos(t * 0.15);
    switch (style) {
      case 'flex': return full({ aF: [2.4 + s * 0.08, 2.3], aB: [2.4 - s * 0.08, 2.3], lean: 0, face: 'happy', lF: [0.4, -0.4], lB: [-0.4, -0.3] });
      case 'backflip': {
        const k = clamp(t / 40, 0, 1);
        if (k < 1) return full({ rot: -TAU * ease(k), dy: -Math.sin(k * Math.PI) * 140, air: true, lF: [1.4, -2.2], lB: [1.2, -2.2], aF: [1.4, 1.2], aB: [1.2, 1.4], face: 'happy' });
        return full({ aF: [2.8, 0.1], aB: [2.6, 0.1], face: 'happy', lean: -0.05 });
      }
      case 'chestbeat': return full({ aF: [1.0, 2.5 + s * 0.4], aB: [1.0, 2.5 - s * 0.4], lean: -0.12, head: -0.25, face: 'happy', lF: [0.45, -0.4], lB: [-0.45, -0.3] });
      case 'laugh': return full({ lean: -0.25 + 0.06 * Math.sin(t * 0.6), aF: [0.6, 1.4], aB: [0.5, 1.5], head: -0.35, face: 'happy' });
      case 'salute': return full({ aF: [2.2, 2.5], aB: [0.5, -0.9], lean: -0.04, face: 'happy', lF: [0.1, 0], lB: [-0.1, 0] });
      case 'cheer': { const h = Math.abs(Math.sin(t * 0.18)); return full({ dy: -h * 40, aF: [2.8 + s * 0.2, 0.2], aB: [2.6 - s * 0.2, 0.2], face: 'happy', lF: [0.3 + h * 0.4, -0.6 * h], lB: [-0.2, -0.8 * h], air: true }); }
      case 'chefkiss': { const k = (t % 70) / 70; return k < 0.5 ? full({ aF: [1.7, 2.8], face: 'happy', lean: 0.05 }) : full({ aF: [2.3, 0.3], aB: [0.6, 1.4], face: 'happy', lean: -0.1 }); }
      case 'float': return full({ dy: -50 - 10 * s, air: true, aF: [2.0, 0.3], aB: [1.9, 0.3], lF: [0.15, -0.3], lB: [0.0, -0.4], face: 'happy', lean: -0.05 });
      case 'swordup': return full({ aF: [3.05, 0.05], aB: [0.6, 1.0], lean: -0.05, face: 'happy', lF: [0.45, -0.4], lB: [-0.45, -0.3] });
      case 'dance': return full({ lean: 0.2 * s, aF: [2.0 + s, 0.8], aB: [1.4 - s, 1.2], lF: [0.3 + 0.3 * c, -0.5 - 0.3 * Math.max(0, c)], lB: [-0.3 + 0.3 * c, -0.4], face: 'happy', dy: -Math.abs(c) * 6 });
      case 'spin': return full({ aF: [1.9, 0.2], aB: [1.9, 0.2], lean: 0.1 * s, face: 'happy', flip: Math.floor(t / 9) % 2 === 1, lF: [0.1, 0], lB: [-0.1, 0] });
      case 'roar': return full({ lean: -0.3, aF: [2.4 + s * 0.1, 0.6], aB: [2.3 - s * 0.1, 0.6], head: -0.3, face: 'angry', lF: [0.5, -0.5], lB: [-0.5, -0.4] });
    }
    return full({ face: 'happy', aF: [2.8, 0.2] });
  }
  function lose(style, t) {
    switch (style) {
      case 'dizzy': case 'smoke': case 'sparks': return full({ lF: [1.5, 0.1], lB: [1.3, 0.2], lean: -0.25, aF: [0.25, 0.3], aB: [0.15, 0.3], head: 0.3 * Math.sin(t * 0.1), face: 'ko', stars: style === 'dizzy', smoke: style === 'smoke', sparks: style === 'sparks' });
      case 'kneel': return full({ lB: [0.05, -1.57], lF: [1.4, -1.4], lean: 0.35, aF: [0.2, 0.2], aB: [0.1, 0.2], head: 0.35, face: 'hurt', tears: true });
      case 'timber': { const k = clamp(t / 45, 0, 1); return full({ lie: (k * k) * 1.5, lF: [0, 0], lB: [0, 0], lean: 0, aF: [0.1, 0], aB: [0.1, 0], face: 'ko' }); }
      case 'flat': { const k = clamp(t / 20, 0, 1); return full({ lie: -1.5 * ease(k), aF: [2.6, 0.2], aB: [2.2, 0.3], lF: [0.2, -0.2], lB: [-0.1, -0.1], face: 'ko', lean: 0 }); }
      case 'pile': { const k = clamp(t / 25, 0, 1); return full({ lB: [0.05, -1.57], lF: [1.5, -1.45], lean: 0.75 * k, aF: [0.1, 0], aB: [0.05, 0], head: 0.6 * k, face: 'ko', sparks: true }); }
      case 'frozen': return full({ aF: [1.25, 2.3], aB: [1.05, 2.45], lean: -0.08, face: 'hurt', frozen: clamp(t / 30, 0, 1), shiver: true });
      case 'crumble': { const k = clamp((t - 40) / 30, 0, 1); return full({ lB: [0.05, -1.57], lF: [1.4, -1.4], lean: 0.35, lie: k * 1.4, aF: [0.2, 0.2], face: 'ko' }); }
    }
    return full({ lie: -1.5, face: 'ko' });
  }

  function get(f) {
    const t = f.t, st = f.state;
    switch (st) {
      case 'idle': return idle(f.age, f.def);
      case 'walk': return walk(f.age, f.walkDir * f.facing);
      case 'jump': return f.vy < 0 ? JP : mix(JP, full({ lF: [0.5, -0.6], lB: [-0.2, -0.4], aF: [1.3, 1.0], aB: [1.0, 1.2] }), clamp(f.vy / 10, 0, 1));
      case 'attack': return attackPose(f);
      case 'block': case 'blockstun': return full({ aF: [1.25, 2.3], aB: [1.05, 2.45], lean: -0.08 - (st === 'blockstun' ? 0.08 : 0), lF: [0.45, -0.7], lB: [-0.4, -0.4], head: 0.15, face: 'angry' });
      case 'hitstun': return full({ lean: -0.42, aF: [0.3, 0.6], aB: [-0.2, 0.4], lF: [0.35, -0.3], lB: [-0.3, -0.3], head: -0.35, face: 'hurt', air: f.y < -1 });
      case 'fall': return full({ rot: -Math.min(t * 0.12, 1.3), aF: [2.2, 0.5], aB: [2.6, 0.4], lF: [0.8, -0.4], lB: [0.3, -0.6], face: 'hurt', air: true });
      case 'down': return full({ lie: -1.5, aF: [2.6, 0.3], aB: [2.2, 0.3], lF: [0.2, -0.3], lB: [-0.1, -0.2], face: f.hp <= 0 ? 'ko' : 'hurt' });
      case 'getup': return mix(full({ lie: -1.5, aF: [2.6, 0.3], lF: [0.9, -1.6], lB: [0.6, -1.4] }), IDLE, ease(clamp(t / 18, 0, 1)));
      case 'dodge': {
        const d = f.def.dodge, k = clamp(t / f.dodgeLen, 0, 1);
        if (d === 'roll') return full({ rot: TAU * ease(k), lF: [1.6, -2.4], lB: [1.4, -2.4], aF: [1.4, 1.6], aB: [1.2, 1.8], lean: 0.6, dy: -4 });
        if (d === 'slide') return full({ lean: -0.7, lF: [1.5, 0], lB: [1.0, -0.8], aF: [-0.8, 0.4], aB: [-0.6, 0.4], face: 'angry' });
        if (d === 'moonwalk') return walk(t * 1.4, -1);
        if (d === 'teleport') return full({ lean: 0.1, aF: [1.4, 1.2], aB: [1.2, 1.4] });
        return full({ lean: -0.25, lF: [0.6, -0.4], lB: [-0.6, -0.4], aF: [1.2, 2.0], aB: [1.0, 2.2] }); // backstep
      }
      case 'intro': return t < 40 ? mix(full({ lean: -0.2, aF: [2.6, 0.4], aB: [0.4, 1.8], face: 'happy' }), idle(f.age), clamp(t / 40, 0, 1)) : idle(f.age);
      case 'win': return win(f.def.win, t);
      case 'lose': return lose(f.def.lose, t);
      case 'land': return full({ lF: [0.6, -1.1], lB: [-0.2, -0.9], lean: 0.15 });
      case 'parried': return full({ lean: -0.35, aF: [2.6, 0.4], aB: [2.4, 0.5], face: 'hurt', stars: true });
    }
    return IDLE;
  }
  return { get, idle, win, lose, full };
})();

const Art = (() => {
  const dir = a => [Math.sin(a), Math.cos(a)];
  const ARMC = {
    rocco: ['skin', 'skin'], miko: ['top', 'skin'], bruno: ['top', 'skin'], voltz: ['top', 'top'], coral: ['top', 'top'],
    pip: ['top', 'skin'], gustavo: ['top', 'top'], luna: ['top', 'skin'], clank: ['top', 'top'], dj: ['top', 'top'], yuki: ['top', 'top'], gorvax: ['skin', 'skin']
  };
  let flash = false;
  const C = c => flash ? '#ffffff' : c;

  function limb(ctx, pts, w, col) {
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.strokeStyle = OUT; ctx.lineWidth = w + 6; ctx.stroke();
    ctx.strokeStyle = C(col); ctx.lineWidth = w; ctx.stroke();
  }
  function seg(ctx, a, b, w, col) { limb(ctx, [a, b], w, col); }
  function circ(ctx, x, y, r, col, lw = 3) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU);
    ctx.fillStyle = C(col); ctx.fill(); if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = OUT; ctx.stroke(); }
  }
  function ell(ctx, x, y, rx, ry, rot, col, lw = 3) {
    ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU);
    ctx.fillStyle = C(col); ctx.fill(); if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = OUT; ctx.stroke(); }
  }
  function poly(ctx, pts, col, lw = 3) {
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath(); ctx.fillStyle = C(col); ctx.fill();
    if (lw) { ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.strokeStyle = OUT; ctx.stroke(); }
  }

  // ---------- faces ----------
  function face(ctx, def, r, expr) {
    const id = def.id;
    if (id === 'clank') { // visor slit with glowing eyes
      ctx.fillStyle = '#111'; rrect(ctx, -r * 0.1, -r * 0.28, r * 1.0, r * 0.3, 4); ctx.fill();
      ctx.fillStyle = flash ? '#fff' : (expr === 'ko' ? '#555' : '#7df9ff');
      if (expr === 'ko') { ctx.font = 'bold ' + (r * 0.3) + 'px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('x  x', r * 0.4, -r * 0.04); }
      else { ctx.fillRect(r * 0.15, -r * 0.2, r * 0.18, r * 0.12); ctx.fillRect(r * 0.55, -r * 0.2, r * 0.18, r * 0.12); }
      return;
    }
    const ex = [r * 0.14, r * 0.56], ey = -r * 0.12;
    ctx.lineWidth = 3; ctx.strokeStyle = OUT; ctx.lineCap = 'round';
    const pupil = id === 'gorvax' ? '#ff3b3b' : '#1a1022';
    for (let i = 0; i < 2; i++) {
      const x = ex[i], s = i === 0 ? 0.85 : 1;
      if (expr === 'ko') { ctx.beginPath(); ctx.moveTo(x - 6, ey - 6); ctx.lineTo(x + 6, ey + 6); ctx.moveTo(x + 6, ey - 6); ctx.lineTo(x - 6, ey + 6); ctx.stroke(); }
      else if (expr === 'hurt') { ctx.beginPath(); ctx.moveTo(x - 6, ey - 5); ctx.lineTo(x + 4, ey); ctx.lineTo(x - 6, ey + 5); ctx.stroke(); }
      else if (expr === 'happy') { ctx.beginPath(); ctx.arc(x, ey + 3, 6, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
      else {
        ell(ctx, x, ey, r * 0.15 * s, r * 0.21 * s, 0, id === 'gorvax' ? '#ffe066' : '#fff', 2.5);
        ctx.beginPath(); ctx.arc(x + r * 0.06, ey + 1, r * 0.08 * s, 0, TAU); ctx.fillStyle = pupil; ctx.fill();
        ctx.beginPath(); ctx.arc(x + r * 0.08, ey - 2, r * 0.03, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill();
      }
    }
    // brows
    if (expr === 'angry' || id === 'gorvax' || id === 'rocco') {
      ctx.lineWidth = 4; ctx.beginPath();
      ctx.moveTo(ex[0] - 8, ey - r * 0.32); ctx.lineTo(ex[0] + 7, ey - r * 0.2);
      ctx.moveTo(ex[1] - 7, ey - r * 0.2); ctx.lineTo(ex[1] + 9, ey - r * 0.34); ctx.stroke();
    }
    // nose
    ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(r * 0.86, -r * 0.02); ctx.quadraticCurveTo(r * 1.02, r * 0.12, r * 0.82, r * 0.18); ctx.stroke();
    // mouth
    const mx = r * 0.5, my = r * 0.45;
    ctx.lineWidth = 3;
    if (expr === 'angry') { ctx.fillStyle = '#fff'; rrect(ctx, mx - r * 0.25, my - r * 0.08, r * 0.5, r * 0.18, 3); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(mx - r * 0.25, my + 0.01); ctx.lineTo(mx + r * 0.25, my + 0.01); ctx.lineWidth = 1.5; ctx.stroke(); }
    else if (expr === 'hurt' || expr === 'ko') { ell(ctx, mx, my + 2, r * 0.13, r * 0.16, 0, '#7a1f2b', 2.5); }
    else if (expr === 'happy') { ctx.beginPath(); ctx.arc(mx, my - r * 0.1, r * 0.26, 0.15 * Math.PI, 0.85 * Math.PI); ctx.closePath(); ctx.fillStyle = '#7a1f2b'; ctx.fill(); ctx.stroke(); }
    else { ctx.beginPath(); ctx.moveTo(mx - r * 0.18, my); ctx.quadraticCurveTo(mx, my + r * 0.12, mx + r * 0.2, my - r * 0.04); ctx.stroke(); }
    if (id === 'gorvax') { // fangs
      ctx.fillStyle = '#fff'; poly(ctx, [[mx - r * 0.2, my], [mx - r * 0.12, my + r * 0.22], [mx - r * 0.05, my]], '#fff', 1.5); poly(ctx, [[mx + r * 0.08, my], [mx + r * 0.16, my + r * 0.22], [mx + r * 0.24, my]], '#fff', 1.5);
    }
  }

  // ---------- head accessories (head-local, facing right) ----------
  const HEAD_BACK = { // drawn before the head circle
    miko(ctx, r, c, t) { const sw = Math.sin(t * 0.12) * 6; poly(ctx, [[-r * 0.6, -r * 0.5], [-r * 2.0, -r * 0.1 + sw], [-r * 2.3, r * 0.6 + sw], [-r * 0.7, r * 0.1]], c.hair); },
    voltz(ctx, r, c) { for (const [x, y, s] of [[-r * 0.9, -r * 0.5, 0.55], [-r * 0.5, -r * 1.0, 0.6], [r * 0.1, -r * 1.1, 0.5], [-r * 1.0, r * 0.1, 0.45], [r * 0.6, -r * 0.9, 0.4]]) circ(ctx, x, y, r * s, c.hair); },
    coral(ctx, r, c) { for (let i = 0; i < 5; i++) circ(ctx, -r * 0.7 - (i % 2) * r * 0.25, -r * 0.4 + i * r * 0.38, r * 0.4, c.hair); },
    luna(ctx, r, c, t) { const sw = Math.sin(t * 0.08) * 4; poly(ctx, [[-r * 0.2, -r * 0.8], [-r * 1.3, -r * 0.2], [-r * 1.4 + sw, r * 1.8], [-r * 0.4 + sw, r * 1.6], [r * 0.1, r * 0.2]], c.hair); },
    yuki(ctx, r, c) { circ(ctx, 0, 0, r * 1.28, '#f8f9fa'); circ(ctx, -r * 0.7, -r * 1.05, r * 0.35, '#f8f9fa'); circ(ctx, r * 0.5, -r * 1.15, r * 0.35, '#f8f9fa'); },
    gorvax(ctx, r, c) { poly(ctx, [[-r * 0.5, -r * 0.6], [-r * 1.3, -r * 1.7], [-r * 0.2, -r * 0.9]], '#f1e3c8'); poly(ctx, [[r * 0.3, -r * 0.8], [r * 0.6, -r * 1.9], [r * 0.8, -r * 0.6]], '#f1e3c8'); }
  };
  const HEAD_FRONT = {
    rocco(ctx, r, c, t) {
      poly(ctx, [[-r * 0.9, -r * 0.3], [-r * 1.1, -r * 0.9], [-r * 0.5, -r * 0.8], [-r * 0.5, -r * 1.3], [0, -r * 0.9], [r * 0.3, -r * 1.25], [r * 0.5, -r * 0.8], [r * 0.95, -r * 0.7], [r * 0.6, -r * 0.45], [-r * 0.6, -r * 0.4]], c.hair);
      ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.clip(); ctx.fillStyle = C('#e63946'); ctx.fillRect(-r, -r * 0.62, r * 2, r * 0.26); ctx.restore();
      const sw = Math.sin(t * 0.15) * 5;
      poly(ctx, [[-r * 0.95, -r * 0.5], [-r * 1.8, -r * 0.7 + sw], [-r * 1.7, -r * 0.3 + sw]], '#e63946', 2.5);
      poly(ctx, [[-r * 0.95, -r * 0.45], [-r * 1.6, -r * 0.1 + sw], [-r * 1.4, r * 0.1 + sw]], '#e63946', 2.5);
    },
    miko(ctx, r, c) {
      ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.clip();
      ctx.fillStyle = C(c.hair); ctx.fillRect(-r, -r, r * 2, r * 0.55);
      ctx.fillStyle = C('#2a9d8f'); ctx.fillRect(-r, r * 0.18, r * 2.2, r);
      ctx.restore();
      ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.lineWidth = 3; ctx.strokeStyle = OUT; ctx.stroke();
      ctx.fillStyle = C('#adb5bd'); rrect(ctx, r * 0.05, -r * 0.62, r * 0.6, r * 0.22, 3); ctx.fill(); ctx.stroke();
    },
    bruno(ctx, r, c) {
      poly(ctx, [[-r * 0.2, r * 0.05], [r * 1.05, r * 0.1], [r * 0.95, r * 0.7], [r * 0.4, r * 1.3], [-r * 0.4, r * 1.1], [-r * 0.8, r * 0.4]], c.hair);
      ctx.fillStyle = C('#7a1f1f'); ctx.beginPath(); ctx.arc(r * 0.55, r * 0.42, r * 0.12, 0, TAU); ctx.fill();
      ell(ctx, 0, -r * 0.6, r * 1.02, r * 0.52, 0, '#c0392b'); ctx.fillStyle = C('#222'); ctx.fillRect(-r * 0.95, -r * 0.42, r * 1.9, r * 0.14);
      circ(ctx, -r * 0.2, -r * 1.15, r * 0.22, '#f1f1f1');
    },
    voltz(ctx, r, c) {
      ctx.fillStyle = C('#495057'); ctx.fillRect(-r, -r * 0.62, r * 2, r * 0.14);
      circ(ctx, r * 0.2, -r * 0.55, r * 0.26, '#ffe066'); circ(ctx, r * 0.72, -r * 0.55, r * 0.24, '#ffe066');
      ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.arc(r * 0.14, -r * 0.62, r * 0.08, 0, TAU); ctx.fill();
    },
    coral(ctx, r, c) {
      poly(ctx, [[r * 0.25, -r * 0.35], [r * 0.85, -r * 0.3], [r * 0.6, -r * 0.05]], '#111', 0);
      ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-r * 0.6, -r * 0.6); ctx.lineTo(r * 0.9, -r * 0.1); ctx.stroke();
      ctx.fillStyle = C('#111'); ctx.beginPath(); ctx.ellipse(r * 0.14, -r * 0.12, r * 0.18, r * 0.16, 0, 0, TAU); ctx.fill();
      poly(ctx, [[-r * 1.4, -r * 0.55], [-r * 0.6, -r * 1.5], [r * 0.4, -r * 1.65], [r * 1.4, -r * 0.6], [r * 0.4, -r * 0.85], [-r * 0.4, -r * 0.8]], '#2b2d42');
      ctx.strokeStyle = C('#f4d35e'); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-r * 1.25, -r * 0.6); ctx.lineTo(-r * 0.4, -r * 0.86); ctx.lineTo(r * 0.4, -r * 0.9); ctx.lineTo(r * 1.25, -r * 0.65); ctx.stroke();
      circ(ctx, 0, -r * 1.2, r * 0.14, '#f1f1f1', 2);
    },
    pip(ctx, r, c) {
      ctx.fillStyle = C('#e07a5f'); for (const [x, y] of [[r * 0.3, r * 0.2], [r * 0.45, r * 0.25], [r * 0.7, r * 0.18]]) { ctx.beginPath(); ctx.arc(x, y, 2, 0, TAU); ctx.fill(); }
      poly(ctx, [[-r * 1.02, -r * 0.25], [-r * 0.9, -r * 0.9], [0, -r * 1.15], [r * 0.9, -r * 0.8], [r * 1.0, -r * 0.4]], '#81b29a');
      poly(ctx, [[r * 0.6, -r * 0.5], [r * 1.6, -r * 0.45], [r * 1.5, -r * 0.3], [r * 0.6, -r * 0.3]], '#5a8f74');
      circ(ctx, -r * 0.1, -r * 0.75, r * 0.22, '#adb5bd'); circ(ctx, r * 0.35, -r * 0.78, r * 0.2, '#adb5bd');
      circ(ctx, -r * 0.1, -r * 0.75, r * 0.12, '#4cc9f0', 0); circ(ctx, r * 0.35, -r * 0.78, r * 0.1, '#4cc9f0', 0);
    },
    gustavo(ctx, r, c) {
      ctx.lineWidth = 3; ctx.strokeStyle = OUT; ctx.fillStyle = C('#2b2d42');
      ctx.beginPath(); ctx.moveTo(r * 0.5, r * 0.25); ctx.bezierCurveTo(r * 0.9, r * 0.1, r * 1.3, r * 0.4, r * 1.1, r * 0.05); ctx.bezierCurveTo(r * 1.0, r * 0.45, r * 0.6, r * 0.45, r * 0.5, r * 0.32);
      ctx.bezierCurveTo(r * 0.3, r * 0.45, -r * 0.2, r * 0.5, -r * 0.1, r * 0.1); ctx.bezierCurveTo(0, r * 0.35, r * 0.3, r * 0.2, r * 0.5, r * 0.25); ctx.fill(); ctx.stroke();
      poly(ctx, [[-r * 0.85, -r * 0.55], [-r * 0.9, -r * 1.2], [r * 0.9, -r * 1.2], [r * 0.85, -r * 0.55]], '#fff');
      for (const [x, y, s] of [[-r * 0.6, -r * 1.4, 0.5], [0, -r * 1.6, 0.6], [r * 0.6, -r * 1.4, 0.5]]) circ(ctx, x, y, r * s, '#fff');
    },
    luna(ctx, r, c) {
      poly(ctx, [[-r * 1.7, -r * 0.45], [r * 1.7, -r * 0.55], [r * 1.2, -r * 0.8], [-r * 1.2, -r * 0.75]], '#3c1361');
      poly(ctx, [[-r * 0.95, -r * 0.75], [r * 0.95, -r * 0.8], [r * 0.2, -r * 2.2], [-r * 0.8, -r * 2.9], [-r * 0.3, -r * 1.9]], '#6a3d9a');
      ctx.fillStyle = C('#ffd60a'); ctx.fillRect(-r * 0.9, -r * 1.05, r * 1.8, r * 0.18);
      ctx.beginPath(); ctx.arc(0, -r * 1.5, r * 0.22, 0, TAU); ctx.fill(); ctx.fillStyle = C('#6a3d9a'); ctx.beginPath(); ctx.arc(r * 0.09, -r * 1.55, r * 0.2, 0, TAU); ctx.fill();
    },
    clank(ctx, r, c, t) {
      const sw = Math.sin(t * 0.1) * 4;
      poly(ctx, [[-r * 0.1, -r * 0.95], [-r * 0.9 + sw, -r * 1.7], [-r * 1.6 + sw, -r * 1.2], [-r * 0.6, -r * 0.8]], c.hair);
      ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-r * 0.9, r * 0.2); ctx.lineTo(r * 0.95, r * 0.2); ctx.stroke();
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(r * (0.3 + i * 0.22), r * 0.45, 2.5, 0, TAU); ctx.fillStyle = C('#333'); ctx.fill(); }
    },
    dj(ctx, r, c) {
      ctx.fillStyle = C('#111'); rrect(ctx, r * 0.0, -r * 0.3, r * 0.95, r * 0.32, 6); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(r * 0.15, -r * 0.24, r * 0.2, r * 0.07);
      poly(ctx, [[-r * 1.02, -r * 0.3], [-r * 0.9, -r * 0.95], [r * 0.2, -r * 1.12], [r * 1.0, -r * 0.55], [r * 0.9, -r * 0.35]], '#111');
      poly(ctx, [[-r * 0.9, -r * 0.4], [-r * 1.8, -r * 0.45], [-r * 1.75, -r * 0.2], [-r * 0.9, -r * 0.2]], '#ff006e');
      ctx.strokeStyle = C('#ff006e'); ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(-r * 0.1, -r * 0.1, r * 1.08, Math.PI * 1.15, Math.PI * 1.75); ctx.stroke();
      ell(ctx, -r * 0.15, r * 0.05, r * 0.32, r * 0.42, 0, '#ff006e');
    },
    yuki(ctx, r, c) {
      ctx.fillStyle = C('#ffadc6'); ctx.beginPath(); ctx.arc(r * 0.7, r * 0.25, r * 0.13, 0, TAU); ctx.fill();
      ctx.strokeStyle = C('#ced4da'); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, r * 1.15, Math.PI * 1.25, Math.PI * 1.8); ctx.stroke();
    },
    gorvax(ctx, r, c) {
      poly(ctx, [[-r * 0.7, -r * 0.75], [-r * 0.8, -r * 1.45], [-r * 0.35, -r * 1.1], [0, -r * 1.6], [r * 0.35, -r * 1.1], [r * 0.8, -r * 1.45], [r * 0.7, -r * 0.75]], '#ffd166');
      circ(ctx, 0, -r * 1.0, r * 0.1, '#ff3b3b', 2);
    }
  };
  // drawn on top of head circle for helmets: Clank's helmet replaces skin
  function headShape(ctx, def, r) {
    if (def.id === 'clank') { circ(ctx, 0, 0, r, '#9aa5b1'); return; }
    if (def.id === 'gorvax') { ell(ctx, 0, 0, r * 1.05, r, 0, def.col.skin); return; }
    circ(ctx, 0, 0, r, def.col.skin);
    // ear
    if (!['yuki', 'luna', 'dj'].includes(def.id)) ell(ctx, -r * 0.2, r * 0.05, r * 0.16, r * 0.22, 0, def.col.skin, 2.5);
  }
  function drawHead(ctx, def, r, expr, t) {
    if (HEAD_BACK[def.id]) HEAD_BACK[def.id](ctx, r, def.col, t);
    headShape(ctx, def, r);
    face(ctx, def, r, expr);
    if (HEAD_FRONT[def.id]) HEAD_FRONT[def.id](ctx, r, def.col, t);
  }

  // ---------- torso accessories (torso-local: hip at 0,0, neck at 0,-T) ----------
  const BODY = {
    rocco(ctx, b, c) { ctx.fillStyle = C('#ffd166'); ctx.fillRect(-b.hw * 0.55 - 2, -10, b.hw * 1.1 + 4, 12); ctx.strokeStyle = OUT; ctx.lineWidth = 2.5; ctx.strokeRect(-b.hw * 0.55 - 2, -10, b.hw * 1.1 + 4, 12); circ(ctx, 6, -4, 7, '#ffbe0b', 2.5); },
    miko(ctx, b, c) { ctx.fillStyle = C('#e9c46a'); ctx.fillRect(-b.hw * 0.55, -14, b.hw * 1.1, 9); poly(ctx, [[-4, -T(b) * 0.95], [10, -T(b) * 0.5], [4, -T(b) * 0.95]], '#21867a', 2); },
    bruno(ctx, b, c) {
      ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = C('#111');
      for (let y = -b.torso + 10; y < -10; y += 16) ctx.fillRect(-b.tw * 0.5, y, b.tw, 5);
      for (let x = -b.tw * 0.4; x < b.tw * 0.5; x += 18) ctx.fillRect(x, -b.torso, 5, b.torso - 8);
      ctx.restore();
      ctx.strokeStyle = C('#3b2a20'); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-b.tw * 0.2, -b.torso + 4); ctx.lineTo(-b.hw * 0.3, -4); ctx.moveTo(b.tw * 0.25, -b.torso + 4); ctx.lineTo(b.hw * 0.4 + b.belly * 0.5, -4); ctx.stroke();
    },
    voltz(ctx, b, c) {
      poly(ctx, [[-4, -b.torso + 2], [6, -b.torso + 2], [3, -b.torso * 0.45], [0, -b.torso * 0.4]], '#e63946', 2);
      ctx.fillStyle = C('#4361ee'); ctx.fillRect(b.tw * 0.12, -b.torso * 0.62, 4, 14); ctx.fillStyle = C('#f72585'); ctx.fillRect(b.tw * 0.12 + 6, -b.torso * 0.62, 4, 12);
      ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.strokeRect(b.tw * 0.08, -b.torso * 0.55, 16, 14);
    },
    coral(ctx, b, c) { ctx.fillStyle = C('#3b2a20'); ctx.fillRect(-b.hw * 0.6, -14, b.hw * 1.2, 10); for (let i = 0; i < 3; i++) circ(ctx, b.tw * 0.25, -b.torso * 0.8 + i * 14, 3.5, '#f4d35e', 1.5); circ(ctx, 4, -9, 6, '#f4d35e', 2); },
    pip(ctx, b, c) { ctx.strokeStyle = OUT; ctx.lineWidth = 2.5; ctx.strokeRect(0, -b.torso * 0.6, 14, 12); ctx.fillStyle = C('#3d405b'); ctx.fillRect(-b.hw * 0.55, -10, b.hw * 1.1, 7); },
    gustavo(ctx, b, c) { for (let i = 0; i < 3; i++) { circ(ctx, b.belly * 0.5 + 2, -b.torso * 0.75 + i * 16, 3.5, '#adb5bd', 1.5); circ(ctx, b.belly * 0.5 + 16, -b.torso * 0.75 + i * 16, 3.5, '#adb5bd', 1.5); } poly(ctx, [[-10, -b.torso + 2], [16, -b.torso + 2], [8, -b.torso + 22]], '#e63946', 2.5); },
    luna(ctx, b, c) { circ(ctx, 6, -b.torso * 0.72, 6, '#ffd60a', 2); ctx.fillStyle = C('#ffd60a'); ctx.fillRect(-b.hw * 0.6, -8, b.hw * 1.2, 6); },
    clank(ctx, b, c) { ctx.strokeStyle = OUT; ctx.lineWidth = 2; for (let y = -b.torso * 0.7; y < 0; y += 13) { ctx.beginPath(); ctx.moveTo(-b.tw * 0.45, y); ctx.lineTo(b.tw * 0.45, y); ctx.stroke(); } ctx.fillStyle = C('#f7b801'); ctx.fillRect(0, -b.torso * 0.8, 6, 24); ctx.fillRect(-7, -b.torso * 0.7, 20, 6); },
    dj(ctx, b, c) { ctx.strokeStyle = OUT; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-8, -b.torso * 0.35); ctx.lineTo(b.tw * 0.4, -b.torso * 0.35); ctx.stroke(); ctx.strokeStyle = C('#fff'); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(2, -b.torso + 4); ctx.lineTo(0, -b.torso + 24); ctx.moveTo(10, -b.torso + 4); ctx.lineTo(12, -b.torso + 22); ctx.stroke(); star(ctx, b.tw * 0.15, -b.torso * 0.62, 8, '#ff006e'); },
    yuki(ctx, b, c) { ctx.strokeStyle = OUT; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(b.tw * 0.2, -b.torso + 4); ctx.lineTo(b.tw * 0.2, -10); ctx.stroke(); ell(ctx, 0, -6, b.hw * 0.75, 9, 0, '#f8f9fa', 2.5); },
    gorvax(ctx, b, c) { poly(ctx, [[-b.tw * 0.45, -b.torso + 6], [b.tw * 0.5, -b.torso + 6], [b.tw * 0.35, -b.torso * 0.4], [-b.tw * 0.3, -b.torso * 0.4]], '#ffd166'); circ(ctx, b.tw * 0.05, -b.torso * 0.7, 10, '#ff3b3b', 2.5); ctx.fillStyle = C('#5c3d2e'); ctx.fillRect(-b.hw * 0.7, -16, b.hw * 1.4, 12); }
  };
  const T = b => b.torso;

  function star(ctx, x, y, r, col) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    ctx.closePath(); ctx.fillStyle = C(col); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = OUT; ctx.stroke();
  }

  function weapon(ctx, type, x, y, ang, scale) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(-ang); // align +y with direction (sin a, cos a)
    const s = scale;
    switch (type) {
      case 'anchor':
        seg(ctx, [0, -10], [0, 70 * s], 8, '#6c757d');
        seg(ctx, [-18 * s, 18 * s], [18 * s, 18 * s], 7, '#6c757d');
        ctx.lineWidth = 14; ctx.strokeStyle = OUT; ctx.beginPath(); ctx.arc(0, 50 * s, 26 * s, 0.2, Math.PI - 0.2); ctx.stroke();
        ctx.lineWidth = 8; ctx.strokeStyle = C('#6c757d'); ctx.stroke();
        poly(ctx, [[24 * s, 56 * s], [34 * s, 50 * s], [28 * s, 64 * s]], '#6c757d', 2); poly(ctx, [[-24 * s, 56 * s], [-34 * s, 50 * s], [-28 * s, 64 * s]], '#6c757d', 2);
        circ(ctx, 0, -14, 7, '#6c757d', 2.5);
        break;
      case 'wrench':
        seg(ctx, [0, -6], [0, 52 * s], 9, '#adb5bd');
        poly(ctx, [[-13 * s, 48 * s], [13 * s, 48 * s], [15 * s, 72 * s], [5 * s, 72 * s], [4 * s, 60 * s], [-4 * s, 60 * s], [-5 * s, 72 * s], [-15 * s, 72 * s]], '#adb5bd');
        break;
      case 'pan':
        seg(ctx, [0, -4], [0, 26 * s], 7, '#6b4226');
        ell(ctx, 0, 46 * s, 20 * s, 22 * s, 0, '#2b2d42'); ell(ctx, 0, 46 * s, 13 * s, 15 * s, 0, '#495057', 0);
        break;
      case 'staff':
        seg(ctx, [0, -40 * s], [0, 70 * s], 7, '#7f5539');
        ctx.save(); ctx.shadowColor = '#ffd60a'; ctx.shadowBlur = flash ? 0 : 14; poly(ctx, [[0, 64 * s], [10 * s, 78 * s], [0, 96 * s], [-10 * s, 78 * s]], '#ffd60a', 2.5); ctx.restore();
        break;
      case 'sword':
        poly(ctx, [[-5 * s, 14 * s], [5 * s, 14 * s], [4 * s, 76 * s], [0, 88 * s], [-4 * s, 76 * s]], '#dee2e6', 2.5);
        seg(ctx, [-14 * s, 12 * s], [14 * s, 12 * s], 6, '#f7b801');
        seg(ctx, [0, -6], [0, 10 * s], 6, '#6b4226');
        break;
      case 'mace':
        seg(ctx, [0, -10], [0, 50 * s], 10, '#5c3d2e');
        for (let i = 0; i < 8; i++) { const a = i * TAU / 8; poly(ctx, [[Math.cos(a) * 18 * s, 68 * s + Math.sin(a) * 18 * s], [Math.cos(a + 0.2) * 32 * s, 68 * s + Math.sin(a + 0.2) * 32 * s], [Math.cos(a + 0.4) * 18 * s, 68 * s + Math.sin(a + 0.4) * 18 * s]], '#adb5bd', 2); }
        circ(ctx, 0, 68 * s, 22 * s, '#6c757d');
        break;
    }
    ctx.restore();
  }

  // ---------- main fighter drawing ----------
  // opts: {flash, alpha, scale, t, aura, noWeapon}
  function fighter(ctx, def, x, y, facing, p, o = {}) {
    const b = def.body, c = def.col, S = o.scale || 1, t = o.t || 0;
    const L1 = b.leg * 0.52, L2 = b.leg * 0.5, A1 = b.arm * 0.52, A2 = b.arm * 0.5;
    flash = !!o.flash;
    ctx.save();
    ctx.translate(x, y);
    if (o.alpha !== undefined) ctx.globalAlpha = o.alpha;
    let fx = facing * (p.flip ? -1 : 1);
    if (p.shiver) ctx.translate(Math.sin(t * 2) * 1.5, 0);
    ctx.scale(fx * S, S);
    if (p.lie) { ctx.translate(0, -b.tw * 0.18 * Math.abs(Math.sin(p.lie))); ctx.rotate(p.lie); }

    // leg positions from hip
    const hipX = [5, -5];
    const legPts = (ang, hx) => {
      const k = [hx + dir(ang[0])[0] * L1, dir(ang[0])[1] * L1];
      const f = [k[0] + dir(ang[0] + ang[1])[0] * L2, k[1] + dir(ang[0] + ang[1])[1] * L2];
      return [[hx, 0], k, f];
    };
    const lf = legPts(p.lF, hipX[0]), lb = legPts(p.lB, hipX[1]);
    let hipY;
    if (p.air || p.lie) hipY = -(L1 + L2) * 0.96;
    else hipY = -Math.max(lf[2][1], lb[2][1]) - 7;
    hipY += p.dy || 0;
    ctx.translate(0, hipY);
    ctx.rotate(p.rot || 0);

    const lean = p.lean;
    const neck = [Math.sin(lean) * b.torso, -Math.cos(lean) * b.torso];
    const shF = [neck[0] + Math.cos(lean) * 6 - Math.sin(lean) * 8, neck[1] + 10 + Math.sin(lean) * 6];
    const shB = [neck[0] - Math.cos(lean) * 6 - Math.sin(lean) * 8, neck[1] + 10 - Math.sin(lean) * 6];
    // arm angles are relative to the torso lean so poses keep their shape
    const armPts = (ang, sh) => {
      const a0 = ang[0] + lean * 0.5, a1 = ang[0] + ang[1] + lean * 0.5;
      const e = [sh[0] + dir(a0)[0] * A1, sh[1] + dir(a0)[1] * A1];
      const h = [e[0] + dir(a1)[0] * A2, e[1] + dir(a1)[1] * A2];
      return { pts: [sh, e, h], fa: a1 };
    };
    const aF = armPts(p.aF, shF), aB = armPts(p.aB, shB);
    const ac = ARMC[def.id] || ['skin', 'skin'];
    const armCol = k => c[k] || c.skin;
    const bw = b.limb, bshade = 0.25;

    // cape / scarf / backpack (behind everything)
    if (def.id === 'gorvax') { const sw = Math.sin(t * 0.08) * 8; poly(ctx, [[neck[0] - 20, neck[1] + 6], [neck[0] + 20, neck[1] + 6], [-b.tw * 0.4 - 30 + sw, 40], [-b.tw * 0.9 - 40 + sw, 30]], '#b5172f'); }
    if (def.id === 'miko') { const sw = Math.sin(t * 0.2) * 10; poly(ctx, [[neck[0], neck[1] + 6], [neck[0] - 50, neck[1] + 4 + sw], [neck[0] - 70, neck[1] + 18 + sw], [neck[0] - 4, neck[1] + 16]], '#e76f51', 2.5); }
    if (def.id === 'pip') { ctx.save(); ctx.translate(neck[0] * 0.5 - b.tw * 0.55, neck[1] * 0.5); rrect(ctx, -16, -22, 26, 44, 6); ctx.fillStyle = C('#adb5bd'); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = OUT; ctx.stroke(); poly(ctx, [[-14, 22], [6, 22], [-4, 34]], '#e63946', 2); ctx.restore(); }

    // back arm
    limb(ctx, aB.pts.slice(0, 2), bw, shade(armCol(ac[0]), -bshade));
    limb(ctx, aB.pts.slice(1), bw * 0.92, shade(armCol(ac[1]), -bshade));
    circ(ctx, aB.pts[2][0], aB.pts[2][1], b.hand * (def.id === 'rocco' ? 1.25 : 1), shade(c.hand, -bshade));
    // legs
    const legCol = def.id === 'pip' ? c.bottom : c.bottom;
    limb(ctx, lb, b.limb * 1.1, shade(legCol, -bshade));
    shoe(ctx, lb[2], p.lB[0] + p.lB[1], shade(c.shoe, -bshade), b);
    limb(ctx, lf, b.limb * 1.1, legCol);
    shoe(ctx, lf[2], p.lF[0] + p.lF[1], c.shoe, b);

    // coat tails / skirt
    if (def.id === 'voltz' || def.id === 'coral') poly(ctx, [[-b.hw * 0.55, -6], [b.hw * 0.6, -6], [b.hw * 0.75 + 6, L1 * 0.9], [-b.hw * 0.7 - 8, L1 * 1.0]], def.id === 'voltz' ? '#f8f9fa' : '#1d4e89');
    if (b.skirt) poly(ctx, [[-b.hw * 0.6, -10], [b.hw * 0.6, -10], [b.hw * 1.1, L1 * 0.85], [-b.hw * 1.15, L1 * 0.85]], c.bottom);
    if (def.id === 'yuki') poly(ctx, [[-b.hw * 0.62, -10], [b.hw * 0.62, -10], [b.hw * 0.8, 16], [-b.hw * 0.8, 16]], c.top);

    // torso
    ctx.save(); ctx.rotate(lean);
    const tw = b.tw / 2, hw = b.hw / 2, Tt = b.torso;
    ctx.beginPath();
    ctx.moveTo(-hw, 4);
    ctx.quadraticCurveTo(-tw * 1.1, -Tt * 0.5, -tw, -Tt + 6);
    ctx.quadraticCurveTo(0, -Tt - 8, tw, -Tt + 6);
    ctx.quadraticCurveTo(tw * 1.1 + b.belly * 0.6, -Tt * 0.4, hw + b.belly * 0.3, 4);
    ctx.closePath();
    ctx.fillStyle = C(c.top); ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = OUT; ctx.stroke();
    if (b.belly) ell(ctx, b.belly * 0.35, -Tt * 0.38, tw * 0.75 + b.belly * 0.45, Tt * 0.36, 0, c.top);
    // waist / pants top
    ctx.save(); ctx.clip(); ctx.fillStyle = C(c.bottom); ctx.fillRect(-tw * 2, -Tt * 0.16, tw * 4 + b.belly, Tt); ctx.restore();
    if (def.id === 'rocco') { // tank top shows skin at shoulders
      ctx.fillStyle = C(c.skin); ctx.beginPath(); ctx.moveTo(-tw + 4, -Tt + 8); ctx.quadraticCurveTo(0, -Tt - 4, tw - 4, -Tt + 8); ctx.lineTo(tw * 0.5, -Tt + 16); ctx.lineTo(-tw * 0.5, -Tt + 16); ctx.closePath(); ctx.fill();
    }
    if (BODY[def.id]) BODY[def.id](ctx, b, c);
    ctx.restore();

    // head
    ctx.save();
    const hx = neck[0] + Math.sin(lean) * b.head * 0.7, hy = neck[1] - b.head * 0.78;
    seg(ctx, neck, [hx, hy + b.head * 0.5], b.limb * 0.9, def.id === 'clank' ? '#7b8794' : c.skin);
    ctx.translate(hx, hy); ctx.rotate((p.head || 0) + lean * 0.3);
    drawHead(ctx, def, b.head, flash ? 'hurt' : p.face, t);
    ctx.restore();

    // shield (Clank) on back arm hand, in front of body
    if (def.shield) { ctx.save(); ctx.translate(aB.pts[2][0] + 6, aB.pts[2][1]); poly(ctx, [[-16, -26], [18, -26], [18, 6], [1, 26], [-16, 6]], '#4361ee', 3.5); ctx.fillStyle = C('#f7b801'); ctx.fillRect(-2, -20, 5, 36); ctx.fillRect(-11, -8, 23, 5); ctx.restore(); }

    // front arm + weapon
    if (def.weapon && !o.noWeapon) weapon(ctx, def.weapon, aF.pts[2][0], aF.pts[2][1], aF.fa + (p.wpn || 0), def.boss ? 1.3 : 1);
    limb(ctx, aF.pts.slice(0, 2), bw, armCol(ac[0]));
    limb(ctx, aF.pts.slice(1), bw * 0.92, armCol(ac[1]));
    const handR = b.hand * (def.id === 'rocco' ? 1.3 : 1);
    circ(ctx, aF.pts[2][0], aF.pts[2][1], handR, c.hand);
    if (def.id === 'rocco') { ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(aF.pts[2][0], aF.pts[2][1], handR * 0.55, -0.5, 1.2); ctx.stroke(); }
    if (def.id === 'yuki' || def.id === 'gorvax') { ctx.strokeStyle = C(def.id === 'yuki' ? '#fff' : '#ffd166'); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(aF.pts[2][0], aF.pts[2][1], handR * 0.6, 0, TAU); ctx.stroke(); }

    // status overlays (in body space)
    const headTop = [hx, hy - b.head * 1.2];
    if (p.stars) for (let i = 0; i < 3; i++) { const a = t * 0.12 + i * TAU / 3; star(ctx, headTop[0] + Math.cos(a) * 26, headTop[1] + Math.sin(a) * 8, 7, '#ffe066'); }
    if (p.smoke) for (let i = 0; i < 4; i++) { const k = ((t * 0.02 + i / 4) % 1); ctx.globalAlpha = (1 - k) * 0.6; circ(ctx, headTop[0] + Math.sin(k * 6 + i) * 10, headTop[1] - k * 60, 8 + k * 10, '#868e96', 0); ctx.globalAlpha = 1; }
    if (p.sparks && Math.floor(t / 4) % 3 === 0) { ctx.strokeStyle = '#ffe066'; ctx.lineWidth = 3; for (let i = 0; i < 4; i++) { const a = Math.random() * TAU; ctx.beginPath(); ctx.moveTo(neck[0], neck[1] + 10); ctx.lineTo(neck[0] + Math.cos(a) * 24, neck[1] + 10 + Math.sin(a) * 24); ctx.stroke(); } }
    if (p.tears) { ctx.fillStyle = '#4cc9f0'; const k = (t % 30) / 30; ctx.beginPath(); ctx.arc(hx + b.head * 0.5, hy + b.head * 0.1 + k * 20, 3, 0, TAU); ctx.fill(); }
    if (p.frozen) { ctx.globalAlpha = 0.45 * p.frozen; ctx.fillStyle = '#a2d2ff'; rrect(ctx, -b.tw * 0.8, neck[1] - b.head * 2.2, b.tw * 1.6 + 20, -neck[1] + b.head * 2.2 + L1 + L2, 12); ctx.fill(); ctx.globalAlpha = p.frozen; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke(); ctx.globalAlpha = 1; }
    ctx.restore();
    flash = false;
  }
  function shoe(ctx, f, ang, col, b) {
    const s = Math.max(9, b.limb * 0.75);
    ctx.save(); ctx.translate(f[0], f[1]); ctx.rotate(-ang * 0.6);
    ell(ctx, s * 0.55, 0, s * 1.25, s * 0.62, 0, col);
    ctx.restore();
  }
  function portrait(ctx, def, x, y, r, expr, t = 0) {
    ctx.save(); ctx.translate(x, y); const s = r / def.body.head; ctx.scale(s, s);
    drawHead(ctx, def, def.body.head, expr || 'norm', t);
    ctx.restore();
  }
  return { fighter, portrait, star, circ, poly, ell, weapon };
})();
