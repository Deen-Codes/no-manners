// All sound is made live with Web Audio: gun pops, stingers and six tracks, so there is nothing to download or license.
const Snd = (() => {
  let ac, out, mus, warm, sfx, noise, step = 0, next = 0, cur = 0, choice = 0, opt = { vol: 0.6, sfx: true }, hot = 0;
  const f = n => 55 * Math.pow(2, n / 12), _ = null;
  // 16 steps to a bar. x = hit, o = soft hit. Bass and lead are semitones; root moves every bar.
  const TRACKS = [
    { n: 'Two Step', bpm: 132, sw: 0.018, k: 'x.........x.....', s: '....x.......x...', h: 'x.xox.xox.xox.xo', b: [0, _, _, 0, _, _, 12, _, 3, _, _, 3, _, 5, _, _], root: [0, -4, -2, -5], ch: [[0, 3, 7, 10], [0, 4, 7, 11], [0, 4, 7, 9], [0, 4, 7, 9]], st: '...x..x....x....', l: [_, _, 24, _, _, 27, _, _, 31, _, _, 29, _, _, 27, _], bt: 'sawtooth', lt: 'square' },
    { n: 'Slidey', bpm: 142, sw: 0, k: 'x.....x...x.....', s: '........x.....o.', h: 'x..x..x.x..x..xx', b: [0, _, _, _, _, _, 3, _, _, _, 0, _, -5, _, _, _], long: 1, root: [0, 0, -4, -2], ch: [[0, 3, 7], [0, 3, 8], [0, 4, 7], [0, 4, 7]], st: 'x...............', l: [36, _, _, 34, _, _, 31, _, _, _, 27, _, 29, _, _, _], bt: 'sine', lt: 'triangle' },
    { n: 'Sunny Side', bpm: 106, sw: 0.01, k: 'x.....x.x.....x.', s: '...x..x....x..x.', rim: 1, h: 'xoxoxoxoxoxoxoxo', b: [0, _, _, 0, _, _, 7, _, _, _, 5, _, 4, _, _, _], root: [3, 1, 5, -2], ch: [[0, 4, 7], [0, 3, 7], [0, 3, 7], [0, 4, 7]], st: '..x...x...x..x..', l: [_, _, 24, _, 28, _, _, 31, _, _, 28, _, 26, _, 24, _], bt: 'triangle', lt: 'sine' },
    { n: 'Big Room', bpm: 126, sw: 0, k: 'x...x...x...x...', s: '....x.......x...', h: '..x...x...x...x.', b: [_, _, 0, _, _, _, 0, 12, _, _, 0, _, _, _, 10, _], root: [-2, 1, -4, 3], ch: [[0, 3, 7, 10], [0, 4, 7], [0, 4, 7, 11], [0, 4, 7]], st: 'x..x..x...x..x..', l: [_, _, _, _, 31, _, 34, _, _, _, 31, _, 29, _, 27, _], bt: 'sawtooth', lt: 'sawtooth' },
    { n: "Kettle's On", bpm: 84, sw: 0.05, k: 'x......x..x.....', s: '....o.......o...', h: 'o.o.o.oxo.o.o.o.', b: [0, _, _, _, _, _, _, 0, _, _, 7, _, _, _, _, _], root: [0, 5, -2, 3], ch: [[0, 3, 7, 10, 14], [0, 3, 7, 10], [0, 4, 7, 10], [0, 4, 7, 11]], st: 'x.......o.......', soft: 1, l: [_, _, _, _, 27, _, _, 31, _, _, _, _, 34, _, _, _], bt: 'sine', lt: 'sine' },
    { n: 'No Signal', bpm: 140, sw: 0, k: 'x..x......x..x..', s: '........x.......', h: 'x...x...x...x.xx', b: [0, _, 0, _, _, 12, _, 1, _, _, 0, _, _, 3, _, _], root: [-3, -3, -3, -5], ch: [[0, 3, 7], [0, 3, 7], [0, 3, 6], [0, 3, 7]], st: '......x.........', l: [24, _, _, 25, _, _, 24, _, 31, _, _, 30, _, _, 27, _], bt: 'square', lt: 'square' }
  ];
  const pickNew = () => { let n; do n = (Math.random() * TRACKS.length) | 0; while (n === cur); return n; };
  function start() {
    if (ac) { if (ac.state !== 'running') ac.resume().catch(() => {}); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try {
      ac = new AC(); out = ac.createDynamicsCompressor(); out.connect(ac.destination); mus = ac.createGain(); warm = ac.createBiquadFilter(); warm.type = 'lowpass'; sfx = ac.createGain(); mus.connect(warm).connect(out); sfx.connect(out); set(opt); hotter(hot);
      noise = ac.createBuffer(1, ac.sampleRate * 0.5, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      next = ac.currentTime + 0.1; setInterval(sched, 40);
    } catch (e) { ac = null; }
  }
  function set(o) { opt = { ...opt, ...o }; if (ac) { mus.gain.value = opt.vol * 0.42; sfx.gain.value = opt.sfx ? 0.75 : 0; } }
  function hotter(v) { hot = +v; if (ac) warm.frequency.setTargetAtTime(hot ? 9000 : 1500, ac.currentTime, 0.4); } // softer and further away in menus
  function env(g, t, a, len) { g.gain.setValueAtTime(a, t); g.gain.exponentialRampToValueAtTime(0.0008, t + len); }
  function tone(type, a, b, len, vol, t = ac.currentTime, to = sfx) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, b), t + len); env(g, t, vol, len); o.connect(g).connect(to); o.start(t); o.stop(t + len + 0.02); }
  function hiss(freq, len, vol, t = ac.currentTime, to = sfx, type = 'bandpass') { const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; fl.type = type; fl.frequency.value = freq; env(g, t, vol, len); s.connect(fl).connect(g).connect(to); s.start(t, Math.random() * 0.2, len + 0.02); }
  function sched() {
    if (!ac || ac.state !== 'running') return; if (next < ac.currentTime - 0.3) next = ac.currentTime + 0.05;
    while (next < ac.currentTime + 0.14) {
      const T = TRACKS[cur], s = step % 16, bars = (step / 16) | 0, bar = bars % 4, part = (bars >> 2) % 4, t = next + (s % 2 ? T.sw : 0), on = p => p[s] !== '.', v = p => p[s] === 'x' ? 1 : 0.45, brk = part === 3 && bar < 2; // four parts of four bars: groove, chords, tune, break
      if (opt.vol > 0 && choice < 7) {
        if (!brk && (on(T.k) || (hot === 2 && s % 4 === 0))) tone('sine', 145, 42, T.soft ? 0.16 : 0.22, T.soft ? 0.6 : 0.95, t, mus);
        if (on(T.s) && !(brk && bar === 0)) { if (T.rim) tone('triangle', 900, 600, 0.05, 0.3, t, mus); else { hiss(1900, T.soft ? 0.09 : 0.13, 0.55 * v(T.s), t, mus); tone('triangle', 230, 150, 0.08, 0.3 * v(T.s), t, mus); } }
        if (on(T.h) || hot === 2) hiss(8500, s % 4 === 2 ? 0.08 : 0.035, (on(T.h) ? 0.26 * v(T.h) : 0.12), t, mus, 'highpass');
        const bn = T.b[s]; if (bn !== _ && !(brk && bar === 0)) { const n = f(bn + T.root[bar]), len = T.long ? 0.55 : 0.21; if (T.bt !== 'sine') tone(T.bt, n, n, len * 0.9, T.bt === 'square' ? 0.12 : 0.15, t, mus); tone('sine', n, T.long && s === 6 ? n * 1.33 : n, len, 0.5, t, mus); }
        if (part && on(T.st)) for (const c of T.ch[bar]) tone(T.soft ? 'triangle' : 'square', f(24 + c + T.root[bar]), f(24 + c + T.root[bar]), T.soft ? 1.1 : brk ? 0.4 : 0.16, (T.soft ? 0.07 : 0.032) * v(T.st), t, mus);
        const ln = T.l[s]; if (part >= 2 && ln !== _ && !(bar === 1 && s > 7)) tone(T.lt, f(ln + 12 + (bar === 3 ? T.root[3] - T.root[0] : 0)), f(ln + 12 + (bar === 3 ? T.root[3] - T.root[0] : 0)), 0.2, T.lt === 'sine' || T.lt === 'triangle' ? 0.14 : 0.04, t, mus);
      }
      step++; next += 60 / T.bpm / 4; if (choice === 0 && step >= 16 * 48) skip();
    }
  }
  function skip() { if (choice === 0) { cur = pickNew(); step = 0; } }
  const ok = fn => (...a) => { if (ac && ac.state === 'running' && opt.sfx) fn(...a); };
  cur = (Math.random() * TRACKS.length) | 0;
  return {
    start, set, hot: hotter, skip, names: ['Shuffle', ...TRACKS.map(t => t.n), 'Off'], choose(i) { choice = i; if (i > 0 && i < 7) { cur = i - 1; step = 0; } }, now: () => TRACKS[cur].n, beat: () => ac && ac.state === 'running' ? ac.currentTime * TRACKS[cur].bpm / 60 : performance.now() / 1000 * 2,
    shot: ok(([hz, len, vol], near) => { const v = vol * near; if (v < 0.03) return; hiss(hz * 4, len, v * 0.7); tone('square', hz, hz * 0.3, len, v * 0.22); }),
    hit: ok(h => tone('triangle', h ? 1900 : 1300, h ? 1500 : 900, 0.06, 0.3)),
    kill: ok(n => [0, 4, 7, 12].slice(0, 2 + Math.min(2, n)).forEach((k, i) => tone('square', 440 * 2 ** ((k + Math.min(n, 6)) / 12), 440 * 2 ** ((k + Math.min(n, 6)) / 12), 0.12, 0.16, ac.currentTime + i * 0.06))),
    hurt: ok(() => { hiss(500, 0.12, 0.6); tone('sine', 160, 70, 0.12, 0.4); }), jump: ok(() => tone('sine', 260, 520, 0.12, 0.2)), boing: ok(() => tone('sine', 180, 900, 0.3, 0.4)), step: ok(() => hiss(420, 0.05, 0.12)),
    land: ok(() => { hiss(260, 0.12, 0.5); tone('sine', 120, 50, 0.14, 0.4); }), reload: ok(() => { hiss(2600, 0.04, 0.4); hiss(1800, 0.05, 0.4, ac.currentTime + 0.12); }), boom: ok(v => { hiss(300, 0.45, v); tone('sine', 130, 30, 0.4, v * 0.8); }),
    power: ok(() => [0, 5, 9, 14].forEach((k, i) => tone('triangle', 330 * 2 ** (k / 12), 330 * 2 ** (k / 12), 0.16, 0.25, ac.currentTime + i * 0.05))), horn: ok(() => { for (const i of [0, 0.32]) for (const h of [233, 294]) tone('sawtooth', h, h, 0.26, 0.2, ac.currentTime + i); }),
    slide: ok(() => { hiss(900, 0.35, 0.35); tone('sine', 300, 90, 0.3, 0.15); }), pop: ok(() => { tone('sine', 420, 90, 0.16, 0.5); hiss(1400, 0.1, 0.5); }), lose: ok(() => tone('triangle', 330, 110, 0.5, 0.3)), tick: ok(() => tone('triangle', 700, 700, 0.05, 0.2))
  };
})();
