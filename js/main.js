// main.js — game loop (fixed 60 Hz), scene manager, canvas scaling, controller toasts
'use strict';
const Game = {
  scene: null, t: 0, debug: false, session: { mode: 'story', diff: 'normal', rounds: 2, time: 99 }, story: null, toasts: [],
  go(s) { this.scene = s; if (s.enter) s.enter(); },
  newStory(ci) {
    const others = shuffle(CHARS.map((c, i) => i).filter(i => i !== ci)).slice(0, 9);
    this.story = { ci, diff: this.session.diff || 'normal', idx: 0, order: others, continues: 0, start: Date.now() };
    Store.set('toonbrawl.story.v1', this.story);
  },
  toast(s, ok) { this.toasts.push({ s, ok, t: 0 }); }
};

(function boot() {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  canvas.width = W; canvas.height = H;
  Input.attachCanvas(canvas);

  const fsBtn = document.getElementById('fs');
  fsBtn.addEventListener('click', () => {
    const el = document.getElementById('wrap');
    try {
      if (document.fullscreenElement) document.exitFullscreen();
      else if (el.requestFullscreen) el.requestFullscreen().catch(() => { });
    } catch (e) { /* fullscreen not allowed here */ }
    canvas.focus();
  });
  window.addEventListener('keydown', e => { if (e.code === 'F9') Game.debug = !Game.debug; });

  let last = performance.now(), acc = 0;
  const STEP = 1000 / 60;
  Game.go(new TitleScene(false));

  function frame(now) {
    acc += Math.min(200, now - last); last = now;
    let steps = 0;
    while (acc >= STEP && steps < 5) {
      Input.update();
      for (const e of Input.padEvents) {
        Game.toast((e.t === 'connected' ? 'Controller connected: ' : 'Controller disconnected: ') + Input.padName({ id: e.id }), e.t === 'connected');
        if (e.t === 'connected') Sound.sfx.select(); else Sound.sfx.back();
      }
      try { Game.scene.update(); } catch (err) { console.error(err); }
      Input.endFrame();
      Game.t++; acc -= STEP; steps++;
      for (const t of Game.toasts) t.t++;
      Game.toasts = Game.toasts.filter(t => t.t < 200);
    }
    if (steps === 5) acc = 0;
    try { Game.scene.draw(ctx); } catch (err) { console.error(err); }
    // toasts
    Game.toasts.forEach((t, i) => {
      const a = Math.min(1, t.t / 10, (200 - t.t) / 20);
      ctx.save(); ctx.globalAlpha = a;
      ctx.fillStyle = t.ok ? '#06d6a0' : '#e63946'; rrect(ctx, W / 2 - 300, 150 + i * 54, 600, 44, 12); ctx.fill();
      ctx.restore();
      txt(ctx, t.s, W / 2, 173 + i * 54, { size: 18, font: FONT_B, alpha: a });
    });
    requestAnimationFrame(frame);
  }
  const start = () => requestAnimationFrame(t => { last = t; frame(t); });
  if (document.fonts && document.fonts.load) {
    Promise.race([
      Promise.all([document.fonts.load('40px "Bangers"'), document.fonts.load('800 20px "Nunito"')]),
      new Promise(r => setTimeout(r, 1500))
    ]).then(start, start);
  } else start();
})();
