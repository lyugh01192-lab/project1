// stages.js — 10 procedurally drawn, animated stage backgrounds
'use strict';
const Stages = (() => {
  const cache = {};
  function grad(ctx, y0, y1, stops) { const g = ctx.createLinearGradient(0, y0, 0, y1); stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c)); return g; }
  function sky(ctx, stops) { ctx.fillStyle = grad(ctx, 0, GROUND, stops); ctx.fillRect(0, 0, W, H); }
  function hills(ctx, base, amp, col, r, n = 6) {
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, H);
    const pts = []; for (let i = 0; i <= n; i++) pts.push([i * W / n, base - r() * amp]);
    ctx.lineTo(0, pts[0][1]);
    for (let i = 0; i < n; i++) { const a = pts[i], b = pts[i + 1]; ctx.quadraticCurveTo(a[0] + W / n / 2, Math.min(a[1], b[1]) - amp * 0.4, b[0], b[1]); }
    ctx.lineTo(W, H); ctx.fill();
  }
  function peaks(ctx, base, amp, col, r, n, snow) {
    let x = -50;
    while (x < W + 50) {
      const w = 160 + r() * 220, h = amp * (0.5 + r() * 0.6);
      ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, base); ctx.lineTo(x + w / 2, base - h); ctx.lineTo(x + w, base); ctx.fill();
      if (snow) { ctx.fillStyle = snow; ctx.beginPath(); ctx.moveTo(x + w / 2, base - h); ctx.lineTo(x + w / 2 - w * 0.14, base - h * 0.7); ctx.lineTo(x + w / 2 - w * 0.04, base - h * 0.75); ctx.lineTo(x + w / 2 + 4, base - h * 0.66); ctx.lineTo(x + w / 2 + w * 0.14, base - h * 0.7); ctx.fill(); }
      x += w * (0.55 + r() * 0.3);
    }
  }
  function cloud(ctx, x, y, s, col = '#fff', a = 0.95) {
    ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = col; ctx.beginPath();
    ctx.arc(x, y, 30 * s, 0, TAU); ctx.arc(x + 34 * s, y - 14 * s, 36 * s, 0, TAU); ctx.arc(x + 72 * s, y, 28 * s, 0, TAU); ctx.arc(x + 36 * s, y + 10 * s, 30 * s, 0, TAU);
    ctx.fill(); ctx.restore();
  }
  function floor(ctx, top, col1, col2, lines) {
    ctx.fillStyle = grad(ctx, GROUND - 10, H, [col1, col2]); ctx.fillRect(0, GROUND - 8, W, H - GROUND + 8);
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(0, GROUND - 8, W, 5);
    ctx.fillStyle = top; ctx.fillRect(0, GROUND - 12, W, 6);
    if (lines) { ctx.strokeStyle = lines; ctx.lineWidth = 2; for (let x = -200; x < W + 200; x += 110) { ctx.beginPath(); ctx.moveTo(x, GROUND - 6); ctx.lineTo(x + (x - W / 2) * 0.35, H); ctx.stroke(); } }
  }
  function tree(ctx, x, y, s, trunk, leaf) {
    ctx.fillStyle = trunk; ctx.fillRect(x - 10 * s, y - 120 * s, 20 * s, 120 * s);
    ctx.fillStyle = leaf; for (const [dx, dy, r] of [[0, -150, 60], [-45, -120, 45], [45, -120, 45], [0, -200, 45]]) { ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, TAU); ctx.fill(); }
  }
  function windows(ctx, x, y, w, h, r, lit, dark) {
    for (let wy = y + 12; wy < y + h - 14; wy += 26) for (let wx = x + 10; wx < x + w - 14; wx += 22) { ctx.fillStyle = r() < 0.55 ? lit : dark; ctx.fillRect(wx, wy, 12, 14); }
  }

  const DEFS = {
    park: {
      bake(ctx, r) {
        sky(ctx, ['#5ec8ff', '#a8e6ff', '#e0f7ff']);
        ctx.fillStyle = '#fff6a5'; ctx.beginPath(); ctx.arc(1080, 110, 60, 0, TAU); ctx.fill();
        hills(ctx, 430, 80, '#8ed081', r); hills(ctx, 500, 60, '#5fb85a', r, 5);
        for (let i = 0; i < 7; i++) tree(ctx, 60 + i * 190 + r() * 40, 560 - r() * 20, 0.9 + r() * 0.4, '#7b4a2a', i % 2 ? '#3f9b45' : '#4caf50');
        ctx.fillStyle = '#e9d8a6'; for (let x = 0; x < W; x += 34) { ctx.fillRect(x, 540, 8, 60); } ctx.fillRect(0, 556, W, 8); ctx.fillRect(0, 580, W, 8);
        floor(ctx, '#7ccf58', '#5fae3e', '#3e7f2c');
        ctx.fillStyle = '#d4b483'; ctx.beginPath(); ctx.ellipse(W / 2, 680, 700, 60, 0, 0, TAU); ctx.fill();
      },
      anim(ctx, t) {
        for (let i = 0; i < 5; i++) cloud(ctx, ((t * (0.2 + i * 0.07) + i * 300) % (W + 300)) - 200, 70 + i * 34, 0.8 + (i % 3) * 0.3);
        for (let i = 0; i < 3; i++) { const x = (t * 1.5 + i * 400) % (W + 100) - 50, y = 180 + Math.sin(t * 0.05 + i) * 30; ctx.strokeStyle = '#333'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x - 10, y); ctx.quadraticCurveTo(x - 5, y - 6 - Math.sin(t * 0.3 + i) * 4, x, y); ctx.quadraticCurveTo(x + 5, y - 6 - Math.sin(t * 0.3 + i) * 4, x + 10, y); ctx.stroke(); }
        for (let i = 0; i < 14; i++) { const x = i * 95 + 30, sw = Math.sin(t * 0.05 + i) * 4; ctx.strokeStyle = '#2d6a1e'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, GROUND - 6); ctx.lineTo(x + sw, GROUND - 26); ctx.stroke(); ctx.fillStyle = ['#ff6b9d', '#ffd166', '#fff', '#c77dff'][i % 4]; ctx.beginPath(); ctx.arc(x + sw, GROUND - 28, 6, 0, TAU); ctx.fill(); }
        for (let i = 0; i < 3; i++) { const x = (Math.sin(t * 0.01 + i * 2) * 0.5 + 0.5) * W, y = 420 + Math.sin(t * 0.04 + i * 3) * 50, f = Math.abs(Math.sin(t * 0.4 + i)); ctx.fillStyle = ['#ff9f1c', '#e71d36', '#2ec4b6'][i]; ctx.beginPath(); ctx.ellipse(x - 6, y, 7 * f + 1, 9, -0.3, 0, TAU); ctx.ellipse(x + 6, y, 7 * f + 1, 9, 0.3, 0, TAU); ctx.fill(); }
      }
    },
    roof: {
      bake(ctx, r) {
        sky(ctx, ['#3d1e6d', '#c94b7c', '#ff9a5a', '#ffd27a']);
        ctx.fillStyle = '#ffe29a'; ctx.beginPath(); ctx.arc(640, 470, 110, 0, TAU); ctx.fill();
        for (let layer = 0; layer < 3; layer++) {
          const col = ['#6b3b7a', '#4a2560', '#2c1640'][layer];
          let x = -20;
          while (x < W) { const w = 50 + r() * 90, h = 120 + r() * (200 + layer * 60) - layer * 30; ctx.fillStyle = col; ctx.fillRect(x, 560 - h + layer * 20, w, h + 200); if (layer === 2) windows(ctx, x, 560 - h + 40, w, h, r, '#ffd166', '#1e0f2e'); x += w + 6 + r() * 10; }
        }
        ctx.fillStyle = '#4a3b52'; ctx.fillRect(980, 380, 120, 110); ctx.fillStyle = '#3a2b42'; ctx.fillRect(990, 490, 10, 80); ctx.fillRect(1080, 490, 10, 80);
        ctx.fillStyle = '#5a4b62'; ctx.beginPath(); ctx.moveTo(970, 380); ctx.lineTo(1040, 340); ctx.lineTo(1110, 380); ctx.fill();
        floor(ctx, '#8d8597', '#6c6478', '#3e3848', 'rgba(0,0,0,0.15)');
        ctx.fillStyle = '#585064'; ctx.fillRect(80, 560, 70, 52); ctx.fillRect(1150, 570, 60, 42);
      },
      anim(ctx, t) {
        for (let i = 0; i < 4; i++) cloud(ctx, ((t * (0.15 + i * 0.05) + i * 380) % (W + 300)) - 200, 90 + i * 40, 0.9, '#ffb3a7', 0.6);
        const bx = (t * 0.6) % (W + 400) - 200; ctx.fillStyle = '#e9ecef'; ctx.beginPath(); ctx.ellipse(bx, 150, 90, 30, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#e63946'; ctx.fillRect(bx - 20, 176, 40, 10); ctx.fillStyle = '#457b9d'; ctx.font = '20px ' + FONT_T; ctx.textAlign = 'center'; ctx.fillText('TOON TV', bx, 157);
        if (Math.floor(t / 30) % 2) { ctx.fillStyle = '#ff3b3b'; ctx.beginPath(); ctx.arc(1040, 335, 6, 0, TAU); ctx.fill(); }
        for (let i = 0; i < 4; i++) { const x = (W - (t * 2 + i * 300) % (W + 200)), y = 220 + i * 20 + Math.sin(t * 0.1 + i) * 8; ctx.strokeStyle = '#2c1640'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x - 9, y); ctx.lineTo(x, y + 5 * Math.sin(t * 0.4 + i)); ctx.lineTo(x + 9, y); ctx.stroke(); }
      }
    },
    beach: {
      bake(ctx, r) {
        sky(ctx, ['#48cae4', '#90e0ef', '#caf0f8']);
        ctx.fillStyle = '#fff3b0'; ctx.beginPath(); ctx.arc(220, 120, 55, 0, TAU); ctx.fill();
        ctx.fillStyle = '#0077b6'; ctx.fillRect(0, 400, W, 200);
        ctx.fillStyle = '#5e9c76'; ctx.beginPath(); ctx.ellipse(1050, 405, 160, 40, 0, Math.PI, TAU); ctx.fill();
        floor(ctx, '#ffe8a3', '#f6d58e', '#e0b46a');
        for (let i = 0; i < 40; i++) { ctx.fillStyle = 'rgba(180,130,60,0.35)'; ctx.beginPath(); ctx.arc(r() * W, GROUND + r() * 90, 2 + r() * 3, 0, TAU); ctx.fill(); }
        ctx.fillStyle = '#ff6b6b'; ctx.beginPath(); ctx.moveTo(1120, 600); ctx.lineTo(1180, 480); ctx.lineTo(1240, 600); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(1150, 540); ctx.lineTo(1180, 480); ctx.lineTo(1210, 540); ctx.fill();
      },
      anim(ctx, t) {
        for (let i = 0; i < 3; i++) cloud(ctx, ((t * (0.25 + i * 0.1) + i * 450) % (W + 300)) - 200, 90 + i * 50, 0.9);
        for (let row = 0; row < 4; row++) { ctx.fillStyle = ['#0096c7', '#00b4d8', '#48cae4', '#ade8f4'][row]; ctx.beginPath(); ctx.moveTo(0, 600); for (let x = 0; x <= W; x += 20) ctx.lineTo(x, 430 + row * 40 + Math.sin(x * 0.02 + t * (0.03 + row * 0.01) + row) * 8); ctx.lineTo(W, 600); ctx.fill(); }
        ctx.fillStyle = '#fff'; ctx.globalAlpha = 0.7; const fx = (t * 1.2) % W; ctx.beginPath(); ctx.ellipse(fx, 588, 80, 6, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
        for (const [px, s] of [[90, 1.2], [300, 0.9], [1000, 1.1]]) {
          const sw = Math.sin(t * 0.03 + px) * 0.08;
          ctx.save(); ctx.translate(px, GROUND - 8); ctx.rotate(sw);
          ctx.strokeStyle = '#8d6e3f'; ctx.lineWidth = 16 * s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(30 * s, -150 * s, 10 * s, -260 * s); ctx.stroke();
          ctx.fillStyle = '#2d9a4e'; for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + (k - 2.5) * 0.55 + Math.sin(t * 0.05 + k) * 0.06; ctx.save(); ctx.translate(10 * s, -260 * s); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(55 * s, 0, 60 * s, 14 * s, 0.25, 0, TAU); ctx.fill(); ctx.restore(); }
          ctx.restore();
        }
        const cx = 200 + ((Math.sin(t * 0.01) * 0.5 + 0.5) * 880); ctx.fillStyle = '#e63946'; ctx.beginPath(); ctx.ellipse(cx, GROUND + 40, 18, 11, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = '#e63946'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx - 14, GROUND + 34); ctx.lineTo(cx - 26, GROUND + 22 + Math.sin(t * 0.3) * 4); ctx.moveTo(cx + 14, GROUND + 34); ctx.lineTo(cx + 26, GROUND + 22 - Math.sin(t * 0.3) * 4); ctx.stroke(); ctx.fillStyle = '#111'; ctx.fillRect(cx - 6, GROUND + 28, 3, 4); ctx.fillRect(cx + 3, GROUND + 28, 3, 4);
        for (let i = 0; i < 2; i++) { const x = (t * 1.8 + i * 600) % (W + 100) - 50, y = 200 + i * 40; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 14, y); ctx.quadraticCurveTo(x - 7, y - 8 - Math.sin(t * 0.25) * 5, x, y); ctx.quadraticCurveTo(x + 7, y - 8 - Math.sin(t * 0.25) * 5, x + 14, y); ctx.stroke(); }
      }
    },
    bamboo: {
      bake(ctx, r) {
        sky(ctx, ['#b7e4c7', '#d8f3dc', '#f1faee']);
        for (let layer = 0; layer < 3; layer++) {
          const col = ['#95d5b2', '#52b788', '#2d6a4f'][layer];
          for (let i = 0; i < 16 - layer * 3; i++) { const x = r() * W, w = 14 + layer * 6; ctx.fillStyle = col; ctx.fillRect(x, 0, w, GROUND); ctx.fillStyle = 'rgba(0,0,0,0.15)'; for (let y = 40 + r() * 60; y < GROUND; y += 90 + layer * 10) ctx.fillRect(x - 2, y, w + 4, 5); }
          ctx.fillStyle = 'rgba(241,250,238,0.35)'; ctx.fillRect(0, 0, W, H);
        }
        ctx.fillStyle = '#8b5e34'; ctx.fillRect(0, GROUND - 12, W, 100); ctx.fillStyle = '#6f4518'; for (let x = 0; x < W; x += 80) ctx.fillRect(x, GROUND - 12, 4, 120);
        ctx.fillStyle = '#a47148'; ctx.fillRect(0, GROUND - 14, W, 6);
        ctx.fillStyle = grad(ctx, GROUND + 20, H, ['#6f4518', '#432818']); ctx.fillRect(0, GROUND + 20, W, H);
      },
      anim(ctx, t) {
        ctx.fillStyle = 'rgba(255,255,255,0.18)'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse((t * 0.3 + i * 500) % (W + 600) - 300, 380 + i * 60, 320, 40, 0, 0, TAU); ctx.fill(); }
        for (const x of [180, 1100]) { const sw = Math.sin(t * 0.04 + x) * 6; ctx.strokeStyle = '#333'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + sw, 120); ctx.stroke(); ctx.save(); ctx.shadowColor = '#ff6b35'; ctx.shadowBlur = 20 + Math.sin(t * 0.2) * 6; ctx.fillStyle = '#e63946'; ctx.beginPath(); ctx.ellipse(x + sw, 150, 26, 34, 0, 0, TAU); ctx.fill(); ctx.restore(); ctx.fillStyle = '#ffd166'; ctx.fillRect(x + sw - 20, 116, 40, 6); ctx.fillRect(x + sw - 20, 180, 40, 6); }
        for (let i = 0; i < 18; i++) { const k = (t * 0.004 + i * 0.13) % 1, x = (i * 173 + Math.sin(t * 0.02 + i) * 60) % W, y = k * (GROUND + 40) - 20; ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.05 + i); ctx.fillStyle = i % 2 ? '#74c69d' : '#b7e4c7'; ctx.beginPath(); ctx.ellipse(0, 0, 10, 3.5, 0, 0, TAU); ctx.fill(); ctx.restore(); }
      }
    },
    neon: {
      bake(ctx, r) {
        sky(ctx, ['#0b0221', '#240046', '#3c096c']);
        for (let i = 0; i < 80; i++) { ctx.fillStyle = 'rgba(255,255,255,' + (0.3 + r() * 0.5) + ')'; ctx.fillRect(r() * W, r() * 200, 2, 2); }
        let x = -10;
        while (x < W) { const w = 110 + r() * 120, h = 260 + r() * 220; ctx.fillStyle = r() < 0.5 ? '#1a0b2e' : '#240f3d'; ctx.fillRect(x, GROUND - h, w, h); windows(ctx, x, GROUND - h + 10, w, h - 120, r, 'rgba(255,214,102,0.5)', 'rgba(0,0,0,0.3)'); x += w + 4; }
        ctx.fillStyle = '#16161d'; ctx.fillRect(0, GROUND - 8, W, H); ctx.fillStyle = '#2b2b36'; ctx.fillRect(0, GROUND - 12, W, 8);
      },
      anim(ctx, t) {
        const signs = [['ARCADE', 160, 250, '#ff00a0'], ['NOODLES', 520, 200, '#00f5d4'], ['24H', 880, 270, '#fee440'], ['KARAOKE', 1120, 220, '#9b5de5']];
        signs.forEach(([s, x, y, col], i) => {
          const on = !(i === 1 && Math.floor(t / 7) % 23 === 0) && !(i === 3 && Math.sin(t * 0.7) > 0.95);
          ctx.save(); ctx.font = '44px ' + FONT_T; ctx.textAlign = 'center';
          ctx.shadowColor = col; ctx.shadowBlur = on ? 24 : 0; ctx.fillStyle = on ? col : '#3a3a4a'; ctx.fillText(s, x, y); ctx.restore();
          ctx.strokeStyle = on ? col : '#3a3a4a'; ctx.lineWidth = 3; ctx.strokeRect(x - 100, y - 44, 200, 60);
        });
        ctx.globalAlpha = 0.25; signs.forEach(([s, x, y, col]) => { ctx.fillStyle = col; ctx.fillRect(x - 90, GROUND + 10, 180, 40 + Math.sin(t * 0.1 + x) * 4); }); ctx.globalAlpha = 1;
        ctx.strokeStyle = 'rgba(170,200,255,0.45)'; ctx.lineWidth = 1.5; ctx.beginPath(); for (let i = 0; i < 90; i++) { const x = (i * 97 + t * 3) % W, y = (i * 53 + t * 14) % H; ctx.moveTo(x, y); ctx.lineTo(x - 3, y + 16); } ctx.stroke();
        const cx = (t * 4) % (W + 600) - 300; ctx.fillStyle = '#ff006e'; rrect(ctx, cx, GROUND + 60, 180, 40, 12); ctx.fill(); ctx.fillStyle = '#ffd166'; ctx.fillRect(cx + 170, GROUND + 70, 10, 10);
      }
    },
    lava: {
      bake(ctx, r) {
        sky(ctx, ['#1a0505', '#3d0c02', '#6a1b0a']);
        for (let i = 0; i < 14; i++) { const x = r() * W, w = 30 + r() * 60, h = 60 + r() * 140; ctx.fillStyle = '#2b0a05'; ctx.beginPath(); ctx.moveTo(x - w, 0); ctx.lineTo(x, h); ctx.lineTo(x + w, 0); ctx.fill(); }
        peaks(ctx, 560, 300, '#3a120a', r, 6);
        peaks(ctx, 600, 180, '#4d1a0e', r, 6);
        ctx.fillStyle = grad(ctx, GROUND - 10, H, ['#5c2a1a', '#2b120a']); ctx.fillRect(0, GROUND - 10, W, H);
        ctx.fillStyle = '#7a3a22'; ctx.fillRect(0, GROUND - 14, W, 6);
        for (let i = 0; i < 30; i++) { ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.arc(r() * W, GROUND + 10 + r() * 90, 4 + r() * 10, 0, TAU); ctx.fill(); }
      },
      anim(ctx, t) {
        for (const x of [260, 1020]) { const g = ctx.createLinearGradient(x - 30, 0, x + 30, 0); g.addColorStop(0, '#ff4800'); g.addColorStop(0.5, '#ffb703'); g.addColorStop(1, '#ff4800'); ctx.fillStyle = g; ctx.fillRect(x - 26 + Math.sin(t * 0.1 + x) * 2, 0, 52, 520); for (let y = 0; y < 520; y += 40) { ctx.fillStyle = 'rgba(255,255,200,0.5)'; ctx.fillRect(x - 10, (y + t * 6) % 520, 6, 18); } }
        ctx.save(); ctx.shadowColor = '#ff7b00'; ctx.shadowBlur = 40; ctx.fillStyle = '#ff6a00'; ctx.beginPath(); ctx.moveTo(0, 560); for (let x = 0; x <= W; x += 30) ctx.lineTo(x, 545 + Math.sin(x * 0.03 + t * 0.06) * 6); ctx.lineTo(W, 600); ctx.lineTo(0, 600); ctx.fill(); ctx.restore();
        for (let i = 0; i < 5; i++) { const k = ((t * 0.01 + i * 0.2) % 1), x = 120 + i * 260; ctx.fillStyle = '#ffd166'; ctx.globalAlpha = 1 - k; ctx.beginPath(); ctx.arc(x, 560 - k * 20, 6 + k * 14, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; }
        for (let i = 0; i < 30; i++) { const k = (t * 0.003 + i * 0.033) % 1, x = (i * 127 + Math.sin(t * 0.02 + i) * 30) % W, y = GROUND - k * GROUND; ctx.fillStyle = i % 3 ? '#ff8800' : '#ffd166'; ctx.globalAlpha = 1 - k; ctx.fillRect(x, y, 3, 3); } ctx.globalAlpha = 1;
      }
    },
    snow: {
      bake(ctx, r) {
        sky(ctx, ['#0d1b2a', '#1b263b', '#415a77']);
        for (let i = 0; i < 120; i++) { ctx.fillStyle = 'rgba(255,255,255,' + (0.3 + r() * 0.7) + ')'; ctx.fillRect(r() * W, r() * 350, 2, 2); }
        peaks(ctx, 540, 320, '#5c6f8a', r, 6, '#e0e8f0');
        peaks(ctx, 590, 200, '#778da9', r, 6, '#f8f9fa');
        for (let i = 0; i < 9; i++) { const x = 40 + i * 150 + r() * 40, s = 0.7 + r() * 0.5; for (let k = 0; k < 3; k++) { ctx.fillStyle = '#1b4332'; ctx.beginPath(); ctx.moveTo(x - (50 - k * 10) * s, 600 - k * 40 * s); ctx.lineTo(x, 600 - (k * 40 + 70) * s); ctx.lineTo(x + (50 - k * 10) * s, 600 - k * 40 * s); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(x - 14 * s, 600 - (k * 40 + 52) * s); ctx.lineTo(x, 600 - (k * 40 + 70) * s); ctx.lineTo(x + 14 * s, 600 - (k * 40 + 52) * s); ctx.fill(); } }
        floor(ctx, '#ffffff', '#dfe7f1', '#a9bcd0');
        ctx.fillStyle = 'rgba(162,210,255,0.5)'; ctx.beginPath(); ctx.ellipse(W / 2, 680, 420, 30, 0, 0, TAU); ctx.fill();
      },
      anim(ctx, t) {
        ctx.save(); ctx.globalAlpha = 0.35; for (let i = 0; i < 3; i++) { ctx.strokeStyle = ['#80ffdb', '#72efdd', '#c77dff'][i]; ctx.lineWidth = 30; ctx.beginPath(); for (let x = 0; x <= W; x += 40) ctx.lineTo(x, 120 + i * 30 + Math.sin(x * 0.006 + t * 0.01 + i) * 40); ctx.stroke(); } ctx.restore();
        ctx.fillStyle = '#fff'; for (let i = 0; i < 110; i++) { const x = (i * 113 + t * (0.6 + (i % 4) * 0.3) + Math.sin(t * 0.02 + i) * 20) % W, y = (i * 71 + t * (1 + (i % 3) * 0.6)) % H; ctx.beginPath(); ctx.arc(x, y, 1.5 + (i % 3), 0, TAU); ctx.fill(); }
      }
    },
    ship: {
      bake(ctx, r) {
        sky(ctx, ['#0b132b', '#1c2541', '#3a506b']);
        ctx.fillStyle = '#5c3d2e'; ctx.fillRect(610, 60, 26, 520); ctx.fillRect(470, 150, 300, 14);
        ctx.fillStyle = '#e9e3d5'; ctx.beginPath(); ctx.moveTo(480, 166); ctx.quadraticCurveTo(640, 230, 760, 166); ctx.lineTo(740, 400); ctx.quadraticCurveTo(640, 440, 500, 400); ctx.fill();
        ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(625, 290, 40, 0, TAU); ctx.fill(); ctx.fillStyle = '#e9e3d5'; ctx.beginPath(); ctx.arc(612, 280, 9, 0, TAU); ctx.arc(638, 280, 9, 0, TAU); ctx.fill(); ctx.fillRect(605, 305, 40, 8);
        ctx.strokeStyle = '#3b2a20'; ctx.lineWidth = 3; for (const [x1, y1, x2, y2] of [[623, 70, 80, 560], [623, 70, 1200, 560], [623, 160, 300, 560], [623, 160, 950, 560]]) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
        ctx.fillStyle = '#7f5539'; ctx.fillRect(0, 540, W, 80); ctx.fillStyle = '#5c3d2e'; for (let x = 0; x < W; x += 60) ctx.fillRect(x, 540, 30, 40);
        ctx.fillStyle = grad(ctx, GROUND - 10, H, ['#9c6644', '#6f4518']); ctx.fillRect(0, GROUND - 10, W, H);
        ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 2; for (let y = GROUND + 6; y < H; y += 22) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
        ctx.fillStyle = '#4a2c1a'; ctx.fillRect(0, GROUND - 14, W, 6);
        ctx.fillStyle = '#6f4518'; ctx.fillRect(130, 560, 60, 52); ctx.fillRect(1080, 566, 70, 46); ctx.strokeStyle = '#3b2a20'; ctx.lineWidth = 4; ctx.strokeRect(130, 560, 60, 52); ctx.strokeRect(1080, 566, 70, 46);
      },
      anim(ctx, t) {
        const fl = (t % 400) < 8 || ((t % 400) > 14 && (t % 400) < 18);
        if (fl) { ctx.fillStyle = 'rgba(220,230,255,0.35)'; ctx.fillRect(0, 0, W, H); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(900, 0); ctx.lineTo(860, 90); ctx.lineTo(910, 120); ctx.lineTo(850, 260); ctx.stroke(); }
        ctx.fillStyle = '#1d3557'; for (let row = 0; row < 2; row++) { ctx.beginPath(); ctx.moveTo(0, 560); for (let x = 0; x <= W; x += 30) ctx.lineTo(x, 470 + row * 30 + Math.sin(x * 0.012 + t * 0.04 + row * 2) * 26); ctx.lineTo(W, 560); ctx.fill(); ctx.fillStyle = '#274c77'; }
        const fx = 623, fy = 60; ctx.fillStyle = '#e63946'; ctx.beginPath(); ctx.moveTo(fx, fy); for (let i = 0; i <= 6; i++) ctx.lineTo(fx + i * 12, fy + 4 + Math.sin(t * 0.3 + i) * 5); ctx.lineTo(fx + 72, fy + 34); for (let i = 6; i >= 0; i--) ctx.lineTo(fx + i * 12, fy + 34 + Math.sin(t * 0.3 + i) * 5); ctx.fill();
        ctx.strokeStyle = 'rgba(200,220,255,0.4)'; ctx.lineWidth = 1.5; ctx.beginPath(); for (let i = 0; i < 120; i++) { const x = (i * 89 + t * 6) % W, y = (i * 47 + t * 18) % H; ctx.moveTo(x, y); ctx.lineTo(x - 7, y + 18); } ctx.stroke();
        for (const x of [160, 1110]) { ctx.save(); ctx.shadowColor = '#ffb703'; ctx.shadowBlur = 25; ctx.fillStyle = '#ffd166'; ctx.globalAlpha = 0.8 + Math.sin(t * 0.3 + x) * 0.2; ctx.beginPath(); ctx.arc(x, 520, 12, 0, TAU); ctx.fill(); ctx.restore(); }
      }
    },
    manor: {
      bake(ctx, r) {
        sky(ctx, ['#10002b', '#3c096c', '#5a189a']);
        ctx.fillStyle = '#f1f1d0'; ctx.beginPath(); ctx.arc(980, 140, 80, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(0,0,0,0.08)'; ctx.beginPath(); ctx.arc(960, 120, 14, 0, TAU); ctx.arc(1010, 160, 10, 0, TAU); ctx.fill();
        hills(ctx, 520, 50, '#240046', r, 4);
        ctx.fillStyle = '#1a0f2e'; ctx.fillRect(380, 260, 520, 300); ctx.fillRect(420, 170, 90, 100); ctx.fillRect(770, 150, 90, 120);
        ctx.beginPath(); ctx.moveTo(400, 170); ctx.lineTo(465, 90); ctx.lineTo(530, 170); ctx.fill(); ctx.beginPath(); ctx.moveTo(750, 150); ctx.lineTo(815, 60); ctx.lineTo(880, 150); ctx.fill(); ctx.beginPath(); ctx.moveTo(360, 260); ctx.lineTo(640, 160); ctx.lineTo(920, 260); ctx.fill();
        for (let i = 0; i < 12; i++) { ctx.fillStyle = r() < 0.4 ? '#ffd166' : '#2d1b45'; ctx.fillRect(410 + (i % 6) * 80, 300 + Math.floor(i / 6) * 100, 30, 46); }
        for (let i = 0; i < 6; i++) { const x = 60 + i * 230 + r() * 40; ctx.fillStyle = '#5a5a6e'; rrect(ctx, x, 540, 44, 70, 18); ctx.fill(); ctx.fillStyle = '#3c3c4e'; ctx.fillRect(x + 12, 560, 20, 4); ctx.fillRect(x + 20, 552, 4, 24); }
        floor(ctx, '#4a4e69', '#3b3d55', '#22223b', 'rgba(0,0,0,0.25)');
        ctx.fillStyle = '#2b2d42'; ctx.lineWidth = 6; ctx.strokeStyle = '#2b2d42'; ctx.beginPath(); ctx.moveTo(1200, 600); ctx.lineTo(1190, 380); ctx.lineTo(1140, 320); ctx.moveTo(1190, 440); ctx.lineTo(1240, 380); ctx.moveTo(1170, 360); ctx.lineTo(1120, 360); ctx.stroke();
      },
      anim(ctx, t) {
        for (let i = 0; i < 6; i++) { const x = (t * (1.5 + i * 0.3) + i * 220) % (W + 100) - 50, y = 120 + i * 30 + Math.sin(t * 0.08 + i) * 30, f = Math.sin(t * 0.5 + i) * 10; ctx.fillStyle = '#111'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 16, y - f); ctx.lineTo(x - 8, y + 2); ctx.lineTo(x, y + 4); ctx.lineTo(x + 8, y + 2); ctx.lineTo(x + 16, y - f); ctx.fill(); }
        const gx = 640 + Math.sin(t * 0.012) * 480, gy = 380 + Math.sin(t * 0.04) * 26;
        ctx.save(); ctx.globalAlpha = 0.55 + Math.sin(t * 0.05) * 0.2; ctx.fillStyle = '#e0e1f5'; ctx.beginPath(); ctx.arc(gx, gy, 32, Math.PI, 0); ctx.lineTo(gx + 32, gy + 40); for (let k = 0; k < 4; k++) ctx.lineTo(gx + 32 - (k + 0.5) * 16, gy + 40 + (k % 2 ? 0 : 10) + Math.sin(t * 0.2 + k) * 3); ctx.lineTo(gx - 32, gy + 40); ctx.fill(); ctx.fillStyle = '#10002b'; ctx.beginPath(); ctx.arc(gx - 10, gy - 4, 5, 0, TAU); ctx.arc(gx + 10, gy - 4, 5, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.ellipse(gx, gy + 14, 6, 8, 0, 0, TAU); ctx.fill(); ctx.restore();
        ctx.fillStyle = 'rgba(200,180,255,0.12)'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse((t * 0.5 + i * 400) % (W + 600) - 300, GROUND - 10, 300, 24, 0, 0, TAU); ctx.fill(); }
        for (const x of [300, 980]) { ctx.fillStyle = '#e9e3d5'; ctx.fillRect(x - 6, GROUND - 40, 12, 30); ctx.save(); ctx.shadowColor = '#ffb703'; ctx.shadowBlur = 18; ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.ellipse(x + Math.sin(t * 0.3 + x) * 1.5, GROUND - 48, 5, 9 + Math.sin(t * 0.5) * 2, 0, 0, TAU); ctx.fill(); ctx.restore(); }
      }
    },
    throne: {
      bake(ctx, r) {
        sky(ctx, ['#2b0f3a', '#8a1c3d', '#ff6b35', '#ffd166']);
        ctx.fillStyle = 'rgba(255,255,255,0.7)'; for (let i = 0; i < 60; i++) ctx.fillRect(r() * W, r() * 200, 2, 2);
        ctx.fillStyle = '#f8edeb'; for (let i = 0; i < 10; i++) cloud(ctx, i * 140 - 40, 600 + r() * 20, 1.4 + r() * 0.5, '#ffd6c9', 1);
        for (const x of [180, 420, 860, 1100]) { ctx.fillStyle = '#d4a373'; ctx.fillRect(x - 28, 220, 56, 380); ctx.fillStyle = '#b5835a'; for (let k = 0; k < 4; k++) ctx.fillRect(x - 22 + k * 13, 230, 5, 360); ctx.fillStyle = '#e9c46a'; ctx.fillRect(x - 40, 200, 80, 24); ctx.fillRect(x - 40, 590, 80, 16); }
        ctx.fillStyle = '#6a040f'; ctx.fillRect(560, 240, 160, 340); ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.moveTo(540, 240); ctx.lineTo(580, 170); ctx.lineTo(610, 220); ctx.lineTo(640, 140); ctx.lineTo(670, 220); ctx.lineTo(700, 170); ctx.lineTo(740, 240); ctx.fill(); ctx.fillStyle = '#9d0208'; ctx.fillRect(580, 270, 120, 200); ctx.fillStyle = '#ffd166'; ctx.fillRect(540, 470, 200, 30);
        ctx.fillStyle = grad(ctx, GROUND - 10, H, ['#e9c46a', '#a47148']); ctx.fillRect(0, GROUND - 10, W, H); ctx.fillStyle = '#9d0208'; ctx.fillRect(320, GROUND - 10, 640, H);
        ctx.fillStyle = '#ffd166'; ctx.fillRect(320, GROUND - 10, 640, 6); ctx.fillRect(0, GROUND - 14, W, 6);
      },
      anim(ctx, t) {
        for (let i = 0; i < 4; i++) { const x = (i * 330 + t * 0.4) % (W + 200) - 100, y = 300 + Math.sin(t * 0.03 + i * 2) * 20 + i * 15; ctx.fillStyle = '#7f5539'; ctx.beginPath(); ctx.moveTo(x - 40, y); ctx.lineTo(x + 40, y); ctx.lineTo(x + 10, y + 40); ctx.lineTo(x - 15, y + 34); ctx.fill(); ctx.fillStyle = '#52b788'; ctx.fillRect(x - 40, y - 6, 80, 8); }
        for (const x of [300, 980]) { ctx.fillStyle = '#495057'; ctx.fillRect(x - 18, GROUND - 70, 36, 60); ctx.fillStyle = '#343a40'; ctx.fillRect(x - 26, GROUND - 80, 52, 14); ctx.save(); ctx.shadowColor = '#ff6a00'; ctx.shadowBlur = 30; for (let k = 0; k < 3; k++) { ctx.fillStyle = ['#ff6a00', '#ffb703', '#fff3b0'][k]; const s = 1 - k * 0.3; ctx.beginPath(); ctx.moveTo(x - 22 * s, GROUND - 80); ctx.quadraticCurveTo(x - 10 * s, GROUND - 120 * s - Math.sin(t * 0.3 + k) * 10, x + Math.sin(t * 0.2) * 6, GROUND - 150 * s - Math.sin(t * 0.25) * 12); ctx.quadraticCurveTo(x + 10 * s, GROUND - 120 * s, x + 22 * s, GROUND - 80); ctx.fill(); } ctx.restore(); }
        for (let i = 0; i < 20; i++) { const k = (t * 0.004 + i * 0.05) % 1; ctx.fillStyle = '#ffd166'; ctx.globalAlpha = 1 - k; ctx.fillRect((i * 151) % W, GROUND - k * 500, 3, 3); } ctx.globalAlpha = 1;
      }
    }
  };

  function baked(id) {
    if (cache[id]) return cache[id];
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d');
    DEFS[id].bake(x, seeded(id.length * 977 + id.charCodeAt(0)));
    cache[id] = c; return c;
  }
  function draw(ctx, id, t) {
    ctx.drawImage(baked(id), 0, 0);
    DEFS[id].anim(ctx, t);
  }
  function thumb(ctx, id, x, y, w, h, t) {
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.translate(x, y); ctx.scale(w / W, h / H);
    draw(ctx, id, t);
    ctx.restore();
  }
  return { draw, thumb, baked };
})();
