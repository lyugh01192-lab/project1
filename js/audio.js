// audio.js — procedural SFX and chiptune music with the Web Audio API (no asset files)
'use strict';
const Sound = (() => {
  let ac = null, master, sfxBus, musBus, noiseBuf;
  const vol = Store.get('toonbrawl.vol.v1', { master: 0.8, music: 0.55, sfx: 0.85 });
  function applyVol() { if (!ac) return; master.gain.value = vol.master; musBus.gain.value = vol.music * 0.5; sfxBus.gain.value = vol.sfx; }
  function setVol(k, v) { vol[k] = clamp(Math.round(v * 10) / 10, 0, 1); applyVol(); Store.set('toonbrawl.vol.v1', vol); }

  function unlock() {
    try {
      if (!ac) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        ac = new AC();
        master = ac.createGain(); master.connect(ac.destination);
        const comp = ac.createDynamicsCompressor(); comp.connect(master);
        sfxBus = ac.createGain(); sfxBus.connect(comp);
        musBus = ac.createGain(); musBus.connect(comp);
        noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
        const d = noiseBuf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        applyVol();
        if (pendingSong) { const s = pendingSong; pendingSong = null; play(s); }
      }
      if (ac.state === 'suspended') ac.resume();
    } catch (e) { ac = null; }
  }

  function tone(o) {
    if (!ac) return;
    const t = ac.currentTime + (o.when || 0), dur = o.dur || 0.12;
    const osc = ac.createOscillator(), g = ac.createGain();
    osc.type = o.type || 'square';
    osc.frequency.setValueAtTime(o.f || 440, t);
    if (o.f2) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.f2), t + dur);
    const v = o.vol === undefined ? 0.25 : o.vol;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + (o.atk || 0.005));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g); g.connect(o.dest || sfxBus);
    osc.start(t); osc.stop(t + dur + 0.02);
  }
  function noise(o) {
    if (!ac) return;
    const t = ac.currentTime + (o.when || 0), dur = o.dur || 0.15;
    const src = ac.createBufferSource(); src.buffer = noiseBuf;
    const f = ac.createBiquadFilter(); f.type = o.ft || 'bandpass';
    f.frequency.setValueAtTime(o.f || 1200, t);
    if (o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, t + dur);
    f.Q.value = o.q || 1;
    const g = ac.createGain();
    const v = o.vol === undefined ? 0.3 : o.vol;
    g.gain.setValueAtTime(v, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(o.dest || sfxBus);
    src.start(t, Math.random() * 0.5); src.stop(t + dur + 0.02);
  }

  // ---------- SFX ----------
  const sfx = {
    move() { tone({ f: 660, dur: 0.05, vol: 0.12, type: 'square' }); },
    select() { tone({ f: 523, dur: 0.08, vol: 0.18 }); tone({ f: 784, dur: 0.12, vol: 0.18, when: 0.07 }); },
    back() { tone({ f: 440, f2: 220, dur: 0.12, vol: 0.15, type: 'triangle' }); },
    whoosh(p = 1) { noise({ f: 600 * p, f2: 2400 * p, dur: 0.12, vol: 0.18, q: 2 }); },
    hit(power = 1) {
      noise({ f: 900, f2: 200, dur: 0.12 + power * 0.06, vol: 0.35 + power * 0.15, ft: 'lowpass', q: 1 });
      tone({ type: 'sine', f: 160 + Math.random() * 30, f2: 50, dur: 0.12 + power * 0.08, vol: 0.4 + power * 0.15 });
      if (power > 1) noise({ f: 3000, f2: 800, dur: 0.1, vol: 0.2, q: 3, when: 0.01 });
    },
    block() { tone({ type: 'square', f: 1400, f2: 900, dur: 0.06, vol: 0.12 }); noise({ f: 4000, dur: 0.05, vol: 0.15, q: 6 }); },
    parry() { tone({ type: 'triangle', f: 1800, dur: 0.25, vol: 0.2 }); tone({ type: 'triangle', f: 2700, dur: 0.3, vol: 0.14, when: 0.03 }); },
    jump() { tone({ type: 'square', f: 300, f2: 620, dur: 0.1, vol: 0.08 }); },
    land() { noise({ f: 300, dur: 0.06, vol: 0.12, ft: 'lowpass' }); },
    dodge() { noise({ f: 1500, f2: 400, dur: 0.18, vol: 0.15, q: 1.5 }); },
    ko() {
      tone({ type: 'sawtooth', f: 400, f2: 60, dur: 0.9, vol: 0.3 });
      noise({ f: 500, f2: 80, dur: 0.8, vol: 0.4, ft: 'lowpass' });
    },
    countdown() { tone({ type: 'square', f: 880, dur: 0.1, vol: 0.15 }); },
    fight() { [523, 659, 784, 1046].forEach((f, i) => tone({ type: 'square', f, dur: 0.15, vol: 0.18, when: i * 0.06 })); },
    win() { [523, 659, 784, 659, 784, 1046].forEach((f, i) => tone({ type: 'square', f, dur: 0.18, vol: 0.16, when: i * 0.12 })); },
    lose() { [392, 370, 349, 262].forEach((f, i) => tone({ type: 'triangle', f, dur: 0.35, vol: 0.2, when: i * 0.25 })); },
    explode() { noise({ f: 800, f2: 60, dur: 0.6, vol: 0.5, ft: 'lowpass' }); tone({ type: 'sine', f: 90, f2: 30, dur: 0.5, vol: 0.5 }); },
    super() { tone({ type: 'sawtooth', f: 200, f2: 900, dur: 0.35, vol: 0.18 }); noise({ f: 2000, f2: 6000, dur: 0.3, vol: 0.12, q: 2 }); },
    // per-character "voice" blips
    voice(v, kind) {
      const b = v.base, w = v.wave;
      if (kind === 'atk') tone({ type: w, f: b * 1.4, f2: b, dur: 0.08, vol: 0.07 });
      else if (kind === 'heavy') { tone({ type: w, f: b * 1.1, f2: b * 1.6, dur: 0.06, vol: 0.08 }); tone({ type: w, f: b * 1.6, f2: b * 0.8, dur: 0.12, vol: 0.08, when: 0.06 }); }
      else if (kind === 'hurt') tone({ type: w, f: b * 1.8, f2: b * 0.9, dur: 0.14, vol: 0.09 });
      else if (kind === 'special') { for (let i = 0; i < 4; i++) tone({ type: w, f: b * (1 + i * 0.35), dur: 0.08, vol: 0.09, when: i * 0.05 }); }
      else if (kind === 'win') { for (let i = 0; i < 5; i++) tone({ type: w, f: b * [1, 1.25, 1.5, 1.25, 2][i], dur: 0.1, vol: 0.09, when: i * 0.09 }); }
      else if (kind === 'lose') tone({ type: w, f: b * 1.5, f2: b * 0.4, dur: 0.6, vol: 0.1 });
    },
    // special-move signature sounds
    spec(kind) {
      switch (kind) {
        case 'fire': noise({ f: 400, f2: 2000, dur: 0.4, vol: 0.3, q: 0.8 }); tone({ type: 'sawtooth', f: 120, f2: 500, dur: 0.3, vol: 0.12 }); break;
        case 'wind': noise({ f: 300, f2: 3000, dur: 0.6, vol: 0.25, q: 3 }); break;
        case 'quake': tone({ type: 'sine', f: 70, f2: 30, dur: 0.6, vol: 0.6 }); noise({ f: 200, dur: 0.5, vol: 0.4, ft: 'lowpass' }); break;
        case 'zap': for (let i = 0; i < 6; i++) tone({ type: 'sawtooth', f: 800 + Math.random() * 1200, dur: 0.05, vol: 0.08, when: i * 0.04 }); break;
        case 'anchor': tone({ type: 'triangle', f: 220, f2: 110, dur: 0.3, vol: 0.2 }); noise({ f: 800, f2: 300, dur: 0.3, vol: 0.2 }); break;
        case 'rocket': noise({ f: 200, f2: 1500, dur: 0.5, vol: 0.35, q: 0.6 }); tone({ type: 'square', f: 150, f2: 400, dur: 0.4, vol: 0.1 }); break;
        case 'sizzle': noise({ f: 5000, dur: 0.4, vol: 0.2, q: 0.5, ft: 'highpass' }); tone({ type: 'square', f: 500, f2: 800, dur: 0.1, vol: 0.1 }); break;
        case 'hex': for (let i = 0; i < 5; i++) tone({ type: 'sine', f: [880, 1174, 1396, 1760, 2093][i], dur: 0.15, vol: 0.1, when: i * 0.05 }); break;
        case 'charge': tone({ type: 'square', f: 200, f2: 300, dur: 0.4, vol: 0.15 }); noise({ f: 300, dur: 0.4, vol: 0.2, ft: 'lowpass' }); break;
        case 'bass': tone({ type: 'sine', f: 55, dur: 0.6, vol: 0.6 }); tone({ type: 'square', f: 110, f2: 55, dur: 0.4, vol: 0.12 }); break;
        case 'ice': for (let i = 0; i < 4; i++) tone({ type: 'triangle', f: 1500 + i * 400, f2: 3000, dur: 0.12, vol: 0.08, when: i * 0.06 }); noise({ f: 6000, dur: 0.3, vol: 0.12, ft: 'highpass' }); break;
        case 'meteor': noise({ f: 2000, f2: 200, dur: 0.8, vol: 0.3, q: 0.7 }); break;
        default: this.super();
      }
    }
  };

  // ---------- music ----------
  const SCALES = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10], phryg: [0, 1, 3, 5, 7, 8, 10], penta: [0, 2, 4, 7, 9, 12, 14] };
  const SONGS = {
    menu: { bpm: 128, root: 60, scale: 'major', prog: [0, 5, 3, 4], seed: 11, lead: 'square', bass: 'triangle', drums: 1 },
    select: { bpm: 112, root: 62, scale: 'dorian', prog: [0, 3, 0, 4], seed: 5, lead: 'triangle', bass: 'triangle', drums: 1 },
    s0: { bpm: 140, root: 60, scale: 'major', prog: [0, 3, 4, 3], seed: 21, lead: 'square', bass: 'triangle', drums: 2 },
    s1: { bpm: 132, root: 57, scale: 'minor', prog: [0, 5, 2, 6], seed: 33, lead: 'square', bass: 'sawtooth', drums: 2 },
    s2: { bpm: 124, root: 62, scale: 'penta', prog: [0, 3, 4, 0], seed: 9, lead: 'triangle', bass: 'triangle', drums: 2 },
    s3: { bpm: 118, root: 64, scale: 'penta', prog: [0, 2, 3, 2], seed: 41, lead: 'sine', bass: 'triangle', drums: 1 },
    s4: { bpm: 150, root: 57, scale: 'dorian', prog: [0, 6, 5, 4], seed: 77, lead: 'sawtooth', bass: 'square', drums: 3 },
    s5: { bpm: 156, root: 52, scale: 'phryg', prog: [0, 1, 0, 6], seed: 13, lead: 'sawtooth', bass: 'sawtooth', drums: 3 },
    s6: { bpm: 120, root: 64, scale: 'minor', prog: [0, 5, 3, 4], seed: 64, lead: 'triangle', bass: 'triangle', drums: 1 },
    s7: { bpm: 144, root: 55, scale: 'minor', prog: [0, 6, 5, 6], seed: 88, lead: 'square', bass: 'sawtooth', drums: 3 },
    s8: { bpm: 110, root: 53, scale: 'phryg', prog: [0, 1, 5, 4], seed: 99, lead: 'triangle', bass: 'square', drums: 2 },
    s9: { bpm: 164, root: 50, scale: 'phryg', prog: [0, 1, 6, 4], seed: 666, lead: 'sawtooth', bass: 'sawtooth', drums: 3 },
    victory: { bpm: 140, root: 60, scale: 'major', prog: [0, 3, 4, 0], seed: 3, lead: 'square', bass: 'triangle', drums: 1 },
    ending: { bpm: 100, root: 60, scale: 'major', prog: [0, 5, 3, 4], seed: 2026, lead: 'triangle', bass: 'triangle', drums: 1 }
  };
  let cur = null, pendingSong = null, timer = null;
  function makePattern(s) {
    const r = seeded(s.seed), sc = SCALES[s.scale];
    const lead = [], bass = [];
    let deg = 4;
    for (let bar = 0; bar < 8; bar++) {
      const chord = s.prog[bar % 4];
      for (let st = 0; st < 16; st++) {
        // bass
        if (st % 2 === 0) bass.push(chord + (st % 8 === 4 ? 7 : 0) - (st % 4 === 2 && r() < 0.3 ? 2 : 0)); else bass.push(null);
        // lead (repeat motif every 2 bars with variation)
        if (bar % 2 === 1 && r() < 0.6) { lead.push(lead[lead.length - 16]); continue; }
        if ((st % 2 === 0 && r() < 0.72) || (st % 2 === 1 && r() < 0.22)) {
          deg += Math.floor(r() * 5) - 2; deg = clamp(deg, 0, 9);
          if (st === 0) deg = chord + 2 * Math.floor(r() * 2);
          lead.push(deg);
        } else lead.push(null);
      }
    }
    const note = d => { const o = Math.floor(d / sc.length); return s.root + sc[((d % sc.length) + sc.length) % sc.length] + 12 * o; };
    return { lead: lead.map(d => d === null || d === undefined ? null : note(d) + 12), bass: bass.map(d => d === null ? null : note(d) - 24), len: 128 };
  }
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
  function play(name) {
    if (cur && cur.name === name) return;
    stop();
    if (!ac) { pendingSong = name; return; }
    const s = SONGS[name]; if (!s) return;
    const pat = makePattern(s);
    cur = { name, s, pat, step: 0, next: ac.currentTime + 0.1 };
    const spb = 60 / s.bpm / 4;
    timer = setInterval(() => {
      if (!cur || !ac) return;
      while (cur.next < ac.currentTime + 0.15) {
        const i = cur.step % pat.len, when = cur.next - ac.currentTime;
        const L = pat.lead[i], B = pat.bass[i];
        if (L) tone({ type: s.lead, f: mtof(L), dur: spb * 1.6, vol: 0.07, when, dest: musBus, atk: 0.01 });
        if (B) tone({ type: s.bass, f: mtof(B), dur: spb * 1.8, vol: 0.16, when, dest: musBus, atk: 0.01 });
        const st = i % 16;
        if (s.drums) {
          if (st % 8 === 0 || (s.drums > 2 && st % 8 === 6)) tone({ type: 'sine', f: 150, f2: 40, dur: 0.12, vol: 0.4, when, dest: musBus });
          if (st % 8 === 4) noise({ f: 1800, dur: 0.1, vol: 0.18, when, dest: musBus, q: 0.7 });
          if (s.drums > 1 && st % 2 === 0) noise({ f: 8000, dur: 0.03, vol: 0.06, when, dest: musBus, ft: 'highpass' });
          if (s.drums > 2 && st % 4 === 3) noise({ f: 8000, dur: 0.02, vol: 0.05, when, dest: musBus, ft: 'highpass' });
        }
        cur.step++; cur.next += spb;
      }
    }, 30);
  }
  function stop() { if (timer) clearInterval(timer); timer = null; cur = null; pendingSong = null; }

  // Optional cartoon announcer via speech synthesis (silently skipped where unsupported)
  function announce(text) {
    try {
      if (!window.speechSynthesis || vol.voice === false || vol.sfx === 0 || vol.master === 0) return;
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 1.05; u.pitch = 0.6; u.volume = vol.master * vol.sfx;
      speechSynthesis.cancel(); speechSynthesis.speak(u);
    } catch (e) { /* not available */ }
  }

  function setVoice(on) { vol.voice = !!on; Store.set('toonbrawl.vol.v1', vol); }
  return { unlock, sfx, play, stop, vol, setVol, setVoice, announce, get ready() { return !!ac; } };
})();
