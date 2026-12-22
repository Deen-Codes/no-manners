// No Manners: match rules, physics, bots, controls and screens.
// Every fighter is driven only through its `in` object, so an online player can later replace a bot without touching the rules.
{
const $ = i => document.getElementById(i), V3 = T3.Vector3, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rand = (a, b) => a + Math.random() * (b - a), pick = a => a[(Math.random() * a.length) | 0];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const wrap = a => { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; };

// ---- saved choices ------------------------------------------------------
const S = { v: 2, crew: 0, gun: 1, map: 0, mode: 'team', level: 3, form: 0, sens: 1, auto: true, sfx: true, clout: 0, jobs: null, style: {}, own: { hat: [0], dance: [0], exit: [0] }, box: 0, xp: [0, 0, 0, 0, 0, 0], played: 0, day: '', streak: 0, size: 1, edge: 0, song: 0, vol: 0.6, perk: 0, id: '', tag: '', friends: [], view: 0 };
try { const o = JSON.parse(localStorage.getItem('nomanners') || '{}'); if (o.v !== 2) { delete o.level; delete o.mode; } Object.assign(S, o, { v: 2 }); } catch (e) {}
S.crew %= CREW.length; S.gun %= PRIMARY.length; S.map %= MAPS.length;
const save = () => { try { localStorage.setItem('nomanners', JSON.stringify(S)); } catch (e) {} };
const thumbs = matchMedia('(pointer:coarse)').matches; let hosted = /claude/.test(location.hostname) || !!window.claude; try { hosted = hosted || window.self !== window.top; } catch (e) { hosted = true; }
if (!Array.isArray(S.friends)) S.friends = []; while (S.xp.length < CREW.length) S.xp.push(0);
const JOBS = [['ko', 'Get 12 knockouts', 12], ['head', 'Land 5 headshots', 5], ['win', 'Win 2 matches', 2], ['aura', 'Go gold 3 times', 3], ['ab', 'Use your ability 10 times', 10], ['air', 'Get 3 knockouts in the air', 3], ['slide', 'Get 3 knockouts mid-slide', 3], ['dance', 'Dance after a knockout twice', 2], ['multi', 'Get 2 double knockouts', 2]];
const newJob = not => { const o = JOBS.map((_, i) => i).filter(i => !not.includes(i)); return { j: pick(o), n: 0 }; };
if (!Array.isArray(S.jobs)) S.jobs = []; S.jobs = S.jobs.filter(j => JOBS[j.j]).slice(0, 3); while (S.jobs.length < 3) S.jobs.push(newJob(S.jobs.map(j => j.j)));
const RANKS = ['Nobody', 'Local', 'Known', 'Certified', 'Notorious', 'Main character', 'Icon', 'No manners'];
const rankAt = r => 250 * r * (r + 1), rankOf = c => { let r = 0; while (r < RANKS.length - 1 && c >= rankAt(r + 1)) r++; return r; };
const lvAt = l => 30 * l * (l - 1), lvOf = x => { let l = 1; while (x >= lvAt(l + 1)) l++; return l; };
// Style: colours are free, the rest comes out of drip boxes
const PAL = ['#ff3b2f', '#ff7a1a', '#ffc21a', '#e6ff3f', '#36c26e', '#00a88f', '#38c9ff', '#1f7bff', '#8a5cff', '#ff4fa0', '#ffffff', '#17120f'];
const DANCES = ['Fist pump', 'Both arms up', 'The robot', 'Spin cycle', 'Dad at a wedding'];
const EXITS = [{ n: 'Confetti', c: ['#ff3b2f', '#1f7bff', '#ffc21a', '#ff4fa0', '#fff'] }, { n: 'Feathers', c: ['#fff', '#e4e8f0', '#8d97a8'], g: 2.5 }, { n: 'Payday', c: ['#ffd21a', '#ffb400', '#fff3b0'] }, { n: 'Burnt toast', c: ['#b8692a', '#f7d796', '#17120f'] }, { n: 'Slime', c: ['#36c26e', '#e6ff3f', '#1c8a63'] }, { n: 'Heartbreak', c: ['#ff4fa0', '#ff8fbd', '#c4204f'], g: 5 }];
const STUFF = { hat: HATS, dance: DANCES, exit: EXITS }, nameOf = (k, i) => typeof STUFF[k][i] === 'string' ? STUFF[k][i] : STUFF[k][i].n;
const look1 = c => { const o = S.style[c] || (S.style[c] = {}); if (!Array.isArray(o.c)) o.c = [...CREW[c].skins[0]]; for (const k of ['hat', 'dance', 'exit']) if (!S.own[k].includes(o[k])) o[k] = 0; return o; };
// Today's twist is the same for everybody and changes at midnight
const TWISTS = [{ n: 'Big heads', t: 'Heads are massive. You know what to do.', head: 1.9 }, { n: 'Moon boots', t: 'Barely any gravity.', grav: 0.42 }, { n: 'Sugar rush', t: 'Everyone moves half as fast again.', speed: 1.5 }, { n: 'Party Foul only', t: 'Confetti bombs. Nothing else.', gun: 4 }, { n: 'Glass', t: 'Double damage for everyone.', dmg: 2 }];
const dayNo = () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); }, TW = TWISTS[dayNo() % TWISTS.length];
const PERKS = [{ n: 'Quick hands', t: 'Reload 40% faster.' }, { n: 'Light feet', t: 'Move 8% faster.' }, { n: 'Steady', t: 'Shots spread half as much.' }, { n: 'Restless', t: 'Ability back 30% sooner.' }], perk = (p, i) => p === me && S.perk === i;
const MODES = [{ id: 'team', n: '4 v 4', t: 'First team to 40 knockouts.' }, { id: 'aux', n: 'The Aux', t: 'Stand by the speaker to score. First to 60.', go: 'Stand in the ring to score' }, { id: 'drip', n: 'Dropped Drip', t: 'Knock someone out and they drop a trainer. Grab it to score, or grab a mate\'s to stop them. First to 25.', go: 'Knockouts drop a trainer. Grab it to score' }, { id: 'guns', n: 'Hand Me Downs', t: 'Everyone for themselves. Every 2 knockouts you get a new gun. First to 12.', go: 'New gun every 2 knockouts. First to 12' }, { id: 'solo', n: 'Solo', t: 'Everyone for themselves. First to 15.', go: 'Trust nobody. First to 15' }, { id: 'twist', n: TW.n, t: `Today only. ${TW.t}`, go: TW.t }];
const ffa = m => m === 'solo' || m === 'guns', LADDER = [0, 1, 2, 3, 4, SIDE], rung = p => LADDER[Math.min(LADDER.length - 1, p.kills >> 1)], fixed = () => !!(G && (G.guns || (G.tw && G.tw.gun)));
// Maps come out of a shuffled bag: all ten turn up before any repeats
const testing = location.hash === '#test';
function nextMap() { if (testing) return S.map; let b = Array.isArray(S.bag) ? S.bag.filter(i => MAPS[i]) : []; if (!b.length) { b = MAPS.map((_, i) => i).sort(() => Math.random() - 0.5); if (b[b.length - 1] === S.map) b.unshift(b.pop()); } S.map = b.pop(); S.bag = b; return S.map; }
if (!MODES.some(m => m.id === S.mode)) S.mode = 'team';

// ---- renderer -----------------------------------------------------------
const R = new T3.WebGLRenderer({ canvas: $('c'), antialias: true, powerPreference: 'high-performance' });
let ratio = Math.min(devicePixelRatio || 1, 2); R.setPixelRatio(ratio); R.shadowMap.enabled = true; R.shadowMap.type = T3.PCFShadowMap; R.shadowMap.autoUpdate = false;
const scene = new T3.Scene(), cam = new T3.PerspectiveCamera(70, 1, 0.1, 400), hemi = new T3.HemisphereLight('#fff', '#999', 1.7), sun = new T3.DirectionalLight('#fff', 2.3);
sun.position.set(16, 34, 12); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -32, right: 32, top: 34, bottom: -34, near: 1, far: 90 }); sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.05;
scene.add(hemi, sun);
const stage = new T3.Scene(), sCam = new T3.PerspectiveCamera(32, 1, 0.1, 60); stage.add(new T3.HemisphereLight('#fff', '#c9a', 1.9)); { const l = new T3.DirectionalLight('#fff', 2.2); l.position.set(-3, 5, 6); stage.add(l); }
// Four podiums: yours, then up to three of your squad
const SLOT = [-0.98, 0.98, 2.9, -2.9], pods = SLOT.map(() => { const b = new Bld(0.03); b.add('cyl', '#fff', 1.7, 0.46, 1.7, 0, -0.24, 0).add('cyl', INK, 1.72, 0.05, 1.72, 0, -0.44, 0, null, 0); const g = b.build(); stage.add(g); return g; });
// The 3D view fills a landscape box. The interface is laid out at a fixed design height and scaled to it.
let W = 1, H = 1, US = 1, UW = 844, UH = 390, AY = 0, stageX = 0; const wide = true, inset = { l: 0, r: 0, t: 0, b: 0 };
const probe = document.createElement('div'); probe.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)'; document.body.append(probe);
let rot = false; const PX = e => rot ? e.clientY : e.clientX, PY = e => rot ? innerWidth - e.clientX : e.clientY; // where a touch is, in the game's own sideways picture
function resize() {
  const iw = innerWidth, ih = innerHeight, tall = ih > iw; rot = tall && thumbs; $('turn').hidden = true;
  W = rot ? ih : iw; H = rot ? iw : tall ? Math.round(iw * 0.56) : ih; AY = tall && !rot ? (ih - H) >> 1 : 0; const a = $('app').style; a.left = '0'; a.top = AY + 'px'; a.width = W + 'px'; a.height = H + 'px'; a.transformOrigin = '0 0'; a.transform = rot ? `translate(${iw}px,0) rotate(90deg)` : 'none';
  const cs = getComputedStyle(probe), px = k => parseFloat(cs[k]) || 0, sl = px(rot ? 'paddingTop' : 'paddingLeft'), sr = px(rot ? 'paddingBottom' : 'paddingRight');
  US = clamp(Math.min(H / 320, (W - sl - sr) / 690), 0.4, 2.8); UW = W / US; UH = H / US; const u = $('ui').style; u.width = UW + 'px'; u.height = UH + 'px'; u.transform = `scale(${US})`;
  inset.l = sl / US + S.edge; inset.r = sr / US + S.edge; inset.t = px(rot ? 'paddingRight' : 'paddingTop') / US; inset.b = px(rot ? 'paddingLeft' : 'paddingBottom') * 0.5 / US + S.edge * 0.4; const d = document.documentElement.style; for (const k in inset) d.setProperty('--' + k, inset[k] + 'px'); d.setProperty('--z', S.size);
  // Some phones and apps enlarge web text. Measure by how much and cancel it, so words always fit the boxes drawn for them
  const el = document.createElement('span'), c2 = document.createElement('canvas').getContext('2d'), word = 'Never clapped once 0123456789'; el.textContent = word; el.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;font:700 20px Arial,sans-serif'; $('ui').append(el); c2.font = '700 20px Arial,sans-serif'; const grow = el.offsetWidth / c2.measureText(word).width; el.remove(); d.setProperty('--f', clamp(1 / (grow || 1), 0.5, 1.25).toFixed(3));
  const L = inset.l + 14, Q = UW - inset.r - 392, cx = (L + Q) / 2, hw = Math.min(152, (Q - L) / 2); stageX = W / 2 - cx * US; $('prev').style.left = cx - hw + 'px'; $('next').style.left = cx + hw - 48 + 'px'; if (typeof fitAll === 'function') fitAll();
  R.setSize(W, H, false); cam.aspect = sCam.aspect = W / H; sCam.updateProjectionMatrix();
}
let rsT; const later = () => { resize(); clearTimeout(rsT); rsT = setTimeout(resize, 350); }; addEventListener('resize', later); addEventListener('orientationchange', later);
// Last line of defence: if a panel's words still don't fit, make that panel's words smaller
function fitText(el) { if (!el || !el.offsetHeight) return; el.style.removeProperty('--f'); const base = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--f')) || 1; let f = base; const over = () => el.scrollHeight > el.clientHeight + 1 || [...el.querySelectorAll('button,h2,td,.row>span,.row>label')].some(e => !e.closest('.slide,.scr') && e.offsetWidth && e.scrollWidth > e.clientWidth + 1); while (over() && f > base * 0.62) { f *= 0.95; el.style.setProperty('--f', f.toFixed(3)); } }
function fitAll() { fitText($('info')); document.querySelectorAll('.over:not([hidden]) .card,#open:not([hidden]) .sheet,#dead:not([hidden])').forEach(fitText); }

// ---- particles and tracers (one instanced mesh each) --------------------
const dum = new T3.Object3D(), tmpC = new T3.Color();
function pool(n, geo, mat) { const m = new T3.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.instanceMatrix.setUsage(T3.DynamicDrawUsage); dum.scale.setScalar(0); dum.updateMatrix(); for (let i = 0; i < n; i++) { m.setMatrixAt(i, dum.matrix); m.setColorAt(i, tmpC.set('#fff')); } scene.add(m); return { m, n, i: 0, d: Array.from({ length: n }, () => ({ life: 0 })) }; }
const bits = pool(420, new T3.BoxGeometry(1, 1, 1), new T3.MeshBasicMaterial()), lines = pool(60, new T3.BoxGeometry(1, 1, 1), new T3.MeshBasicMaterial({ fog: false }));
function bit(x, y, z, vx, vy, vz, col, s, life, g = 14) { const k = bits.i = (bits.i + 1) % bits.n, d = bits.d[k]; Object.assign(d, { x, y, z, vx, vy, vz, s, life, max: life, g, r: Math.random() * 6 }); bits.m.setColorAt(k, tmpC.set(col)); bits.m.instanceColor.needsUpdate = true; }
function burst(x, y, z, n, cols, sp, s = 0.16, life = 0.9) { if (calm) n = Math.ceil(n / 3); for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, u = Math.random(); bit(x, y, z, Math.cos(a) * sp * u, rand(0.2, 1.1) * sp, Math.sin(a) * sp * u, pick(cols), s * rand(0.6, 1.4), life * rand(0.6, 1.3)); } }
function trace3(a, b, col) { if (G && state === 'play' && !kcam) G.evs.push(['l', a.clone(), b.clone(), col]); const k = lines.i = (lines.i + 1) % lines.n; Object.assign(lines.d[k], { a: a.clone(), b: b.clone(), life: 0.07 }); lines.m.setColorAt(k, tmpC.set(col)); lines.m.instanceColor.needsUpdate = true; }
function fx(dt) {
  bits.d.forEach((d, i) => { if (d.life <= 0) return; d.life -= dt; d.vy -= d.g * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; if (d.y < 0.06 && d.g) { d.y = 0.06; d.vy *= -0.3; d.vx *= 0.7; d.vz *= 0.7; } d.r += dt * 7; dum.position.set(d.x, d.y, d.z); dum.rotation.set(d.r, d.r * 0.7, 0); dum.scale.setScalar(d.life > 0 ? d.s * Math.min(1, d.life / d.max * 2) : 0); dum.updateMatrix(); bits.m.setMatrixAt(i, dum.matrix); });
  bits.m.instanceMatrix.needsUpdate = true;
  lines.d.forEach((d, i) => { if (d.life <= 0) return; d.life -= dt; const L = d.a.distanceTo(d.b); dum.position.copy(d.a).lerp(d.b, 0.5); dum.lookAt(d.b); dum.scale.set(0.05, 0.05, L); if (d.life <= 0) dum.scale.setScalar(0); dum.updateMatrix(); lines.m.setMatrixAt(i, dum.matrix); });
  lines.m.instanceMatrix.needsUpdate = true;
}

// ---- map ----------------------------------------------------------------
let map = null;
function loadMap(i) {
  if (map && map.def === MAPS[i]) return; if (map) { scene.remove(map.group); map.dispose(); }
  map = new GameMap(MAPS[i]); scene.add(map.group); const d = map.def; scene.fog = new T3.Fog(d.fog, 40, 150); hemi.color.set('#fff'); hemi.groundColor.set(d.amb); sun.color.set(d.sun); R.shadowMap.needsUpdate = true; miniBase = null;
}

// ---- match state --------------------------------------------------------
let setOpen = false; let G = null, me = null, state = 'menu', tab = 'home', now = 0;
const LEVELS = [{ n: 'Chill', react: 0.8, err: 0.075, dmg: 0.45 }, { n: 'Rude', react: 0.45, err: 0.045, dmg: 0.7 }, { n: 'Disgusting', react: 0.22, err: 0.024, dmg: 1 }];
// "Match me" follows your results: it starts gentle, climbs when you win and eases off when you lose
const lv = () => S.level < 3 ? S.level : Math.round(clamp(S.form, 0, 2)), lvName = () => S.level < 3 ? LEVELS[S.level].n : 'Match me';
const NAMES = ['xX_Gaz', 'yourmum', 'Tiny', 'Kebs', 'Moist', 'LilTax', 'Debbie', 'Rizzo', 'Wasteman', 'BigSpoon', 'nojob', 'Sock', 'Chaz', 'Pickle', 'afk_dave'];
const enemy = (a, b) => a !== b && a.team !== b.team;
function mkPlayer(o) { return Object.assign({ pos: new V3(), vel: new V3(), yaw: 0, pitch: 0, hp: 100, arm: 0, alive: false, respawn: 0, prot: 0, ground: false, kills: 0, deaths: 0, streak: 0, aura: 0, fast: 0, slow: 0, glide: 0, ab: 0, cool: 0, rel: 0, cur: 0, phase: 0, squash: 0, lastHurt: -9, kick: 0, slide: 0, slideCd: 0, dance: 0, koAt: -9, multi: 0, multiT: 0, in: { mx: 0, mz: 0, jump: false, fire: false, ads: false, ab: false, slide: false }, ai: { t: 0, path: [], pi: 0, see: 0, tgt: null, strafe: 1, st: 0, stuck: 0, lx: 0, lz: 0 } }, o); }
function setGuns(p) { p.guns = [{ g: p.gun, n: GUNS[p.gun].mag }, { g: SIDE, n: GUNS[SIDE].mag }]; p.cur = 0; p.rel = 0; if (p.rig) { scene.remove(p.rig.root); disposeTree(p.rig.root); } p.rig = makeRig(p.crew, p.cols, [p.gun, SIDE], me && enemy(me, p) ? LINE_ENEMY : LINE, p.hat); if (G.tw && G.tw.head) p.rig.head.scale.setScalar(G.tw.head); p.an = null; p.bub2 = 0; p.rig.root.visible = false; scene.add(p.rig.root); }
// A match is a list of seats. Offline, seat 0 is you. In a party the host fills the list and everybody builds the same match from it.
function makeSeats(mode, humans, vs) {
  const n = ffa(mode) ? 6 : 8, seats = Array(n).fill(null), order = ffa(mode) || vs ? [0, 1, 2, 3, 4, 5, 6, 7] : [0, 2, 4, 6, 1, 3, 5, 7], names = [...NAMES].sort(() => Math.random() - 0.5), deck = [];
  while (deck.length < 12) deck.push(...CREW.map((_, i) => i).sort(() => Math.random() - 0.5)); // a fair shuffle, so neither side always gets the healer
  humans.slice(0, n).forEach((h, i) => seats[order[i]] = h);
  return seats.map((h, i) => h || { p: '', id: '', n: names[i], c: deck[i], cl: CREW[deck[i]].skins[i % 3], h: Math.random() < 0.45 ? 1 + (Math.random() * (HATS.length - 1) | 0) : 0, g: pick([0, 0, 1, 1, 1, 2, 3, 4]), x: Math.random() * EXITS.length | 0, d: Math.random() * DANCES.length | 0 });
}
const mySeat = () => { const st = look1(S.crew); return { p: 'me', id: S.id, n: S.tag, c: S.crew, cl: [...st.c], h: st.hat, g: S.gun, x: st.exit, d: st.dance }; };
function start(net) {
  const O = net && net.seats ? net : { map: nextMap(), mode: S.mode, seats: makeSeats(S.mode, [mySeat()]), mine: 0 }; Snd.start(); Snd.hot(1); Snd.skip(); clear(); loadMap(O.map);
  const team = !ffa(O.mode), aux = O.mode === 'aux', drip = O.mode === 'drip', guns = O.mode === 'guns', tw = O.mode === 'twist' ? (TWISTS[O.tw] || TW) : null;
  G = { team, aux, drip, guns, tw, tags: [], tagN: 0, t: 180, goal: aux ? 60 : drip ? 25 : guns ? 12 : team ? 40 : 15, score: [0, 0], ps: [], shells: [], drop: null, dropT: 9, over: false, slowmo: 0, start: S.clout, xp0: S.xp[S.crew], stats: { ko: 0, head: 0, aura: 0, ab: 0, air: 0, win: 0, slide: 0, dance: 0, multi: 0 }, rec: [], evs: [], recN: 0, best: 0, pend: null, clip: null, done: [] };
  if (aux) auxRing();
  G.ps = O.seats.map((q, i) => mkPlayer({ i, peer: q.p, uid: q.id, name: i === O.mine ? 'You' : q.n, bot: !q.p, net: !!q.p && i !== O.mine, team: team ? i % 2 : i, crew: q.c, cols: q.cl, hat: q.h, exit: q.x, danceN: q.d, gun: tw && tw.gun ? tw.gun : guns ? LADDER[0] : q.g, sh: 0, abN: 0, life: 0 })); me = G.ps[O.mine]; G.ps.forEach(setGuns);
  if (!client()) G.ps.forEach(p => spawn(p)); else spawn(me);
  if (client()) { me.life = 0; }
  state = 'play'; setOpen = false; miniBase = null; lq.x = lq.y = 0; show(); $('feed').textContent = ''; reveal(O.mode); hud(true); tips();
}
// Spin through the map names, land on the one you got, then say what the mode wants from you
let revT = []; function reveal(mode) {
  revT.forEach(clearTimeout); revT = []; const M = MODES.find(q => q.id === mode), g0 = G, at = (ms, f) => revT.push(setTimeout(() => G === g0 && state === 'play' && f(), ms)), end = () => { shout(map.def.name, map.def.gimmick, 2.6); }; if (calm || testing) end(); else { for (let i = 0; i < 9; i++) at(i * 75, () => { shout(MAPS[(i * 3 + 1) % MAPS.length].name, 'Random map', 0.4); Snd.tick(); }); at(690, () => { end(); Snd.power(); }); }
  if (mode !== 'team') at(3500, () => shout(M.n, M.go, 1.9));
}
let ring = null; const ringM = new T3.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: 0.6, side: T3.DoubleSide, depthWrite: false });
function auxRing() { // the speaker everyone fights over
  const b = new Bld(0.04); b.add('sq', '#ff4fa0', 3.4, 1.9, 1.2, 0, 0, 0).add('box', '#17120f', 1.5, 0.5, 0.06, 0, 0.55, 0.62, null, 0).add('cyl', '#ffc21a', 0.14, 1.9, 0.14, 0, 1.25, 0, [0, 0, 1.57]); for (const k of [-1, 1]) for (const z of [-0.6, 0.6]) b.add('cyl', '#17120f', 1.15, 0.12, 1.15, k * 0.98, -0.12, z, [1.57, 0, 0]).add('cyl', '#e6ff3f', 0.55, 0.16, 0.55, k * 0.98, -0.12, z, [1.57, 0, 0]);
  const g = new T3.Group(), box = b.build(), disc = new T3.Mesh(new T3.RingGeometry(5.1, 5.7, 48), ringM), wall = new T3.Mesh(new T3.CylinderGeometry(5.7, 5.7, 1.1, 40, 1, true), ringM); disc.rotation.x = -Math.PI / 2; disc.position.y = 0.62; wall.position.y = 0.6; g.add(box, disc, wall); scene.add(g); ring = { g, box, y: map.def.auxY };
}
function clear() { for (const b of bubs) b.hidden = true; $('kc').hidden = $('dead').hidden = true; $('hud').classList.remove('kcon'); scam.on = false; if (!G) return; if (ring) { scene.remove(ring.g); disposeTree(ring.g); ring = null; } for (const q of [bits, lines]) { dum.scale.setScalar(0); dum.updateMatrix(); q.d.forEach((d, i) => { d.life = 0; q.m.setMatrixAt(i, dum.matrix); }); q.m.instanceMatrix.needsUpdate = true; } for (const p of G.ps) { scene.remove(p.rig.root); disposeTree(p.rig.root); } for (const s of G.shells) scene.remove(s.m); if (G.drop) scene.remove(G.drop.m); for (const t of G.tags) { scene.remove(t.m); disposeTree(t.m); } dim(0); if (map && map.bus) { map.bus.on = false; map.bus.mesh.visible = false; map.bus.box.y0 = -90; map.bus.box.y1 = -80; map.bus.t = 12; } G = null; me = null; }
function spawn(p) {
  let best = null, bs = -1e9;
  for (let k = 0; k < 24; k++) {
    const side = G.team ? (p.team ? -1 : 1) : (Math.random() < 0.5 ? 1 : -1), x = rand(-map.hx + 3, map.hx - 3), z = side * rand(map.hz * (G.team ? 0.72 : 0.3), map.hz - 1.5); if (!map.open[map.cell(x, z)]) continue;
    let s = Math.random() * 4; for (const q of G.ps) if (q.alive) { const d = Math.hypot(q.pos.x - x, q.pos.z - z); s += enemy(p, q) ? Math.min(d, 26) : -Math.max(0, 3 - d) * 4; } if (s > bs) { bs = s; best = [x, z]; }
  }
  best = best || [0, (G.team && p.team ? -1 : 1) * (map.hz - 3)];
  p.life = (p.life || 0) + 1; p.nt = null; p.pos.set(best[0], 13, best[1]); p.vel.set(0, -4, 0); p.yaw = Math.atan2(-best[0] * 0.4, -best[1]); p.pitch = -0.1; p.hp = 100; p.arm = 0; p.alive = true; p.prot = 99; p.rag = null; p.slide = p.dance = 0; p.streak = 0; p.aura = p.fast = p.slow = p.glide = 0; p.ab = p.bot ? rand(2, 9) : 0; p.guns.forEach(w => w.n = GUNS[w.g].mag); p.cur = 0; p.rel = 0; p.rig.hold(0); p.rig.root.visible = true; p.dropIn = true; p.ai.path = []; p.ai.tgt = null; p.ads = false;
}

// ---- collision and rays -------------------------------------------------
const RAD = 0.42, TALL = 1.85, STEP = 0.62;
function move(p, dt) {
  const v = p.vel; p.pos.x += v.x * dt; p.pos.z += v.z * dt;
  for (let it = 0; it < 2; it++) for (const b of map.boxes) {
    if (b.door) continue;
    if (b.y0 > p.pos.y + TALL || b.y1 <= p.pos.y + (p.ground || v.y <= 0 ? STEP : 0.05)) continue;
    const cx = clamp(p.pos.x, b.x0, b.x1), cz = clamp(p.pos.z, b.z0, b.z1), dx = p.pos.x - cx, dz = p.pos.z - cz, d2 = dx * dx + dz * dz; if (d2 >= RAD * RAD) continue;
    if (d2 > 1e-8) { const d = Math.sqrt(d2), k = (RAD - d) / d; p.pos.x += dx * k; p.pos.z += dz * k; }
    else { const l = p.pos.x - b.x0, r = b.x1 - p.pos.x, f = p.pos.z - b.z0, k = b.z1 - p.pos.z, m = Math.min(l, r, f, k); if (m === l) p.pos.x = b.x0 - RAD; else if (m === r) p.pos.x = b.x1 + RAD; else if (m === f) p.pos.z = b.z0 - RAD; else p.pos.z = b.z1 + RAD; }
  }
  let g = 0; for (const b of map.boxes) if (!b.door && b.y1 > g && b.y1 <= p.pos.y + STEP && p.pos.x > b.x0 - 0.2 && p.pos.x < b.x1 + 0.2 && p.pos.z > b.z0 - 0.2 && p.pos.z < b.z1 + 0.2) g = b.y1;
  const was = p.pos.y; p.pos.y += v.y * dt;
  if (v.y > 0) for (const b of map.boxes) if (!b.door && b.y0 >= was + TALL - 0.05 && b.y0 < p.pos.y + TALL && p.pos.x > b.x0 - 0.3 && p.pos.x < b.x1 + 0.3 && p.pos.z > b.z0 - 0.3 && p.pos.z < b.z1 + 0.3) { p.pos.y = b.y0 - TALL; v.y = 0; }
  if (p.pos.y <= g || (p.ground && v.y <= 0 && p.pos.y - g < STEP)) {
    if (!p.ground && v.y < -7) { p.squash = 1; p.land = Math.min(1, -v.y / 20); if (p.dropIn) { p.dropIn = false; if (p.prot > 0) p.prot = 2.2; if (p === me && S.played < 2) shout('Shield up', 'Nobody can hurt you for 2 seconds', 1.6); burst(p.pos.x, g + 0.1, p.pos.z, 12, ['#fff', CREW[p.crew].field], 5, 0.2, 0.5); if (!p.bot) { Snd.land(); shake = 0.12; } } else if (!p.bot) Snd.land(); }
    p.pos.y = p.ground ? Math.max(g, p.pos.y - 9 * dt) : g; if (p.pos.y < g) p.pos.y = g; v.y = 0; p.ground = true;
  } else p.ground = false;
}
function rayBox(o, d, b, max) { let t0 = 0, t1 = max; for (const a of ['x', 'y', 'z']) { const lo = b[a + '0'], hi = b[a + '1']; if (Math.abs(d[a]) < 1e-9) { if (o[a] < lo || o[a] > hi) return -1; } else { let u = (lo - o[a]) / d[a], w = (hi - o[a]) / d[a]; if (u > w) [u, w] = [w, u]; if (u > t0) t0 = u; if (w < t1) t1 = w; if (t0 > t1) return -1; } } return t0; }
function wallDist(o, d, max, eye) { let t = max; for (const b of map.boxes) { if (eye && b.door) continue; const h = rayBox(o, d, b, t); if (h >= 0 && h < t) t = h; } if (d.y < 0) t = Math.min(t, -o.y / d.y); return t; }
function sphere(o, d, x, y, z, r) { const ox = o.x - x, oy = o.y - y, oz = o.z - z, b = ox * d.x + oy * d.y + oz * d.z, c = ox * ox + oy * oy + oz * oz - r * r, q = b * b - c; if (q < 0) return -1; const t = -b - Math.sqrt(q); return t >= 0 ? t : -1; }
function shoot1(o, d, max, by, fat = 0) {
  let t = wallDist(o, d, max), who = null, head = false;
  for (const p of G.ps) { if (!p.alive || !enemy(by, p)) continue; const duck = p.slide > 0 ? 0.62 : 1, hr = G.tw && G.tw.head ? 0.72 : 0.4; let h = sphere(o, d, p.pos.x, p.pos.y + (1.68 + (hr - 0.4)) * duck, p.pos.z, hr + fat * 0.4); if (h >= 0 && h < t) { t = h; who = p; head = true; } for (const y of [0.4, 0.85, 1.2]) { h = sphere(o, d, p.pos.x, p.pos.y + y * duck, p.pos.z, 0.44 + fat); if (h >= 0 && h < t) { t = h; who = p; head = false; } } }
  return { t, who, head };
}
const seeA = new V3(), seeB = new V3();
function sees(a, b) { if (dark > 0.5 && a.pos.distanceTo(b.pos) > 11 && now - b.lastHurt > 1 && b.cool <= 0) return false; seeA.set(a.pos.x, a.pos.y + 1.6, a.pos.z); seeB.set(b.pos.x, b.pos.y + 1.3, b.pos.z).sub(seeA); const L = seeB.length(); seeB.divideScalar(L || 1); return wallDist(seeA, seeB, L) >= L - 0.05; }
const dirOf = (y, p, v = new V3()) => v.set(Math.sin(y) * Math.cos(p), Math.sin(p), Math.cos(y) * Math.cos(p));

// ---- damage, knockouts, streaks ----------------------------------------
const PRAISE = ['', '', 'Two piece', 'Three piece meal', 'Family bucket', 'Absolutely disgusting'];
function hurt(p, by, dmg, head, how) {
  if (!p.alive || p.prot > 0 || G.over) return;
  if (client()) { if (by === me) { N.hits.push([++N.hid, p.i, Math.round(dmg), head ? 1 : 0]); if (N.hits.length > 14) N.hits.shift(); number(p, Math.round(dmg * (me.aura > 0 ? 2 : 1) * (G.tw && G.tw.dmg || 1)), head); Snd.hit(head); hitmark(head); if (head) count('head'); } return; } // the host decides what it did
  if (by && by.aura > 0) dmg *= 2; if (G.tw && G.tw.dmg) dmg *= G.tw.dmg; if (by) p.push = p.pushO || p.pos.clone().sub(by.pos).setY(0).normalize(); p.pushO = null; p.dance = 0; if (by && by.bot && !p.bot) dmg *= LEVELS[lv()].dmg;
  dmg = Math.round(dmg); const a = Math.min(p.arm, dmg); p.arm -= a; p.hp -= dmg - a; p.lastHurt = now; p.lastBy = by;
  if (by === me) { number(p, dmg, head); Snd.hit(head); hitmark(head); if (head) count('head'); }
  if (p === me) ouch(p, by); if (p.hp <= 0) ko(p, by, head, how);
}
function ouch(p, by) { { Snd.hurt(); $('hurt').style.opacity = 0.75; if (by) { const an = wrap(Math.atan2(by.pos.x - p.pos.x, by.pos.z - p.pos.z) - p.yaw); $('dir').style.transform = `rotate(${-an}rad)`; $('dir').style.opacity = 1; } shake = Math.max(shake, 0.2); } }
function ko(p, by, head, how) {
  p.was = p.streak; p.alive = false; p.deaths++; p.respawn = 4.1; if (p === me) { G.nem = by; if (by && by !== me && !how) G.kc = { by, t0: now, on: false }; } p.hp = 0; const ex = EXITS[by ? by.exit : 0], pu = p.push || new V3(), pow = how ? 1 : 0.7 + Math.random() * 0.5; p.push = null; Snd.pop && Snd.pop();
  // bodies fly, bounce, then burst into the winner's exit effect
  p.rag = { t: 1.35, v: new V3(pu.x * 9 * pow + p.vel.x * 0.4, 6.5 + 4 * pow + pu.y * 5, pu.z * 9 * pow + p.vel.z * 0.4), a: new V3(rand(-1, 1), rand(-0.6, 0.6), rand(-1, 1)).normalize(), w: rand(8, 15), r: 0, p: p.pos.clone().add(new V3(0, 0.9, 0)), c: ex.c, g: ex.g }; G.evs.push(['k', p.i, p.rag.v.clone(), p.rag.a.clone(), p.rag.w, ex.c, ex.g]);
  burst(p.pos.x, p.pos.y + 1.1, p.pos.z, 16, ['#fff', '#fff3a0', p.cols[0]], 7, 0.17, 0.6); wave(p.pos.x, p.pos.y + 1, p.pos.z);
  if (N && N.host) { const v = p.rag.v; N.evs.push([++N.eid, p.i, by ? by.i : -1, head ? 1 : 0, how || '', +v.x.toFixed(1), +v.y.toFixed(1), +v.z.toFixed(1)]); if (N.evs.length > 10) N.evs.shift(); }
  const near = me.pos.distanceTo(p.pos);
  if (by && by !== p) {
    by.kills++; by.streak++; by.multi = now - by.multiT < 4 ? by.multi + 1 : 1; by.multiT = now; if (G.team && !G.aux && !G.drip) G.score[by.team]++; by.koAt = now; const worth = by.multi * 10 + (head ? 3 : 0) + (by === me ? 9 : 0) + (by.ground ? 0 : 4) + (by.slide > 0 ? 4 : 0); if (worth > G.best) { G.best = worth; G.pend = { t: now + 0.9, by: by.i, n: by.multi }; }
    if (by.bot && Math.random() < 0.12) say(by, pick([4, 5, 0])); if (by.streak === 5) nosey(by); if (by.streak % 7 === 0 && (by === me || (by.bot && !client()))) strike(by, targets(by)); if (by.streak % 3 === 0 && !client()) gold(by, by === me ? `${by.streak} in a row` : null);
    if (by === me) { const md = [], far = by.pos.distanceTo(p.pos); if (head) md.push('Headshot'); if (far > 24) md.push('Longshot'); if (far < 2.6) md.push('Point blank'); if (by.slide > 0) md.push('Slider'); if (!by.ground) md.push('Airborne'); if (G.nem === p) { md.push('Payback'); G.nem = null; } if (p.was >= 3) md.push('Buzzkill'); if (by.hp < 25) md.push('Clutch'); const pts = 50 + md.length * 25 + (by.multi - 1) * 25; gain(pts); count('ko'); if (!by.ground) count('air'); if (by.slide > 0) count('slide'); if (by.multi === 2) count('multi'); gainXp(8); Snd.kill(by.multi); shout(by.multi > 1 ? PRAISE[Math.min(5, by.multi)] : md[0] || 'Sent home', `${md.slice(by.multi > 1 || !md.length ? 0 : 1).concat(p.name).join(', ')}  +${pts}`, 1.1); G.slowmo = calm || N ? 0 : by.multi > 1 ? 0.22 : 0.12; buzz(30); }
  } else if (G.team && how && !G.aux && !G.drip) G.score[1 - p.team]++; if (G.drip && !client()) dropTag(p);
  feed(by, p, how || (by ? GUNS[by.guns[by.cur].g].name : ''), head);
  if (p === me) { Snd.lose(); $('deadT').textContent = how ? `${how} got you` : by ? `${by.name} sent you home` : 'Unlucky'; $('dead').hidden = false; $('deadG').innerHTML = fixed() ? '' : PRIMARY.map((g, i) => `<button data-g="${i}" aria-pressed="${i === S.gun}">${g.name}</button>`).join(''); release(); }
  else if (near < 14) Snd.boom(0.25);
}
// Dropped Drip: a trainer left behind by whoever just went home
function tagMesh(team) { const b = new Bld(0.05), c = team === me.team ? '#1f7bff' : '#e6ff3f'; trainer(b, c, '#fff', team === me.team ? '#8fc0ff' : '#ff4fa0'); const m = b.build(); m.scale.setScalar(0.36); scene.add(m); return m; }
function addTag(id, x, y, z, team) { G.tags.push({ id, x, y, z, team, t: 16, m: tagMesh(team) }); }
function dropTag(p) { let y = 0; for (const b of map.boxes) if (b.y1 > y && b.y1 <= p.pos.y + 0.6 && p.pos.x > b.x0 && p.pos.x < b.x1 && p.pos.z > b.z0 && p.pos.z < b.z1) y = b.y1; addTag(++G.tagN, f2(p.pos.x), f2(y), f2(p.pos.z), p.team); if (G.tags.length > 14) endTag(G.tags[0]); }
function endTag(t, by) { G.tags = G.tags.filter(q => q !== t); scene.remove(t.m); disposeTree(t.m); if (!by) return; burst(t.x, t.y + 0.8, t.z, 14, [t.team === me.team ? '#1f7bff' : '#e6ff3f', '#fff'], 5, 0.16, 0.7); if (by === me) { const good = t.team !== me.team; shout(good ? 'Copped' : 'Denied', good ? '+1 for your team  +30' : 'Not today  +20', 0.9); gain(good ? 30 : 20); Snd.power(); buzz(20); } }
function tagTick(dt) { for (const t of [...G.tags]) { t.m.position.set(t.x, t.y + 0.85 + Math.sin(now * 3 + t.id) * 0.14, t.z); t.m.rotation.y += dt * 2.4; if (client()) continue; if ((t.t -= dt) <= 0) { endTag(t); continue; } for (const p of G.ps) if (p.alive && !p.dropIn && Math.hypot(p.pos.x - t.x, p.pos.z - t.z) < 1.35 && Math.abs(p.pos.y - t.y) < 1.7) { if (p.team !== t.team) G.score[p.team]++; endTag(t, p); break; } } }
function gold(p, msg) { p.aura = 7; p.arm = Math.max(p.arm, 30); if (p === me) { count('aura'); Snd.power(); if (msg) setTimeout(() => state === 'play' && shout('Gone gold', `${msg}. Double damage`, 1.5), 500); } }
function gain(n) { S.clout += n; } function gainXp(n) { S.xp[S.crew] = (S.xp[S.crew] || 0) + n; } const buzz = n => { try { if (navigator.vibrate) navigator.vibrate(n); } catch (e) {} };
// Streak rewards: 3 is gold, 5 shows every enemy, 7 drops giant trainers on them
function nosey(p) { if (p.team === me.team && (G.team || p === me)) { G.nosey = now + 12; setTimeout(() => state === 'play' && shout('Nosey', p === me ? '5 in a row. You can see everyone' : `${p.name} can see everyone, so can you`, 1.6), 700); Snd.power(); } }
const targets = p => G.ps.filter(q => q.alive && enemy(p, q)).sort(() => Math.random() - 0.5).slice(0, 4).map(q => [Math.round(q.pos.x * 10) / 10, Math.round(q.pos.z * 10) / 10]);
function strike(by, pts, ghost) {
  if (!ghost && N) { by.skN = (by.skN || 0) + 1; if (by === me) N.mySk = [by.skN, pts]; if (N.host) N.sk = [++N.skQ, by.i, pts]; } if (by === me) setTimeout(() => state === 'play' && shout('Shoe storm', '7 in a row', 1.6), 600); else if (enemy(me, by)) shout('Shoe storm', `${by.name} called it. Get inside something`, 1.6); Snd.horn();
  pts.forEach(([x, z], i) => { const b = new Bld(0.04); trainer(b, pick(POP), '#fff', pick(POP)); const m = b.build(); m.scale.setScalar(0.62); m.position.set(x, 26 + i * 9, z); scene.add(m); G.shells.push({ m, p: new V3(x, 26 + i * 9, z), v: new V3(0, -9, 0), by, t: 6, ghost, big: 1 }); });
}
function wave(x, y, z) { if (calm) return; for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283; bit(x, y, z, Math.cos(a) * 11, 0, Math.sin(a) * 11, '#fff', 0.13, 0.32, 0); } }
function count(k) { G.stats[k]++; for (const j of S.jobs) if (JOBS[j.j][0] === k && j.n < JOBS[j.j][2]) { j.n++; if (j.n === JOBS[j.j][2]) { gain(150); S.box++; G.done.push('Challenge'); setTimeout(() => state === 'play' && shout('Challenge done', 'You earned a drip box', 1.8), 1100); } } }

// ---- firing and abilities ----------------------------------------------
const mz = new V3(), dv = new V3(), org = new V3();
function muzzle(p, v = new V3()) { const c = Math.cos(p.yaw), s = Math.sin(p.yaw), u = Math.sin(p.pitch); return v.set(p.pos.x - c * 0.28 + s * 1.05 * Math.cos(p.pitch), p.pos.y + 1.2 + u * 1.05, p.pos.z + s * 0.28 + c * 1.05 * Math.cos(p.pitch)); }
function fire(p) {
  const w = p.guns[p.cur], g = GUNS[w.g]; if (p.cool > 0 || p.rel > 0) return; if (w.n <= 0) return reload(p);
  w.n--; p.sh++; p.cool = 60 / g.rate; p.kick = 1; p.prot = 0; p.dance = 0; muzzle(p, mz); const near = p === me ? 1 : clamp(1 - me.pos.distanceTo(p.pos) / 38, 0, 1) * 0.5; Snd.shot(g.snd, near);
  if (p === me) { aimRay(org, dv); p.pitch += g.dmg * (g.pellets || 1) * 0.00022; shake = Math.max(shake, g.pellets || g.dmg > 50 ? 0.16 : 0.05); } else { org.set(p.pos.x, p.pos.y + 1.45, p.pos.z); dirOf(p.yaw, p.pitch, dv); }
  bit(mz.x, mz.y, mz.z, 0, 0, 0, '#fff3a0', 0.42, 0.06, 0);
  if (g.shell) lob(p, g, false);
  else {
    const n = g.pellets || 1, sp = (p === me && !p.ads && g.hip ? g.hip : g.spread) * (p === me && p.ads ? 0.45 : 1) * (perk(p, 2) ? 0.5 : 1), tally = new Map();
    for (let i = 0; i < n; i++) {
      const d = dv.clone(); d.x += (Math.random() - 0.5) * 2 * sp; d.y += (Math.random() - 0.5) * 2 * sp; d.z += (Math.random() - 0.5) * 2 * sp; d.normalize();
      const h = shoot1(org, d, 120, p, p === me ? (touch ? 0.14 : 0.05) : 0), to = org.clone().addScaledVector(d, h.t); if (n === 1 || i % 2 === 0) trace3(mz, to, p.aura > 0 ? '#ffe100' : enemy(me, p) ? '#ff8a7d' : '#ffffff');
      if (h.who) { const f = h.t > g.range ? clamp(1 - (h.t - g.range) / g.range, 0.25, 1) : 1, e = tally.get(h.who) || { d: 0, h: false }; e.d += g.dmg * f * (h.head ? 1.5 : 1); e.k = (e.k || 0) + (h.head ? 1 : -1); e.h = e.k > 0; tally.set(h.who, e); burst(to.x, to.y, to.z, n > 1 ? 2 : 4, ['#fff', h.who.cols[0]], 3, 0.1, 0.4); }
      else if (h.t < 119) burst(to.x, to.y, to.z, n > 1 ? 1 : 3, ['#fff', '#ffe9b0'], 2, 0.08, 0.35);
    }
    for (const [q, e] of tally) hurt(q, p, e.d, e.h);
  }
  if (!w.n) reload(p);
}
function lob(p, g, ghost) { const h = shoot1(org, dv, g.range, p), to = org.clone().addScaledVector(dv, h.t), d = to.sub(mz).normalize(), b = new Bld(0.03); b.add('ball', '#ffc21a', 0.36, 0.36, 0.36).add('tor', '#ff4fa0', 0.44, 0.44, 0.4); const m = b.build(); m.position.copy(mz); scene.add(m); G.shells.push({ m, p: mz.clone(), v: d.multiplyScalar(27).add(new V3(0, 2.6, 0)), by: p, t: 2.4, ghost }); }
// Someone else's shot, already judged on their phone: show it, don't score it
function ghostShot(p) {
  const g = GUNS[p.guns[p.cur].g]; p.kick = 1; muzzle(p, mz); Snd.shot(g.snd, clamp(1 - me.pos.distanceTo(p.pos) / 38, 0, 1) * 0.5); org.set(p.pos.x, p.pos.y + 1.45, p.pos.z); dirOf(p.yaw, p.pitch, dv); bit(mz.x, mz.y, mz.z, 0, 0, 0, '#fff3a0', 0.42, 0.06, 0); if (g.shell) return lob(p, g, true);
  for (let i = 0; i < Math.min(4, g.pellets || 1); i++) { const d = dv.clone().add(new V3(rand(-1, 1), rand(-1, 1), rand(-1, 1)).multiplyScalar(g.spread)).normalize(), h = shoot1(org, d, 120, p), to = org.clone().addScaledVector(d, h.t); trace3(mz, to, p.aura > 0 ? '#ffe100' : enemy(me, p) ? '#ff8a7d' : '#ffffff'); if (h.t < 119) burst(to.x, to.y, to.z, 2, ['#fff', '#ffe9b0'], 2, 0.08, 0.35); }
}
function reload(p) { const w = p.guns[p.cur], g = GUNS[w.g]; if (p.rel > 0 || w.n === g.mag) return; p.rel = g.reload * (perk(p, 0) ? 0.6 : 1); if (p === me) Snd.reload(); }
function swap(p) { p.cur = 1 - p.cur; p.rel = 0; p.cool = 0.25; p.rig.hold(p.cur); if (p === me) { p.ads = false; Snd.reload(); } }
function boom(s) {
  const { x, y, z } = s.p; burst(x, y, z, 54, POP, 10, 0.2, 1); Snd.boom(clamp(1 - me.pos.distanceTo(s.p) / 40, 0.05, 1)); if (me.pos.distanceTo(s.p) < 9) shake = 0.5; scene.remove(s.m); disposeTree(s.m);
  for (const p of G.ps) { if (!p.alive) continue; const d = Math.hypot(p.pos.x - x, p.pos.y + 0.9 - y, p.pos.z - z); if (d > 4) continue; if (s.ghost ? p !== me : client() && p !== me && !enemy(s.by, p)) continue; const k = 1 - d / 4.6; if (!p.net) p.vel.y += 7 * k; p.vel.x += (p.pos.x - x) * 2.4 * k; p.vel.z += (p.pos.z - z) * 2.4 * k; p.ground = false; p.pushO = new V3((p.pos.x - x) * 0.5, 0.7, (p.pos.z - z) * 0.5); if (!s.ghost && enemy(s.by, p)) hurt(p, s.by, GUNS[4].dmg * Math.min(1, k * 1.35), false); }
}
const zap = (q, by, d) => { if (!client()) hurt(q, by, d, false); else if (by === me && q.prot <= 0) number(q, d); }; // the host does the damage
function ability(p) {
  const c = CREW[p.crew]; if (p.ab > 0 || !p.alive || p.dropIn) return; p.ab = c.cd * (perk(p, 3) ? 0.7 : 1); p.abN++; if (p === me) { count('ab'); Snd.power(); } const at = [p.pos.x, p.pos.y + 1, p.pos.z];
  switch (c.id) {
    case 'pidge': p.vel.y = 13; p.ground = false; p.glide = 3; burst(...at, 16, ['#fff', '#8d97a8'], 5, 0.18, 1); break;
    case 'nan': p.hp = Math.min(100, p.hp + 55); burst(...at, 16, ['#fff', '#b8793a', '#ffb0d2'], 4, 0.16, 1); break;
    case 'fizz': p.fast = 4; burst(...at, 14, POP, 5, 0.15, 0.7); break;
    case 'toast': p.arm = 45; burst(...at, 16, ['#ffe45c', '#fff3b0'], 5, 0.2, 0.9); break;
    case 'duchess': for (const q of G.ps) if (enemy(p, q) && q.alive && q.pos.distanceTo(p.pos) < 12) { q.slow = 3.2; zap(q, p, 18); burst(q.pos.x, q.pos.y + 1.6, q.pos.z, 8, ['#9fe6ff', '#fff'], 3, 0.16, 0.8); if (q === me) shout('Blanked', 'You are slowed', 1); } for (let i = 0; i < 26; i++) { const a = i / 26 * 6.28; bit(at[0], at[1], at[2], Math.cos(a) * 14, 0, Math.sin(a) * 14, '#9fe6ff', 0.28, 0.6, 0); } break;
    case 'army': p.prot = Math.max(p.prot, 2.2); p.stiff = now + 2.2; burst(...at, 18, [p.cols[0], '#fff'], 5, 0.18, 0.8); break;
    case 'cuddz': for (const q of G.ps) if (enemy(p, q) && q.alive && q.pos.distanceTo(p.pos) < 9 && q.prot <= 0) { const dx = p.pos.x - q.pos.x, dz = p.pos.z - q.pos.z, d = Math.hypot(dx, dz) || 1, v = Math.min(17, d * 2.6); if (!q.net && (!client() || q === me)) { q.vel.set(dx / d * v, 4.5, dz / d * v); q.ground = false; q.slide = 0; } zap(q, p, 22); burst(q.pos.x, q.pos.y + 1.4, q.pos.z, 8, ['#ff7fc0', '#fff'], 3, 0.16, 0.8); if (q === me) shout('Hugged', 'You are going the wrong way', 1); } for (let i = 0; i < 26; i++) { const a = i / 26 * 6.28; bit(p.pos.x + Math.cos(a) * 9, p.pos.y + 1, p.pos.z + Math.sin(a) * 9, -Math.cos(a) * 15, 0, -Math.sin(a) * 15, '#ff7fc0', 0.28, 0.55, 0); } break;
    case 'lag': { burst(...at, 18, ['#5cffc6', '#10302a', '#fff'], 4, 0.18, 0.6); const f = Math.hypot(p.in.mx, p.in.mz) > 0.2 ? dv.set(p.in.mx, 0, p.in.mz).normalize() : dirOf(p.yaw, 0, dv), o = org.set(p.pos.x, p.pos.y + 0.9, p.pos.z), d = Math.max(0, wallDist(o, f, 8) - 0.6); p.pos.x += f.x * d; p.pos.z += f.z * d; burst(p.pos.x, p.pos.y + 1, p.pos.z, 18, ['#5cffc6', '#fff'], 4, 0.18, 0.6); }
  }
}

// ---- bots ---------------------------------------------------------------
function brain(p, dt) {
  const a = p.ai, I = p.in, L = LEVELS[Math.min(2, lv() + (S.level === 3 && S.form < 0.9 && !enemy(me, p) ? 1 : 0))], w = p.guns[p.cur], g = GUNS[w.g]; I.jump = I.fire = I.ab = I.slide = false; I.mx = I.mz = 0; if (p.dropIn) return;
  if ((a.t -= dt) <= 0) {
    a.t = rand(0.18, 0.3); let best = null, bd = 1e9;
    for (const q of G.ps) if (q.alive && q.prot <= 0 && enemy(p, q)) { const d = p.pos.distanceTo(q.pos), off = Math.abs(wrap(Math.atan2(q.pos.x - p.pos.x, q.pos.z - p.pos.z) - p.yaw)); if (d * (q === a.tgt ? 0.7 : 1) < bd && (off < 1.5 || d < 7 || p.lastBy === q && now - p.lastHurt < 1.5) && sees(p, q)) { bd = d * (q === a.tgt ? 0.7 : 1); best = q; } }
    if (best !== a.tgt) { a.see = 0; a.tgt = best; } if (Math.random() < 0.3) a.strafe = -a.strafe; a.ex = (Math.random() - 0.5) * 2; a.ey = (Math.random() - 0.5) * 2;
    if (!best && (!a.path.length || a.pi >= a.path.length || Math.random() < 0.08)) {
      let gx, gz, gy = 0; const near = G.drip && G.tags.length ? G.tags.reduce((u, v) => Math.hypot(u.x - p.pos.x, u.z - p.pos.z) < Math.hypot(v.x - p.pos.x, v.z - p.pos.z) ? u : v) : null; if (near && Math.hypot(near.x - p.pos.x, near.z - p.pos.z) < 26 && Math.random() < 0.85) { gx = near.x; gz = near.z; gy = near.y; } else if (G.aux && Math.random() < 0.8) { gx = rand(-4, 4); gz = rand(-4, 4); } else if (G.drop && Math.random() < 0.6) { gx = G.drop.x; gz = G.drop.z; } else { const es = G.ps.filter(q => q.alive && enemy(p, q)).sort((u, v) => p.pos.distanceTo(u.pos) - p.pos.distanceTo(v.pos)), q = es[Math.min(es.length - 1, (Math.random() * 2) | 0)]; gx = (q ? q.pos.x : 0) + rand(-4, 4); gz = (q ? q.pos.z : 0) + rand(-4, 4); gy = q ? q.pos.y : 0; if (Math.random() < 0.36 && map.rooms.length) { let n = null; for (let k = 0; k < 4; k++) { const c = pick(map.rooms), d = v => Math.hypot(v.c % map.gw - map.hx - p.pos.x, ((v.c / map.gw) | 0) - map.hz - p.pos.z); if (!n || d(c) < d(n)) n = c; } { gx = n.c % map.gw - map.hx + 0.5; gz = ((n.c / map.gw) | 0) - map.hz + 0.5; gy = n.y; } } }
      a.path = map.path(p.pos.x, p.pos.z, gx, gz, p.pos.y, gy); a.pi = 0;
    }
  }
  const T = a.tgt && a.tgt.alive ? a.tgt : null; let look = null;
  if (T) {
    a.see += dt; const dx = T.pos.x - p.pos.x, dz = T.pos.z - p.pos.z, dist = Math.hypot(dx, dz), e = L.err * (1 + 1.6 * Math.max(0, 1 - a.see)) * (T.vel.length() > 5 ? 1.35 : 1);
    look = [Math.atan2(dx, dz) + a.ex * e, Math.atan2(T.pos.y + 1.05 - p.pos.y - 1.45, dist) + a.ey * e * 0.7 + (g.shell ? dist * 0.004 : 0)];
    const f = dist > g.bot * 1.25 ? 1 : dist < g.bot * 0.6 ? -0.8 : 0, nx = dx / (dist || 1), nz = dz / (dist || 1); I.mx = nx * f - nz * a.strafe * 0.85; I.mz = nz * f + nx * a.strafe * 0.85;
    if (a.see > L.react && Math.abs(wrap(look[0] - p.yaw)) < 0.16 && dist < g.range * 1.5) { I.fire = (now * 1.1 + p.i * 0.37) % 1 < 0.72 || g.rate < 120; }
    if (p.ground && Math.random() < dt * 0.5) I.jump = true; if (Math.random() < dt * 0.35) I.slide = true; if (p.ab <= 0) { const id = CREW[p.crew].id; I.ab = id === 'nan' ? p.hp < 45 : id === 'toast' ? p.hp < 75 : id === 'duchess' ? dist < 10 : id === 'lag' || id === 'army' ? p.hp < 60 : id === 'cuddz' ? dist < 8 && dist > 2.5 : Math.random() < dt; }
    a.path = [];
  } else if (a.pi < a.path.length) {
    if (p.ground && Math.abs(a.path[a.pi][2] - p.pos.y) > 2) { a.path = []; return; }
    while (a.pi < a.path.length - 1 && Math.hypot(a.path[a.pi][0] - p.pos.x, a.path[a.pi][1] - p.pos.z) < 0.75) a.pi++;
    const [x, z] = a.path[a.pi], dx = x - p.pos.x, dz = z - p.pos.z, d = Math.hypot(dx, dz); if (d < 0.6 && a.pi === a.path.length - 1) a.path = []; else { I.mx = dx / d; I.mz = dz / d; }
    const k = a.path[Math.min(a.path.length - 1, a.pi + 4)]; if (k) look = [Math.atan2(k[0] - p.pos.x, k[1] - p.pos.z), 0]; if (w.n < g.mag * 0.4) reload(p);
    if ((a.st += dt) > 0.7) { if (Math.hypot(p.pos.x - a.lx, p.pos.z - a.lz) < 0.5) { I.jump = true; a.path = []; } a.lx = p.pos.x; a.lz = p.pos.z; a.st = 0; }
  }
  if (map.bus && map.bus.t < 1.6 && Math.abs(p.pos.z) < 3 && p.i % 3) { I.mz = p.pos.z < 0 ? -1 : 1; I.mx *= 0.3; }
  if (look) { const k = Math.min(1, dt * (5 + lv() * 3)); p.yaw = wrap(p.yaw + wrap(look[0] - p.yaw) * k); p.pitch += (look[1] - p.pitch) * k; }
  if (!T && a.path.length > 12 && Math.random() < dt * 0.3) I.slide = true; if (!T && p.ground && now - p.koAt < 2.5 && now - p.koAt > 0.5 && !p.danced && p.i % 4 > 1) { p.danced = true; p.dance = 1.6; } if (now - p.koAt > 3) p.danced = false; if (p.dance > 0 && !T) I.mx = I.mz = 0; else if (T) p.dance = 0;
  dodge(p, I); if (I.fire && !(p.stiff > now)) fire(p); if (I.ab) ability(p); if (w.n === 0 && T && p.cur === 0 && a.see > 1 && p.pos.distanceTo(T.pos) < 9 && p.rel > 1) swap(p); else if (p.cur === 1 && !T && p.cool <= 0) swap(p);
}

// ---- what each map does to you -------------------------------------------
let dark = 0; const clock = () => 180 - G.t, HOWS = ['The N99', 'The mower', 'The hob'];
function dim(k) { dark = k; hemi.intensity = 1.7 * (1 - k * 0.86); sun.intensity = 2.3 * (1 - k * 0.94); if (!map) return; map.skyMat.color.setScalar(1 - k * 0.85); if (scene.fog) scene.fog.color.set(map.def.fog).multiplyScalar(1 - k * 0.9); }
const gustAt = T => { const n = Math.floor(T / 17), a = T % 17; return a > 12.5 && a < 16 ? (n % 2 ? -1 : 1) : 0; };
function rides(p, dt) { // moves whoever this phone is in charge of
  const T = clock(), D = map.def, v = p.pos; if (p.dropIn) return;
  if (p.ground && v.y < 0.4) for (const b of map.belts) if (v.x > b.x0 && v.x < b.x1 && v.z > b.z0 && v.z < b.z1) { v.x += b.vx * dt; v.z += b.vz * dt; }
  for (const l of map.lifts) if (Math.hypot(v.x - l.x, v.z - l.z) < l.r && v.y < l.top && !(p.lf > now)) { if (v.y > l.top - 0.8) p.lf = now + 1.8; if (p.ground) { if (p === me) Snd.boing(); p.squash = 1; } p.ground = false; p.slide = 0; p.vel.y += (10.5 - p.vel.y) * Math.min(1, dt * 9); if (Math.random() < dt * 40) bit(v.x + rand(-1, 1), v.y, v.z + rand(-1, 1), 0, 9, 0, '#fff', 0.12, 0.4, 0); }
  if (D.gust) { const g = gustAt(T); if (g && !map.cover(v)) v.x += g * (p.ground ? 1.9 : 5.5) * dt; }
  for (const q of map.teles) if (!(p.tp > now) && v.y < 3 && Math.hypot(v.x - q.x, v.z - q.z) < q.r) { burst(v.x, 1.4, v.z, 18, [q.col, '#fff', '#c9f5ff'], 6, 0.2, 0.8); p.tp = now + 1.3; v.set(q.tx, 0.7, q.tz); p.vel.set(q.dx * 9, 5, 0); p.yaw = q.dx > 0 ? Math.PI / 2 : -Math.PI / 2; p.pitch = 0; p.ground = false; p.ai.path = []; p.ai.tgt = null; burst(v.x, 1.4, v.z, 18, ['#fff', '#c9f5ff'], 6, 0.2, 0.8); if (p === me) { cd.y = 0; Snd.boing(); shout('Fresh', 'Out the other machine', 0.8); } break; }
}
function mapTick(dt) { // warnings on every phone, damage only from whoever hosts
  const T = clock(), D = map.def; map.swing(G.ps, dt, d => { const q = Math.hypot(me.pos.x - d.x, me.pos.z - d.z); if (q < 12) Snd.land(); });
  if (D.blackout) { const a = T % 26, k = a > 18 && a < 23.5 ? Math.min(1, (a - 18) * 4, (23.5 - a) * 2) : 0; if (k !== dark) dim(k); if (k > 0 && !G.out) { G.out = 1; shout('Power cut', 'Red outlines still glow', 1.4); Snd.lose(); } if (!k) G.out = 0; }
  if (D.gust) { const g = gustAt(T); if (g && g !== G.gust) { shout('Gust', 'Get indoors or get blown about', 1.2); Snd.slide(); } G.gust = g; if (g && Math.random() < dt * 60) bit(-g * 20, rand(0.4, 6), rand(-24, 24), g * 26, 0, 0, '#fff', 0.14, 1.4, 0); }
  if (D.disco) for (const p of G.ps) if (p.alive && p.dance > 0 && Math.abs(p.pos.x) < 6 && Math.abs(p.pos.z) < 6 && p.pos.y < 0.6) { if (!client() && p.hp < 100) p.hp = Math.min(100, p.hp + 42 * dt); if (Math.random() < dt * 14) bit(p.pos.x + rand(-0.6, 0.6), 1.2, p.pos.z + rand(-0.6, 0.6), 0, 3, 0, '#e6ff3f', 0.2, 0.7, 0); }
  if (map.mow && map.mow.on(T)) { const m = map.mow.at(T); if (Math.random() < dt * 60) bit(m.x + rand(-1, 1), 0.5, m.z + rand(-1, 1), rand(-3, 3), rand(3, 6), rand(-3, 3), pick(['#6cc24a', '#3f9b35']), 0.2, 0.8); const near = Math.hypot(me.pos.x - m.x, me.pos.z - m.z); if (near < 8) shake = Math.max(shake, 0.05); if (!client()) for (const p of G.ps) if (p.alive && p.prot <= 0 && Math.hypot(p.pos.x - m.x, p.pos.z - m.z) < 1.75 && p.pos.y < 1.9) { p.push = new V3(p.pos.x - m.x, 0.9, p.pos.z - m.z).normalize().multiplyScalar(1.7); ko(p, null, false, 'The mower'); } }
  if (!client()) for (const h of map.hobs) if (h.on(T)) for (const p of G.ps) if (p.alive && p.pos.y < 0.5 && !(p.burn > now) && Math.hypot(p.pos.x - h.x, p.pos.z - h.z) < h.r) { p.burn = now + 0.3; p.push = null; hurt(p, null, 13, false, 'The hob'); burst(p.pos.x, 0.3, p.pos.z, 5, ['#ff7a1a', '#ffd21a'], 4, 0.16, 0.6); }
}
function dodge(p, I) { // bots know about the furniture too
  const T = clock(), away = (x, z, r) => { const dx = p.pos.x - x, dz = p.pos.z - z, d = Math.hypot(dx, dz) || 1; if (d < r) { I.mx = dx / d; I.mz = dz / d; return true; } };
  for (const h of map.hobs) if (h.at(T) > 6.4) away(h.x, h.z, h.r + 0.5); if (map.mow && p.i % 5) { const m = map.mow.at(T + 0.35); if (away(m.x, m.z, 3.4) && p.ground && Math.random() < 0.05) I.jump = true; }
}

// ---- simulation ---------------------------------------------------------
let shake = 0;
function sim(dt) {
  now += dt; G.t -= dt; const L = Math.ceil(G.t); if (L <= 10 && L !== G.last && L > 0) { G.last = L; Snd.tick(); } if (L === 30 && !G.late) { G.late = true; Snd.hot(2); shout('30 seconds', G.team ? 'Finish it' : 'Last chance', 1.4); }
  if (++G.recN % 2 === 0) { G.rec.push({ t: now, p: G.ps.map(p => [p.pos.x, p.pos.y, p.pos.z, p.yaw, p.pitch, p.vel.x, p.vel.y, p.vel.z, p.alive, p.ground, p.slide, p.cur, p.kick > 0.8, p.dropIn]), e: G.evs }); G.evs = []; if (G.rec.length > 125) G.rec.shift(); }
  if (G.pend && now > G.pend.t) { G.clip = { f: G.rec.slice(), by: G.pend.by, n: G.pend.n }; G.pend = null; }
  if (!G.over && !client() && (G.t <= 0 || (G.team ? Math.max(...G.score) >= G.goal : G.ps.some(p => p.kills >= G.goal)))) return finish();
  for (const p of G.ps) {
    if (!p.alive && client()) { p.respawn = Math.max(0, p.respawn - dt); if (p === me) $('deadS').textContent = `Back in ${Math.ceil(p.respawn)}. ${fixed() ? '' : 'Pick a gun for next time.'}`; continue; }
    if (!p.alive) { if ((p.respawn -= dt) <= 0) { if (p === me) { if (p.gun !== S.gun && !(fixed())) { p.gun = S.gun; setGuns(p); } $('dead').hidden = true; } spawn(p); } else if (p === me) $('deadS').textContent = `Back in ${Math.ceil(p.respawn)}. ${fixed() ? '' : 'Pick a gun for next time.'}`; continue; }
    for (const k of ['cool', 'prot', 'aura', 'fast', 'slow', 'glide', 'ab', 'slide', 'slideCd', 'dance']) if (p[k] > 0) p[k] -= dt; if (p.rel > 0 && (p.rel -= dt) <= 0) { const w = p.guns[p.cur]; w.n = GUNS[w.g].mag; }
    if (now - p.lastHurt > 4.5 && p.hp < 100 && !client()) p.hp = Math.min(100, p.hp + 28 * dt);
    if (p.net || (client() && p !== me)) { netMove(p, dt); continue; }
    p.bot ? brain(p, dt) : human(p, dt);
    const I = p.in, m = Math.hypot(I.mx, I.mz), pit = map.def.id === 'softplay' && Math.abs(p.pos.x) < 5 && Math.abs(p.pos.z) < 5 && p.pos.y < 0.4, sp = 6.6 * GUNS[p.guns[p.cur].g].move * (p.fast > 0 ? 1.8 : 1) * (p.slow > 0 ? 0.45 : 1) * (perk(p, 1) ? 1.08 : 1) * (p.ads ? 0.6 : 1) * (pit ? 0.75 : 1) * (p.bot ? 0.88 : 1) * (G.tw && G.tw.speed || 1), k = 1 - Math.exp(-dt * (p.slide > 0 ? (map.def.ice ? 0.7 : 1.7) : p.ground ? (map.def.ice ? (p.bot ? 5 : 2.5) : 12) : 3.2)), s = m > 1 ? 1 / m : 1;
    p.vel.x += (I.mx * s * sp - p.vel.x) * k; p.vel.z += (I.mz * s * sp - p.vel.z) * k;
    if (m > 0.3) p.dance = 0;
    if (I.slide && p.ground && p.slideCd <= 0 && m > 0.25 && !p.dropIn) { p.slide = 0.62; p.slideCd = 1.15; const v = Math.max(12.5, sp * 1.75); p.vel.x = I.mx / m * v; p.vel.z = I.mz / m * v; if (p === me) { Snd.slide(); G.slid = true; } } I.slide = false;
    if (p.slide > 0 && p.ground && Math.random() < dt * 45) bit(p.pos.x, p.pos.y + 0.1, p.pos.z, rand(-1.5, 1.5), rand(1, 3), rand(-1.5, 1.5), '#fff', 0.17, 0.4, 5);
    if (pit && m > 0.3 && Math.random() < dt * 14) bit(p.pos.x, 0.3, p.pos.z, rand(-2, 2), rand(3, 5), rand(-2, 2), pick(POP), 0.3, 0.8);
    if (p.fast > 0 && Math.random() < dt * 30) bit(p.pos.x, p.pos.y + 0.2, p.pos.z, 0, 1, 0, pick(POP), 0.18, 0.4, 0);
    if (p.aura > 0 && Math.random() < dt * 24) bit(p.pos.x + rand(-0.5, 0.5), p.pos.y + rand(0, 1.6), p.pos.z + rand(-0.5, 0.5), 0, 2.4, 0, '#ffe100', 0.13, 0.5, 0);
    if (I.jump && p.ground && !p.dropIn) { p.vel.y = 8.4; p.ground = false; p.slide = 0; p.dance = 0; if (p === me) Snd.jump(); } I.jump = false;
    p.vel.y -= (p.vel.y < 0 && p.glide > 0 ? 6 : 22 * map.def.grav * (G.tw && G.tw.grav || 1)) * dt; if (p.vel.y < -24) p.vel.y = -24; if (p.glide > 0 && p.vel.y < -2.4) p.vel.y = -2.4;
    rides(p, dt); move(p, dt);
    for (const q of map.pads) if (p.ground && Math.hypot(q.x - p.pos.x, q.z - p.pos.z) < 1.15) { p.vel.set(q.vx, q.vy, q.vz); p.ground = false; p.squash = 1; if (p === me || me.pos.distanceTo(p.pos) < 10) Snd.boing(); burst(p.pos.x, 0.3, p.pos.z, 10, POP, 5, 0.15, 0.6); }
  }
  for (let i = 0; i < G.ps.length; i++) for (let j = i + 1; j < G.ps.length; j++) { const a = G.ps[i], b = G.ps[j]; if (!a.alive || !b.alive || Math.abs(a.pos.y - b.pos.y) > 1.6) continue; const dx = a.pos.x - b.pos.x, dz = a.pos.z - b.pos.z, d = Math.hypot(dx, dz); if (d < 0.8 && d > 0.001) { const k = (0.8 - d) / d / 2, own = q => client() ? q === me : !q.net; if (own(a)) { a.pos.x += dx * k; a.pos.z += dz * k; } if (own(b)) { b.pos.x -= dx * k; b.pos.z -= dz * k; } } }
  G.shells = G.shells.filter(s => { s.v.y -= 13 * dt; const L2 = s.v.length() * dt, d = s.v.clone().normalize(), h = shoot1(s.p, d, L2 + (s.big ? 0.9 : 0.15), s.by, 0.2); if (s.big && h.t < L2 + 0.9) h.t = 0; if (h.t < L2 + 0.14 || (s.t -= dt) <= 0) { s.p.addScaledVector(d, Math.max(0, h.t - 0.1)); boom(s); return false; } s.p.addScaledVector(d, L2); s.m.position.copy(s.p); s.m.rotation.x += dt * 12; s.m.rotation.y += dt * 7; bit(s.p.x, s.p.y, s.p.z, 0, 0, 0, pick(POP), 0.14, 0.35, 0); return true; });
  if (G.aux) auxTick(dt); if (G.drip) tagTick(dt); mapTick(dt);
  if (G.guns) for (const p of G.ps) if (p.gun !== rung(p)) { p.gun = rung(p); const v = p.rig.root.visible; setGuns(p); p.rig.root.visible = v; const g0 = G; if (p === me && p.kills) setTimeout(() => G === g0 && state === 'play' && shout(GUNS[p.gun].name, `${G.goal - p.kills} to go`, 1.1), 650); }
  if (map.def.drop) {
    if (!G.drop && (client() ? N.drop : (G.dropT -= dt) <= 0)) { const b = new Bld(0.04); trainer(b, '#ffd21a', '#fff3b0', '#ffb400'); const m = b.build(); m.scale.setScalar(0.42); const beam = new T3.Mesh(new T3.CylinderGeometry(1, 1, 30, 16, 1, true), new T3.MeshBasicMaterial({ color: '#ffe100', transparent: true, opacity: 0.32, side: T3.DoubleSide, depthWrite: false })); beam.scale.setScalar(2.4); m.add(beam); scene.add(m); G.drop = { m, x: 0, z: 0, y: 14 }; if (N) N.drop = 1; shout('The drop is live', 'Gold pair in the middle', 1.6); Snd.power(); }
    if (G.drop) { const D = G.drop; D.y = Math.max(0.9, D.y - 9 * dt); D.m.position.set(0, D.y, 0); D.m.rotation.y += dt * 2; if (client() && !N.drop) { burst(0, 1.4, 0, 30, ['#ffe100', '#fff'], 7, 0.2, 1); scene.remove(D.m); disposeTree(D.m); G.drop = null; } else if (!client()) for (const p of G.ps) if (p.alive && D.y < 2 && Math.hypot(p.pos.x, p.pos.z) < 1.5 && p.pos.y < 2.5) { gold(p, 'You copped the pair'); if (p !== me) shout(`${p.name} got the pair`, enemy(me, p) ? 'Run' : 'On your side', 1.3); burst(0, 1.4, 0, 30, ['#ffe100', '#fff'], 7, 0.2, 1); scene.remove(D.m); disposeTree(D.m); G.drop = null; if (N) N.drop = 0; G.dropT = 20; break; } }
  }
  if (map.bus) {
    const B = map.bus; B.t -= dt; if (!B.on && B.t < 2 && !B.warn) { B.warn = true; Snd.horn(); shout('Bus', 'Get off the road', 1.4); }
    if (!B.on && B.t <= 0) { B.on = true; B.dir = -B.dir; B.x = -46 * B.dir; B.mesh.visible = true; B.mesh.rotation.y = B.dir > 0 ? 0 : Math.PI; }
    if (B.on) { B.x += B.dir * 25 * dt; B.mesh.position.x = B.x; B.mesh.position.y = Math.sin(now * 22) * 0.04; Object.assign(B.box, { x0: B.x - 4.7, x1: B.x + 4.7, y0: 0.2, y1: 4.9 }); if (!client()) for (const p of G.ps) if (p.alive && Math.abs(p.pos.x - B.x) < 5.3 && Math.abs(p.pos.z) < 1.85 && p.pos.y < 4.6) { p.prot = 0; p.push = new V3(B.dir * 2.2, 0.8, rand(-0.5, 0.5)); ko(p, null, false, 'The N99'); } if (me.pos.distanceTo(B.mesh.position) < 10) shake = Math.max(shake, 0.15); if (B.x * B.dir > 46) { B.on = B.warn = false; B.t = rand(13, 19); B.mesh.visible = false; B.box.y0 = -90; B.box.y1 = -80; } }
  }
}
function auxTick(dt) {
  const n = [0, 0]; for (const p of G.ps) if (p.alive && p.pos.y < 4 && Math.hypot(p.pos.x, p.pos.z) < 5.6) n[p.team]++; const w = n[0] > n[1] ? 0 : n[1] > n[0] ? 1 : -1; if (w >= 0) G.score[w] += dt; if (w !== G.held) { G.held = w; const c = w < 0 ? 'transparent' : w === me.team ? '#3f8dff' : '#ff3b2f'; $('sT').style.setProperty('--h', c); if (w === me.team) { Snd.power(); shout('Your aux', 'Hold it', 0.9); } }
  ringM.color.set(w < 0 ? '#ffffff' : w === me.team ? '#3f8dff' : '#ff3b2f');
}
function finish() {
  G.over = true; if (G.pend) G.clip = { f: G.rec.slice(), by: G.pend.by, n: G.pend.n };
  const order = [...G.ps].sort((a, b) => b.kills - a.kills || a.deaths - b.deaths), sc = G.score.map(Math.floor), draw = G.team && sc[0] === sc[1], won = G.team ? sc[me.team] > sc[1 - me.team] : order[0] === me, why = [...G.done.map(() => 'Challenge done')];
  if (won) { count('win'); gain(150); S.box++; why.push('Win'); } gain(50); gainXp(won ? 40 : 18); S.played++; S.form = clamp(S.form + (won ? 0.5 : -0.5), 0, 2); if (S.played === 1 && !won) { S.box++; why.push('First match'); }
  const today = dayNo(); if (S.day !== today) { S.streak = S.day === today - 1 ? S.streak + 1 : 1; S.day = today; S.box++; why.push(S.streak > 1 ? `Day ${S.streak} in a row` : 'First match today'); }
  const old = rankOf(G.start), nw = rankOf(S.clout), l0 = lvOf(G.xp0), l1 = lvOf(S.xp[S.crew]); if (nw > old) { S.box++; why.push(`New rank: ${RANKS[nw]}`); } if (l1 > l0) { S.box++; why.push(`${CREW[S.crew].name} level ${l1}`); }
  Snd.hot(false); won ? Snd.kill(3) : Snd.lose(); release();
  $('endT').textContent = draw ? 'Awkward draw' : won ? 'Absolute scenes' : 'Embarrassing'; $('endS').textContent = why.length ? `${why.length} drip ${why.length > 1 ? 'boxes' : 'box'}: ${why.join(', ')}` : `+${S.clout - G.start} clout.`;
  const bar = (a, b, k) => `<div>${a}<span style="float:right">${b}</span><i class="bar" style="background:#e3dad4;height:10px"><i style="width:${Math.round(clamp(k, 0.02, 1) * 100)}%;background:var(--us)"></i></i></div>`, x = S.xp[S.crew];
  $('endP').innerHTML = bar(RANKS[nw], nw < RANKS.length - 1 ? `${rankAt(nw + 1) - S.clout} clout to ${RANKS[nw + 1]}` : 'Top rank', nw < RANKS.length - 1 ? (S.clout - rankAt(nw)) / (rankAt(nw + 1) - rankAt(nw)) : 1) + bar(`${CREW[S.crew].name} level ${l1}`, `${lvAt(l1 + 1) - x} to level ${l1 + 1}`, (x - lvAt(l1)) / (lvAt(l1 + 1) - lvAt(l1)));
  const T = $('endB'); T.innerHTML = '<tr><th>Player</th><th>KOs</th><th>Outs</th></tr>'; for (const p of order) { const r = T.insertRow(); if (p === me) r.className = 'me'; const c = r.insertCell(), i = document.createElement('i'); i.style.background = enemy(me, p) ? '#ff3b2f' : '#1f7bff'; c.append(i, p.name); if (N && !p.peer) c.append(' (bot)'); if (p.uid && p !== me) { const f = document.createElement('button'), had = S.friends.some(q => q.id === p.uid); f.textContent = had ? 'Friend' : 'Add friend'; f.onclick = () => { befriend(p.uid, p.name, p.crew); f.textContent = 'Friend'; }; c.append(f); } r.insertCell().textContent = p.kills; r.insertCell().textContent = p.deaths; }
  for (const j of S.jobs) if (j.n >= JOBS[j.j][2]) Object.assign(j, newJob(S.jobs.map(x => x.j))); save(); $('box').hidden = !S.box; $('box').textContent = S.box > 1 ? `Open ${S.box} drip boxes` : 'Open your drip box'; $('again').textContent = party && !amHost() ? 'Waiting for host' : 'Run it back';
  for (const s of G.shells) scene.remove(s.m); G.shells = []; if (G.clip && G.clip.f.length > 30) replay(); else { state = 'end'; show(); }
}
// ---- kill cam and replays ------------------------------------------------
const KEEP = ['yaw', 'pitch', 'alive', 'ground', 'slide', 'cur', 'kick', 'dropIn', 'rag', 'an', 'phase', 'land', 'dance', 'prot', 'aura', 'squash', 'rel'];
// Put everybody where they were at time t of a recording and draw them there
function poseAt(F, i, t, raw, seen) {
  const a = F[Math.max(0, i)], b = F[Math.min(F.length - 1, i + 1)], k = b.t > a.t ? clamp((t - a.t) / (b.t - a.t), 0, 1) : 0;
  G.ps.forEach((p, n) => { const u = a.p[n], v = b.p[n], far = Math.hypot(u[0] - v[0], u[2] - v[2]) > 3 ? 0 : k, m = j => u[j] + (v[j] - u[j]) * far; p.pos.set(m(0), m(1), m(2)); p.yaw = u[3] + wrap(v[3] - u[3]) * far; p.pitch = m(4); p.vel.set(u[5], u[6], u[7]); p.alive = u[8]; p.ground = u[9]; p.slide = u[10]; p.dropIn = u[13]; p.prot = p.dance = p.aura = 0; if (u[8]) { p.rag = null; if (p.rig.shown !== u[11]) { p.rig.shown = u[11]; } p.cur = u[11]; if (u[12]) p.kick = 1; } draw(p, raw); if (seen && !p.alive && !p.rag) p.rig.root.visible = false; });
}
function playEvents(F, i, loud) { for (const e of F[i].e) { if (e[0] === 'l') { trace3(e[1], e[2], e[3]); burst(e[2].x, e[2].y, e[2].z, 2, ['#fff'], 2, 0.09, 0.3); } else { const p = G.ps[e[1]], u = F[Math.max(0, i - 1)].p[e[1]]; p.rag = { t: 1.35, v: e[2].clone(), a: e[3], w: e[4], r: 0, p: new V3(u[0], u[1] + 0.9, u[2]), c: e[5], g: e[6] }; wave(u[0], u[1] + 1, u[2]); if (loud) Snd.kill(1); } } }
const scam = { p: new V3(), on: false };
function shoulder(w, raw) { // the view that player had
  dirOf(w.yaw, w.pitch, aimT); piv.set(w.pos.x, w.pos.y + 1.72, w.pos.z); back.set(-Math.cos(w.yaw), 0, Math.sin(w.yaw)); { const c = map.cover(w.pos) ? 1 : 0; piv.addScaledVector(back, Math.max(0, wallDist(piv, back, c ? 0.95 : 1.2, true) - 0.3)); back.copy(aimT).multiplyScalar(-1); piv.addScaledVector(back, reach(piv, back, c ? 2.3 : 3.2)); } if (!scam.on) { scam.on = true; scam.p.copy(piv); } scam.p.lerp(piv, 1 - Math.exp(-raw * 22)); cam.position.copy(scam.p); cam.fov = 60; cam.updateProjectionMatrix(); cam.rotation.set(w.pitch, w.yaw + Math.PI, 0, 'YXZ');
}
function killcam(raw) {
  const K = G.kc; if (!K) return false; if (me.alive) { K.live && K.live.rig; G.kc = null; $('kc').hidden = true; $('hud').classList.remove('kcon'); scam.on = false; return false; }
  if (!K.on) { if (now < K.t0 + 1.05) return false; const F = G.rec.filter(f => f.t > K.t0 - 2.1 && f.t < K.t0 + 0.75); if (F.length < 20) { G.kc = null; return false; } Object.assign(K, { on: true, F, i: -1, t: F[0].t }); scam.on = false; $('kcT').textContent = `Kill cam: ${K.by.name}, ${GUNS[K.by.guns[K.by.cur].g].name}`; $('kc').hidden = false; $('hud').classList.add('kcon'); K.st = G.ps.map(() => ({ rag: null, an: null, phase: 0, kick: 0, squash: 0, land: 0, rel: 0 })); }
  $('kcT').textContent = `Kill cam: ${K.by.name}, ${GUNS[K.by.guns[K.by.cur].g].name}. Back in ${Math.max(1, Math.ceil(me.respawn))}`; K.t += raw; const F = K.F, live = G.ps.map(p => { const o = { pos: p.pos.clone(), vel: p.vel.clone() }; for (const k of KEEP) o[k] = p[k]; return o; }); G.ps.forEach((p, i) => Object.assign(p, K.st[i])); kcam = true;
  while (K.i < F.length - 1 && F[K.i + 1].t <= K.t) { K.i++; playEvents(F, K.i, false); } poseAt(F, K.i, K.t, raw, true); shoulder(K.by, raw); R.render(scene, cam);
  kcam = false; G.ps.forEach((p, i) => { const s1 = K.st[i], o = live[i]; for (const k in s1) s1[k] = p[k]; p.pos.copy(o.pos); p.vel.copy(o.vel); for (const k of KEEP) p[k] = o[k]; }); if (K.t > F[F.length - 1].t) { G.kc = null; $('kc').hidden = true; $('hud').classList.remove('kcon'); scam.on = false; } return true;
}
// ---- play of the match --------------------------------------------------
let rp = null; const rcam = { a: 0, p: new V3(), l: new V3() };
function replay() {
  scam.on = false; G.kc = null; $('kc').hidden = true; $('hud').classList.remove('kcon'); if (G.drop) G.drop.m.visible = false;
  state = 'replay'; const c = G.clip, who = G.ps[c.by]; rp = { c, who, i: -1, t: c.f[0].t, end: c.f[c.f.length - 1].t }; rcam.a = who.yaw + 2.2; rcam.p.set(0, 0, 0); for (const p of G.ps) { p.rag = null; p.prot = 0; p.dance = 0; p.aura = 0; }
  $('repN').textContent = 'Play of the match'; $('repS').textContent = `${who.name}${c.n > 1 ? ', ' + PRAISE[Math.min(5, c.n)].toLowerCase() : ''}`; show(); Snd.power();
}
function replayTick(raw) { // through the player's eyes, dropping into slow motion as each knockout lands
  const F = rp.c.f, ko = F.some(f => f.e.some(e => e[0] === 'k') && f.t > rp.t - 0.22 && f.t < rp.t + 0.12), sp = ko && !calm ? 0.28 : 0.95, dt = raw * sp; rp.t += dt; kcam = true;
  while (rp.i < F.length - 1 && F[rp.i + 1].t <= rp.t) { rp.i++; playEvents(F, rp.i, true); } poseAt(F, rp.i, rp.t, dt, true); kcam = false; fx(dt); shoulder(rp.who, raw); if (rp.t >= rp.end) endReplay();
}
function endReplay() { if (state !== 'replay') return; state = 'end'; rp = null; scam.on = false; for (const p of G.ps) p.rag = null; show(); }

// The camera is a small box, not a point: it feels for walls and ceilings on every side so corners can't poke through
const bo = new V3(), bx = new V3(), by = new V3();
function reach(from, dir, len, fat = 0.24) {
  let t = wallDist(from, dir, len + 0.25, true) - 0.25; bx.set(-dir.z, 0, dir.x).normalize(); by.crossVectors(bx, dir).normalize();
  for (const [a, b] of [[1, 0.7], [-1, 0.7], [1, -0.7], [-1, -0.7]]) { bo.copy(from).addScaledVector(bx, a * fat).addScaledVector(by, b * fat); const h = wallDist(bo, dir, len + 0.15, true); if (h > 0.001) t = Math.min(t, h - 0.15); } return clamp(t, 0.05, len);
}
// ---- camera and drawing rigs -------------------------------------------
const piv = new V3(), back = new V3(), cd = { d: 3.4, z: 1, y: 0, r: 0, k: 1, f: 0 };
const aimT = new V3();
function camera(dt) {
  const g = GUNS[me.guns[me.cur].g], ads = me.ads && me.alive; cd.z += ((ads ? g.zoom : 1) - cd.z) * Math.min(1, dt * 14); const want = ads ? (g.zoom > 2 ? 0.6 : 2.1) : 3.7, side = ads ? 0.6 : 0.95;
  const spd = Math.hypot(me.vel.x, me.vel.z), kw = me.alive && (me.slide > 0 || me.fast > 0) ? 1.13 : 1; cd.k += (kw - cd.k) * Math.min(1, dt * 7);
  if (!me.alive && me.rag) { piv.copy(me.rag.p); cam.position.lerp(aimT.set(piv.x - Math.sin(me.yaw) * 5, piv.y + 2.6, piv.z - Math.cos(me.yaw) * 5), Math.min(1, dt * 3)); cam.lookAt(piv); cd.y = 0; return; }
  if (me.dance > 0) { const a = me.yaw + Math.sin(now * 0.9) * 0.4; piv.set(me.pos.x, me.pos.y + 1.15, me.pos.z); back.set(Math.sin(a), 0.14, Math.cos(a)).normalize(); cam.position.lerp(aimT.copy(piv).addScaledVector(back, Math.max(0.9, reach(piv, back, map.cover(me.pos) ? 2.8 : 3.9))), Math.min(1, dt * 7)); cam.lookAt(piv); return; }
  if (!cd.y || Math.abs(cd.y - me.pos.y) > 3 || !me.ground) cd.y = me.pos.y; else cd.y += (me.pos.y - cd.y) * Math.min(1, dt * 13); if (me.slide > 0) cd.f += (0.5 - cd.f) * Math.min(1, dt * 12); else cd.f += (0 - cd.f) * Math.min(1, dt * 9);
  const lat = (me.vel.x * -Math.cos(me.yaw) + me.vel.z * Math.sin(me.yaw)) / 7; cd.r += ((calm ? 0 : clamp(-lat, -1.6, 1.6) * 0.013) - cd.r) * Math.min(1, dt * 7);
  const fp = S.view === 1, roof = map.cover(me.pos) > 0; cd.in = ease(cd.in || 0, roof ? 1 : 0, 1 - Math.exp(-dt * 7));
  const base = (fp ? 66 : 62 + cd.in * 5) * cd.k; cam.fov = 2 * Math.atan(Math.tan(base * Math.PI / 360) / cd.z) * 180 / Math.PI; cam.updateProjectionMatrix();
  dirOf(me.yaw, me.pitch, aimT); piv.set(me.pos.x, cd.y + 1.72 - cd.f, me.pos.z); back.set(-Math.cos(me.yaw), 0, Math.sin(me.yaw)); if (fp) { cd.d = 0; const A = me.an, run = A ? A.run : 0; cam.position.set(me.pos.x + Math.sin(me.yaw) * 0.12, cd.y + 1.62 - cd.f * 1.1 - (A && !calm ? A.dip * 0.5 : 0) + (calm ? 0 : Math.abs(Math.sin(me.phase)) * 0.035 * run), me.pos.z + Math.cos(me.yaw) * 0.12); if (roof) cam.position.y = Math.min(cam.position.y, me.pos.y + map.cover(me.pos) - 0.2); }
  else { const sd = side - cd.in * 0.3, wd = want - cd.in * (ads ? 0.4 : 1.3); piv.addScaledVector(back, Math.max(0, wallDist(piv, back, sd + 0.3, true) - 0.3)); back.copy(aimT).multiplyScalar(-1); const d = reach(piv, back, wd); cd.d += (d - cd.d) * (d < cd.d ? 1 - Math.exp(-dt * 40) : Math.min(1, dt * 6)); if (cd.d > d + 0.12) cd.d = d + 0.12; cam.position.copy(piv).addScaledVector(back, cd.d); }
  if (cam.position.y < 0.15) cam.position.y = 0.15; if (shake > 0 && !calm) { cam.position.x += rand(-1, 1) * shake * 0.16; cam.position.y += rand(-1, 1) * shake * 0.16; } shake = Math.max(0, shake - dt * 1.6);
  cam.rotation.set(me.pitch, me.yaw + Math.PI, cd.r, 'YXZ');
}
// Ray through the crosshair, starting level with the player so nothing behind them can block it
function aimRay(o, d) { dirOf(me.yaw, me.pitch, d); o.copy(cam.position).addScaledVector(d, cd.d); return d; }
// First person: your own arms and gun, drawn over the top so they never sink into a wall
const eyeS = new T3.Scene(), eyeC = new T3.PerspectiveCamera(58, 1, 0.05, 10), eyeH = new T3.HemisphereLight('#fff', '#a99', 1.8), eyeL = new T3.DirectionalLight('#fff', 2.1), vm = { r: null, of: null, x: 0, y: 0, z: 0, sx: 0, sy: 0, lx: 0, ly: 0, dn: 0 }; eyeL.position.set(-2, 5, 4); eyeS.add(eyeH, eyeL);
function eyes(dt) {
  if (S.view !== 1 || !me.alive || me.dance > 0 || me.dropIn && me.pos.y > 14) return; const g = GUNS[me.guns[me.cur].g], ads = me.ads; if (ads && g.zoom > 2) return;
  if (vm.of !== me.rig) { if (vm.r) { eyeS.remove(vm.r.root); disposeTree(vm.r.root); } vm.of = me.rig; vm.r = makeRig(me.crew, me.cols, [me.gun, SIDE], LINE_VM, 0); vm.r.torso.visible = vm.r.head.visible = vm.r.pelvis.visible = false; vm.r.root.rotation.y = Math.PI; eyeS.add(vm.r.root); vm.dn = 1; }
  const r = vm.r, e = 1 - Math.exp(-dt * 13), run = me.an ? me.an.run : 0, ph = me.phase; if (r.cur !== me.cur) { r.cur = me.cur; r.hold(me.cur); vm.dn = 1; } r.setLine(me.aura > 0 ? LINE_GOLD : LINE_VM);
  vm.dn = Math.max(0, vm.dn - dt * 4); vm.sx = ease(vm.sx, clamp(wrap(me.yaw - vm.lx) / Math.max(dt, 0.004) * 0.012, -0.09, 0.09), e); vm.sy = ease(vm.sy, clamp((me.pitch - vm.ly) / Math.max(dt, 0.004) * 0.01, -0.06, 0.06), e); vm.lx = me.yaw; vm.ly = me.pitch;
  vm.x = ease(vm.x, ads ? -0.26 : -0.02, e); vm.y = ease(vm.y, ads ? -1.37 : -1.56, e); vm.z = ease(vm.z, ads ? -0.3 : -0.42, e); const bob = calm ? 0 : run;
  r.root.position.set(vm.x + vm.sx + Math.sin(ph) * 0.018 * bob, vm.y - vm.sy - Math.abs(Math.cos(ph)) * 0.02 * bob - vm.dn * 0.5 - (me.rel > 0 ? 0.16 : 0), vm.z + me.kick * 0.09); r.root.rotation.set((me.rel > 0 ? -0.3 + Math.sin(now * 14) * 0.05 : 0) + me.kick * 0.05, Math.PI, me.slide > 0 ? 0.16 : 0); r.arms();
  const k = 1 - dark * 0.8; eyeH.intensity = 1.8 * k; eyeL.intensity = 2.1 * k; eyeC.aspect = W / H; eyeC.updateProjectionMatrix(); R.autoClear = false; R.clearDepth(); R.render(eyeS, eyeC); R.autoClear = true;
}
function flipView() { S.view = S.view === 1 ? 0 : 1; cd.d = 1; save(); viewUI(); if (state === 'play') shout(S.view ? 'First person' : 'Third person', '', 0.8); Snd.tick(); }
const viewUI = () => { $('viewB').textContent = S.view ? 'First person' : 'Third person'; $('bV').setAttribute('aria-pressed', !!S.view); };
const blobG = new T3.CircleGeometry(0.55, 16), blobM = new T3.MeshBasicMaterial({ color: INK, transparent: true, opacity: 0.42, depthWrite: false });
const markG = new T3.ConeGeometry(0.17, 0.26, 4), markM = new T3.MeshBasicMaterial({ color: '#1f7bff', fog: false });
const bubG = new T3.IcosahedronGeometry(1.25, 2), bubM = new T3.MeshBasicMaterial({ color: '#9fe6ff', transparent: true, opacity: 0.3, depthWrite: false });
const bubMe = bubM.clone(); bubMe.opacity = 0.14;
const ease = (a, b, k) => a + (b - a) * k;
// Put an ankle where we want it and work the hip, knee and ankle out from there, so a planted shoe is flat on the floor
const IK = [0, 0, 0];
function ankle(hip, z, lift, tip) { const dy = Math.max(0.12, hip - 0.107 - lift), D = Math.min(0.519, Math.hypot(dy, z)), k = 2 * Math.acos(D / 0.52), th = -Math.atan2(z, dy) - k / 2; IK[0] = th; IK[1] = k; IK[2] = tip - th - k; return IK; }
function setLeg(r, k, hip, z, lift, tip, out = 0) { const q = ankle(hip, z, lift, tip); r['leg' + k].rotation.set(q[0], 0, out); r['knee' + k].rotation.x = q[1]; r['foot' + k].rotation.set(q[2], 0, -out); }
// Whole-body motion. The hips lead: legs follow the direction of travel, shoulders twist the other way, and the gun stays on target.
function pose(p, r, dt) {
  dt = Math.min(dt, 0.034); const sp = Math.hypot(p.vel.x, p.vel.z), c = Math.cos(p.yaw), s = Math.sin(p.yaw), A = p.an || (p.an = { hy: 0, lx: 0, lz: 0, dip: 0, dv: 0, yaw: p.yaw, tw: 0, air: 0, run: 0, sl: 0 }), e = 1 - Math.exp(-dt * 10);
  const f = Math.min(1, sp / 4.5); A.run = ease(A.run, p.ground && p.slide <= 0 ? f : 0, 1 - Math.exp(-dt * 14)); A.air = ease(A.air, p.ground ? 0 : 1, 1 - Math.exp(-dt * 16)); A.sl = ease(A.sl, p.slide > 0 && p.ground ? 1 : 0, 1 - Math.exp(-dt * 18));
  const lx = p.vel.x * c - p.vel.z * s, lz = p.vel.x * s + p.vel.z * c; A.lx = ease(A.lx, lx, e); A.lz = ease(A.lz, lz, e);
  let ang = sp > 0.7 ? Math.atan2(lx, lz) : 0, bk = 1; if (Math.abs(ang) > 1.8) { ang = wrap(ang + Math.PI); bk = -1; } A.hy = ease(A.hy, clamp(ang, -1.15, 1.15), 1 - Math.exp(-dt * 13));
  const turn = dt > 0 ? wrap(p.yaw - A.yaw) / dt : 0; A.yaw = p.yaw; A.tw = ease(A.tw, clamp(turn * 0.06, -0.45, 0.45), e);
  if (p.land) { A.dv += 4.6 * p.land; p.land = 0; } A.dv += (-A.dip * 240 - A.dv * 15) * dt; A.dip += A.dv * dt;
  if (p.ground) { const o = Math.sin(p.phase); { const f = Math.min(1, sp / 6.6); p.phase += dt * (sp > 0.4 ? Math.min(23, Math.PI * sp * ease(0.55, 0.27, f) / ease(0.13, 0.28, f)) : 0); } if (p === me && state === 'play' && p.slide <= 0 && o * Math.sin(p.phase) < 0) Snd.step(); } const sw = Math.sin(p.phase), cw = Math.cos(p.phase), run = A.run, idle = 1 - run, br = Math.sin(now * 2.3 + p.i) * idle;
  const f6 = Math.min(1, sp / 6.6), duty = ease(0.55, 0.27, f6), S0 = ease(0.13, 0.28, f6) * Math.min(1, run * 1.9), sway = 0, d = clamp(A.dip + run * ease(0.035, 0.075, f6) + 0.02 + idle * 0.01 * (1 + br), 0, 0.3) * (1 - A.sl) + A.sl * 0.36, hop = run * f6 * 0.03 * Math.cos(2 * (p.phase - 0.385 * 6.283)), hipY = 0.62 - d + hop;
  const leg = (k, ph, slT, slK, aT, aK) => { // the planted foot travels back at running speed, the other one swings through
    let u = (ph / 6.283) % 1, z, up = 0, tip = 0; if (u < duty) { const v = u / duty; z = S0 * (1 - 2 * v); if (v > 0.6) { tip = (v - 0.6) * 1.3 * run; up = Math.sin(tip) * 0.27; } } else { const v = (u - duty) / (1 - duty); z = -S0 + 2 * S0 * v * v * (3 - 2 * v); up = Math.sin(v * Math.PI) * ease(0.07, 0.2, f6) * run + (0.14 * (1 - v) * (1 - v) + 0.03 * v) * run; tip = (0.55 * (1 - v) - 0.15 * v) * run; }
    const q = ankle(hipY, z * bk, up, bk > 0 ? tip : 0), out = (k === 'L' ? 1 : -1) * 0.05 * (1 - A.air) * (1 - A.sl); r['leg' + k].rotation.set(ease(ease(q[0], aT, A.air), slT, A.sl), 0, out); r['knee' + k].rotation.x = ease(ease(q[1], aK, A.air), slK, A.sl); r['foot' + k].rotation.set(ease(ease(q[2], 0.3, A.air), -0.1, A.sl), 0, -out); };
  leg('L', p.phase, -1.5, 0.25, -1, 1.5); leg('R', p.phase + 3.1416, -0.75, 1.95, 0.3, 0.9);
  const y = hipY; r.pelvis.position.set(sway, y, 0); r.pelvis.rotation.set(-A.sl * 0.35, A.hy + sw * 0.06 * run, 0);
  const bx = clamp(A.lz * 0.032, -0.2, 0.3) + run * 0.09 - A.sl * 0.62, by = A.hy * 0.34 - sw * 0.1 * run, bz = -clamp(A.lx * 0.036, -0.28, 0.28) ; r.body.position.set(sway * 0.8, y, 0); r.body.rotation.set(bx, by, bz);
  r.torso.scale.set(1, 1 + br * 0.018, 1); r.aim.rotation.set(-p.pitch - bx + (p.rel > 0 ? 0.75 + Math.sin(now * 16) * 0.08 : 0) - p.kick * 0.12, -by, -bz * 0.7); r.aim.position.set(sw * 0.02 * run, 0.52 + Math.abs(sw) * 0.03 * run + br * 0.01, -p.kick * 0.13);
  r.head.rotation.set(-p.pitch * 0.55 - bx * 0.8 + A.dip * 0.8, -by + A.tw, -bz * 0.8); r.head.position.y = 0.68 + run * 0.03 * Math.abs(sw) - A.dip * 0.15; r.arms(); if (p.dropIn) { r.armL.rotation.set(-2.8 + Math.sin(now * 17) * 0.3, 0, -0.5); r.pelvis.rotation.z = Math.sin(now * 13) * 0.25; }
}
// Lobby poses: held still, one per character, with only a little breathing
const POSES = [ // hip shift, turn, body lean, head turn, head tilt, left arm, right arm, left leg out, right leg out
  [0.07, 0.25, -0.06, -0.3, 0.08, [0.25, 0, 0.95], [-0.15, 0, -0.18], 0.02, 0.2], [-0.07, -0.2, 0.05, 0.2, -0.1, [-0.2, 0, 0.2], [0.2, 0, -1], 0.2, 0.02], [0.08, 0.35, -0.09, -0.35, 0.12, [-2.75, 0, 0.35], [0.2, 0, -0.95], 0.03, 0.26],
  [0, 0, 0, 0.1, 0, [0.2, 0, 1.05], [0.2, 0, -1.05], 0.17, 0.17], [-0.09, -0.4, 0.07, 0.5, -0.12, [0.35, 0, 0.3], [0.1, 0, -1.1], 0.24, 0], [0.04, 0.15, -0.03, -0.1, 0.16, [-1.5, 0, 0.12], [-0.1, 0, -0.15], 0.06, 0.16],
  [0, 0.1, 0.02, -0.15, 0, [0.1, 0, 0.22], [-2.35, 0, -0.75], 0.03, 0.03], [0.06, -0.15, -0.05, 0.2, -0.16, [-0.95, 0, 0.5], [-0.95, 0, -0.5], 0.12, 0.16]];
function stand(r, n, gun, t) {
  const [hip, turn, lean, ht, hl, L, Q, ll, lr] = POSES[n % POSES.length].map((v, i) => i ? v : v * 0.25), br = calm ? 0 : Math.sin(t * 1.9 + n), y = 0.598 + br * 0.006; r.pelvis.position.set(hip, y, 0); r.pelvis.rotation.set(0, gun ? 0 : turn * 0.6, 0); r.body.position.set(hip * 0.8, y, 0); r.body.rotation.set(0, gun ? 0 : -turn * 0.4, lean);
  setLeg(r, 'L', y - 0.012, 0.05, 0, 0, ll * 0.8 + hip * 0.6); setLeg(r, 'R', y - 0.012, -0.02, 0, 0, -lr * 0.8 + hip * 0.6); r.torso.scale.set(1, 1 + br * 0.012, 1); r.head.rotation.set(0, ht, hl - lean); r.head.position.y = 0.68 + br * 0.006;
  r.aim.position.set(0, 0.52 + br * 0.006, 0); r.aim.rotation.set(gun ? 0.1 : 0, 0, 0); if (gun) r.arms(); else { r.armL.rotation.set(...L); r.armR.rotation.set(...Q); } r.guns.forEach(g => g.visible = !!gun);
}
function groove(r, b, n) { // n is the dance, b runs at half a turn per beat. Hips stay still: the bounce, knees and arms do the work
  const S1 = Math.sin(b), hit = Math.pow(Math.abs(Math.cos(b)), 1.6), side = S1 > 0 ? 1 : -1, lift = Math.pow(Math.abs(S1), 1.3); let d = 0.03 + 0.09 * hit, hop = 0, kL = 0, kR = 0, by = 0, bx = 0.05 + 0.06 * hit, hz = 0, spin = 0, L = [-0.35, 0, 0.3], Q = [-0.35, 0, -0.3];
  if (n === 0) { L = [-0.5, 0, 0.45]; Q = [-2.5 - 0.5 * lift + 0.9 * hit, 0, -0.12]; by = 0.18; } // fist pump
  if (n === 1) { hop = 0.13 * lift; d = 0.02 + 0.1 * hit; L = [-2.95 + 0.35 * hit, 0, 0.3]; Q = [-2.95 + 0.35 * hit, 0, -0.3]; bx = 0; } // both arms up, jumping
  if (n === 2) { const q = Math.round(S1 * 1.5) / 1.5; d = 0.03; by = q * 0.42; bx = 0; L = [side > 0 ? -1.57 : -0.1, 0, 0.12]; Q = [side > 0 ? -0.1 : -1.57, 0, -0.12]; hz = q * 0.12; } // the robot
  if (n === 3) { spin = b; L = [0, 0, 1.5]; Q = [0, 0, -1.5]; d = 0.05; bx = 0; } // spin cycle
  if (n === 4) { if (side > 0) { kL = lift; Q = [-2.6 * lift - 0.3, 0, -0.35]; L = [-0.3, 0, 0.35]; } else { kR = lift; L = [-2.6 * lift - 0.3, 0, 0.35]; Q = [-0.3, 0, -0.35]; } d = 0.02 + 0.05 * hit; } // knees up, pointing at the ceiling
  const y = 0.612 - d + hop; setLeg(r, 'L', y, 0.03 + kL * 0.13, hop + kL * 0.24, kL * 0.25 + hop * 1.5, 0.11); setLeg(r, 'R', y, 0.03 + kR * 0.13, hop + kR * 0.24, kR * 0.25 + hop * 1.5, -0.11); r.pelvis.position.set(0, y, 0); r.pelvis.rotation.set(0, 0, 0); r.body.position.set(0, y, 0); r.body.rotation.set(bx, by, 0); r.torso.scale.set(1, 1, 1); r.head.rotation.set(0.16 * hit - bx, -by * 0.7, hz); r.head.position.y = 0.68;
  r.aim.rotation.set(0, 0, 0); r.aim.position.set(0, 0.52, 0); r.armL.rotation.set(...L); r.armR.rotation.set(...Q); return spin;
}
const foeM = new T3.MeshBasicMaterial({ color: '#ff2414', fog: false, depthTest: false, transparent: true }); let kcam = false;
function draw(p, dt) {
  const r = p.rig, o = r.root; if (!r.blob) { r.blob = new T3.Mesh(blobG.clone(), blobM); r.blob.rotation.x = -Math.PI / 2; r.bub = new T3.Mesh(bubG.clone(), p === me ? bubMe : bubM); r.bub.position.y = 1; o.add(r.blob, r.bub); if (!enemy(me, p) && p !== me) { const m = new T3.Mesh(markG.clone(), markM); m.rotation.x = Math.PI; m.position.y = 2.9; o.add(m); r.mark = m; } }
  if (enemy(me, p) && !p.bub2) { const m = new T3.Mesh(markG.clone(), foeM); m.rotation.x = Math.PI; m.position.y = 2.9; m.renderOrder = 9; o.add(m); r.eye = m; p.bub2 = 1; } if (r.eye) r.eye.visible = p.alive && G.nosey > now && state === 'play' && !kcam;
  if (r.mark) r.mark.visible = p.alive && state === 'play';
  if (!p.alive) { // flying body
    const g = p.rag; if (!g) { o.visible = false; return; } g.t -= dt; g.v.y -= 21 * dt; g.p.addScaledVector(g.v, dt); g.r += g.w * dt; if (g.p.y < 0.45) { g.p.y = 0.45; g.v.y = Math.abs(g.v.y) * 0.5; g.v.x *= 0.7; g.v.z *= 0.7; g.w *= 0.7; } g.p.x = clamp(g.p.x, -map.hx - 1, map.hx + 1); g.p.z = clamp(g.p.z, -map.hz - 1, map.hz + 1);
    if (g.t <= 0) { burst(g.p.x, g.p.y, g.p.z, 60, g.c, 9, 0.21, 1.4); p.rag = null; o.visible = false; if (me.pos.distanceTo(g.p) < 16) Snd.boom(0.3); return; }
    r.face.g.visible = true; r.face.set('shock', now, dt); o.visible = true; o.quaternion.setFromAxisAngle(g.a, g.r); o.scale.setScalar(1); const c = new V3(0, 0.9, 0).applyQuaternion(o.quaternion); o.position.copy(g.p).sub(c); r.blob.visible = r.bub.visible = false; const w = g.r * 1.7; r.armL.rotation.set(-1 + Math.sin(w) * 1.6, 0, 0.9); r.armR.rotation.set(-1 + Math.cos(w) * 1.6, 0, -0.9); r.legL.rotation.x = Math.sin(w * 0.9) * 1.2; r.legR.rotation.x = -Math.cos(w) * 1.2; r.kneeL.rotation.x = 0.8; r.kneeR.rotation.x = 1.1; r.footL.rotation.x = r.footR.rotation.x = 0.4; r.head.rotation.x = Math.sin(w) * 0.5; return;
  }
  if (p.hp < p.ohp) p.ow = now; p.ohp = p.hp; { const F = r.face, dc = cam.position.distanceToSquared(p.pos); F.g.visible = dc < 420 && (p !== me || p.dance > 0 || state !== 'play'); if (F.g.visible) F.set(now - p.ow < 0.45 || p.dropIn ? 'shock' : p.dance > 0 || now - p.koAt < 1.8 ? 'happy' : p.kick > 0.05 || p.cool > 0 ? 'angry' : p.aura > 0 || p.stiff > now ? 'smug' : p.hp < 35 || p.slow > 0 ? 'sad' : 'idle', now + p.i, dt); }
  p.kick = Math.max(0, p.kick - dt * 9); p.squash = Math.max(0, p.squash - dt * 4.5); const dancing = p.dance > 0; let spin = 0; if (dancing) spin = groove(r, Snd.beat() * Math.PI, p.danceN, true); else pose(p, r, dt); r.guns.forEach((g, i) => g.visible = !dancing && i === p.cur);
  o.position.copy(p.pos); o.rotation.set(0, p.yaw + spin, 0); const k = Math.sin(p.squash * Math.PI) * 0.16, st = clamp(Math.abs(p.vel.y) * 0.006, 0, 0.1) * (p.ground ? 0 : 1); o.scale.set(1 + k - st * 0.5, 1 - k + st, 1 + k - st * 0.5);
  r.setLine(p.aura > 0 ? LINE_GOLD : enemy(me, p) ? LINE_ENEMY : LINE); r.blob.position.y = 0.045; r.blob.visible = p.ground; r.bub.visible = p.prot > 0 && state === 'play'; r.bub.scale.setScalar(1 + Math.sin(now * 9) * 0.03 + (p.prot < 0.4 ? (0.4 - p.prot) * 0.8 : 0));
  o.visible = !(p === me && state === 'play' && !dancing && (cd.d < 0.95 || (p.ads && GUNS[p.guns[p.cur].g].zoom > 2)));
}

// ---- controls -----------------------------------------------------------
let touch = matchMedia('(pointer:coarse)').matches; const keys = {}, stick = { id: null, x: 0, y: 0, ox: 0, oy: 0 }, look = { id: null, x: 0, y: 0 }; let fireId = null, fireHeld = false, mouseFire = false, autoT = 0;
const setDesk = () => document.body.classList.toggle('desk', !touch); setDesk();
function release() { $('bF').classList.remove('on'); fireId = null; stick.id = look.id = null; stick.x = stick.y = 0; fireHeld = mouseFire = false; for (const k in keys) keys[k] = false; const e = $('stick'); e.style.left = e.style.top = e.style.bottom = ''; lq.x = lq.y = 0; e.firstElementChild.style.transform = ''; if (document.pointerLockElement) document.exitPointerLock(); }
const assist = { near: 0 }, lq = { x: 0, y: 0 };
// Finger movement is spread over the next few frames, so aiming glides instead of stepping
function glide(raw) { if (!lq.x && !lq.y) return; const k = 1 - Math.exp(-raw * 36); turn(lq.x * k, lq.y * k, 0.0066); lq.x *= 1 - k; lq.y *= 1 - k; if (Math.abs(lq.x) + Math.abs(lq.y) < 0.02) lq.x = lq.y = 0; }
function turn(dx, dy, k) { if (!me || !me.alive) return; k *= S.sens / cd.z * (me.dance > 0 ? 0 : 1) * (assist.near ? 0.55 : 1); me.yaw = wrap(me.yaw - dx * k); me.pitch = clamp(me.pitch - dy * k * 0.8, -1.2, 1.2); }
const cv = $('c');
cv.addEventListener('pointerdown', e => {
  if (e.pointerType !== 'mouse' && !touch) { touch = true; setDesk(); } if (state === 'menu') { spin.id = e.pointerId; spin.x = spin.x0 = PX(e); spin.t = performance.now(); return; } if (state !== 'play') return;
  if (e.pointerType === 'mouse') { touch = false; setDesk(); if (e.button === 2) me.ads = true; else { mouseFire = true; try { const q = cv.requestPointerLock(); if (q && q.catch) q.catch(() => {}); } catch (x) {} } look.mx = PX(e); look.my = PY(e); return; }
  if (PX(e) < W * 0.42 && stick.id === null) { stick.id = e.pointerId; stick.ox = PX(e); stick.oy = PY(e); stick.x = stick.y = 0; const s = $('stick'); s.style.left = clamp(PX(e) / US - 56, 4, UW) + 'px'; s.style.bottom = 'auto'; s.style.top = clamp((PY(e) - AY) / US - 56, 0, UH - 116) + 'px'; } else if (look.id === null) { look.id = e.pointerId; look.x = PX(e); look.y = PY(e); }
});
addEventListener('pointermove', e => {
  if (state === 'menu' && spin.id === e.pointerId) { spin.a += (PX(e) - spin.x) * 0.012; spin.x = PX(e); return; } if (state !== 'play') return;
  if (e.pointerType === 'mouse') { if (document.pointerLockElement) turn(e.movementX, e.movementY, 0.0024); else if (e.buttons) { turn(PX(e) - look.mx, PY(e) - look.my, 0.005); look.mx = PX(e); look.my = PY(e); } return; }
  if (e.pointerId === stick.id) { const q = 44 * US; let x = (PX(e) - stick.ox) / q, y = (PY(e) - stick.oy) / q; const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; } stick.x = x; stick.y = y; $('stick').firstElementChild.style.transform = `translate(${x * 44}px,${y * 44}px)`; }
  else if (e.pointerId === look.id) { lq.x += (PX(e) - look.x) / US; lq.y += (PY(e) - look.y) / US; look.x = PX(e); look.y = PY(e); }
});
const up = e => { if (spin.id === e.pointerId) { spin.id = null; if (state === 'menu' && tab !== 'map' && Math.abs(PX(e) - spin.x0) < 9 && performance.now() - spin.t < 350) poke(); } if (e.pointerType === 'mouse') { if (e.button === 2) { if (me) me.ads = false; } else mouseFire = false; return; } if (e.pointerId === stick.id) { stick.id = null; stick.x = stick.y = 0; const s = $('stick'); s.style.left = s.style.top = s.style.bottom = ''; s.firstElementChild.style.transform = ''; } if (e.pointerId === look.id) look.id = null; if (e.pointerId === fireId) { fireId = null; fireHeld = false; $('bF').classList.remove('on'); } };
addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('contextmenu', e => e.preventDefault());
// Buttons on the right also steer, so a thumb can hold fire and keep aiming
function padBtn(id, fn, steer) { $(id).addEventListener('pointerdown', e => { e.preventDefault(); if (state !== 'play' || !me.alive) return; try { $(id).releasePointerCapture(e.pointerId); } catch (x) {} if (steer && look.id === null) { look.id = e.pointerId; look.x = PX(e); look.y = PY(e); } fn(e); }); }
padBtn('bF', e => { fireHeld = true; fireId = e.pointerId; $('bF').classList.add('on'); }, true); padBtn('bL', () => me.in.slide = true, true); $('bD').onclick = () => dance(); padBtn('bJ', () => me.in.jump = true, true); padBtn('bA', () => { me.ads = !me.ads; }, true); padBtn('bS', () => swap(me)); padBtn('bE', () => ability(me)); padBtn('ammo', () => reload(me));
addEventListener('keydown', e => { if (e.repeat) return; if (state === 'play') { keys[e.code] = true; if (e.code === 'Space') { me.in.jump = true; e.preventDefault(); } if (e.code === 'KeyR') reload(me); if (e.code === 'KeyQ' && me.alive) swap(me); if (e.code === 'KeyE') ability(me); if (e.code === 'KeyC' || e.code === 'ShiftLeft') me.in.slide = true; if (e.code === 'KeyB') dance(); if (e.code === 'KeyT') says(); if (e.code === 'KeyV') flipView(); if (/^Digit[1-8]$/.test(e.code) && !$('says').hidden) pickSay(+e.code[5] - 1); if (e.code === 'Escape') pause(true); } });
addEventListener('keyup', e => keys[e.code] = false);
function dance() { if (state !== 'play' || !me.alive || !me.ground || me.dropIn) return; me.dance = me.dance > 0 ? 0 : 3.2; me.ads = false; if (me.dance && now - me.koAt < 5) { count('dance'); gain(20); shout('Disrespectful', '+20 clout', 1); me.koAt = -9; } }
function human(p, dt) {
  let x = stick.x, y = -stick.y; if (keys.KeyW || keys.ArrowUp) y = 1; if (keys.KeyS || keys.ArrowDown) y = -1; if (keys.KeyA || keys.ArrowLeft) x = -1; if (keys.KeyD || keys.ArrowRight) x = 1;
  const s = Math.sin(p.yaw), c = Math.cos(p.yaw); p.in.mx = s * y - c * x; p.in.mz = c * y + s * x; if (p.dropIn) { p.in.mx *= 0.6; p.in.mz *= 0.6; }
  // aim help: slow the look and lean gently towards whoever is nearly under the crosshair
  aimRay(org, dv); let best = null, bd = touch ? 0.13 : 0.03; const zoom = cd.z;
  for (const q of G.ps) if (q.alive && enemy(p, q)) { const dx = q.pos.x - org.x, dy = q.pos.y + 1.15 - org.y, dz = q.pos.z - org.z, d = Math.hypot(dx, dy, dz), a = Math.acos(clamp((dx * dv.x + dy * dv.y + dz * dv.z) / d, -1, 1)); if (a < bd && d < 60 && sees(p, q)) { bd = a; best = { q, a, d, yaw: Math.atan2(dx, dz), pit: Math.asin(clamp(dy / d, -1, 1)) }; } }
  assist.near = best && touch ? 1 : 0; if (best && touch && (look.id !== null || stick.id !== null || fireHeld)) { const k = Math.min(1, dt * 3.4); p.yaw = wrap(p.yaw + wrap(best.yaw - p.yaw) * k); p.pitch += (best.pit - p.pitch) * k; } if (Math.hypot(x, y) > 0.3) G.moved = true; if (look.id !== null || document.pointerLockElement) G.looked = (G.looked || 0) + dt;
  const h = shoot1(org, dv, 70, p, 0.1), g = GUNS[p.guns[p.cur].g], on = !!h.who; $('x').classList.toggle('on', on); autoT = on && h.t < g.range * 1.25 ? autoT + dt : 0;
  if (fireHeld || mouseFire || (touch && S.auto && p.dance <= 0 && autoT > (g.rate < 100 ? 0.16 : 0.07))) fire(p); if (p.dance > 0) $('x').style.opacity = 0; else $('x').style.opacity = 1; $('x').style.transform = `scale(${1 + p.kick * 0.5 + Math.hypot(p.vel.x, p.vel.z) * 0.02})`;
}

// ---- HUD ----------------------------------------------------------------
const nums = Array.from({ length: 14 }, () => { const e = document.createElement('div'); e.className = 'num big cut'; $('nums').append(e); return { e, t: 0 }; }); let ni = 0, hmT = 0, shT = 0, miniBase = null, miniT = 0; const pv = new V3();
function number(p, d, head) { const o = nums.find(n => n.t > 0.15 && n.who === p); if (o) { o.sum += d; o.t = 0.7; o.p.set(p.pos.x, p.pos.y + 2.3, p.pos.z); o.e.textContent = o.sum; if (head) o.e.style.color = '#e6ff3f'; return; } const n = nums[ni = (ni + 1) % nums.length]; n.p = p.pos.clone().add(new V3(0, 2.3, 0)); n.t = 0.7; n.who = p; n.sum = d; n.e.textContent = d; n.e.style.color = head ? '#e6ff3f' : '#fff'; }
function hitmark(h) { hmT = 0.14; $('hm').classList.toggle('h', !!h); }
function shout(a, b, t) { if (!$('says').hidden) return; const e = $('shout'); e.textContent = a; const s = document.createElement('small'); s.textContent = b || ''; e.append(s); shT = t; e.style.opacity = 1; if (!calm) e.animate([{ transform: 'translateX(-50%) scale(1.12)' }, { transform: 'translateX(-50%)' }], { duration: 170, easing: 'cubic-bezier(.2,1.6,.4,1)' }); }
function feed(by, p, how, head) { const d = document.createElement('div'), n = q => { const s = document.createElement('span'); s.textContent = q.name; s.className = enemy(me, q) ? 't' : 'u'; return s; }; if (by) d.append(n(by), ' \u25B8 ', n(p)); else d.append(`${how} \u25B8 `, n(p)); $('feed').prepend(d); while ($('feed').children.length > 2) $('feed').lastChild.remove(); setTimeout(() => d.remove(), 3200); }
const last = {}; const put = (id, v) => { if (last[id] !== v) { last[id] = v; $(id).textContent = v; } };
function hud(force) {
  if (force) for (const k in last) delete last[k]; const best = Math.max(0, ...G.ps.filter(p => p !== me).map(p => p.kills)); put('sA', G.team ? Math.floor(G.score[me.team]) : me.kills); put('sB', G.team ? Math.floor(G.score[1 - me.team]) : best); const dn = !(me.alive && touch && (now - me.koAt < 5 || me.dance > 0 || (map.def.disco && me.hp < 100 && Math.abs(me.pos.x) < 6 && Math.abs(me.pos.z) < 6))); if (last.dn !== dn) { last.dn = dn; $('bD').hidden = dn; } if (last.out !== !me.alive) { last.out = !me.alive; $('hud').classList.toggle('out', !me.alive); } const t = Math.max(0, Math.ceil(G.t)); if (!touch) $('keys').style.visibility = G.t > 168 ? '' : 'hidden'; put('sT', `${(t / 60) | 0}:${String(t % 60).padStart(2, '0')}`);
  $('hpI').style.width = Math.max(0, me.hp) + '%'; $('hpI').style.background = me.hp < 35 ? '#ff3b2f' : '#fff'; $('shI').style.width = Math.min(97, me.arm) + '%'; const w = me.guns[me.cur], g = GUNS[w.g], am = me.rel > 0 ? 'r' : w.n + '/' + w.g; if (last.am !== am) { last.am = am; $('ammo').innerHTML = me.rel > 0 ? 'Reloading' : `${w.n}<small> / ${g.mag}</small>`; }
  const c = CREW[me.crew], k = Math.round(360 * (1 - clamp(me.ab / c.cd, 0, 1))); if (last.k !== k) { last.k = k; $('bE').style.setProperty('--k', k + 'deg'); $('bE').classList.toggle('rdy', k >= 360); } $('bA').classList.toggle('on', !!me.ads);
}
// First-match hints: each one goes away when you do the thing
const TIPS = [['Left thumb to move', () => G.moved], ['Right thumb to look', () => G.looked > 0.8], ['Aim at red outlines. It fires by itself', () => me.kills > 0 || G.tipT > 9], ['Tap the lightning for your ability', () => G.stats.ab > 0 || G.tipT > 8], ['Knock out 3 in a row to go gold', () => G.tipT > 3.5], ['Tap the skater to slide while running', () => G.slid || G.tipT > 8], ['Knocked someone out? Tap the dancer', () => G.stats.dance > 0 || G.tipT > 9]];
function tips() { G.tip = S.played < 1 && touch && !N ? 0 : -1; G.tipT = 0; $('tip').hidden = true; }
function tipTick(dt) { if (G.tip < 0) return; const t = TIPS[G.tip]; if (!t) { G.tip = -1; $('tip').hidden = true; return; } if (!me.alive || me.dropIn) { $('tip').hidden = true; return; } G.tipT += dt; $('tip').hidden = shT > 0; put('tip', t[0]); if (t[1]() && G.tipT > 1) { G.tip++; G.tipT = 0; } }
function hudFx(dt) { tipTick(dt); bubbles(dt);
  if (hmT > 0) hmT -= dt; $('hm').style.opacity = hmT > 0 ? 1 : 0; if (shT > 0 && (shT -= dt) <= 0) $('shout').style.opacity = 0; for (const id of ['hurt', 'dir']) { const o = +$(id).style.opacity; if (o > 0) $(id).style.opacity = Math.max(0, o - dt * (id === 'hurt' ? 1.8 : 0.9)); }
  for (const n of nums) if (n.t > 0) { n.t -= dt; n.p.y += dt * 1.5; pv.copy(n.p).project(cam); n.e.style.opacity = n.t > 0 && pv.z < 1 ? Math.min(1, n.t * 4) : 0; n.e.style.transform = `translate(${(pv.x + 1) / 2 * UW - 12}px,${(1 - pv.y) / 2 * UH}px)`; }
  if ((miniT -= dt) <= 0) { miniT = 0.06; mini(); }
}
function mini() {
  const c = $('mini'), g = c.getContext('2d'), k = Math.min(c.width / (map.hx * 2), c.height / (map.hz * 2)), f = G.team && me.team ? -1 : 1, X = x => c.width / 2 + x * k * f, Y = z => c.height / 2 + z * k * f; // your side sits at the bottom
  if (!miniBase) { miniBase = document.createElement('canvas'); miniBase.width = c.width; miniBase.height = c.height; const b = miniBase.getContext('2d'); if (map.bus) { b.fillStyle = 'rgba(255,255,255,.16)'; b.fillRect(0, c.height / 2 - 4.6 * k, c.width, 9.2 * k); } b.fillStyle = 'rgba(255,255,255,.16)'; for (const q of map.belts) b.fillRect(Math.min(X(q.x0), X(q.x1)), Math.min(Y(q.z0), Y(q.z1)), (q.x1 - q.x0) * k, (q.z1 - q.z0) * k); for (const q of [...map.teles, ...map.lifts]) { b.fillStyle = q.col || '#38c9ff'; b.beginPath(); b.arc(X(q.x), Y(q.z), 7, 0, 7); b.fill(); } b.fillStyle = 'rgba(255,255,255,.42)'; for (const s of map.boxes) if (s.y1 < 20 && s.y1 > 0.4 && s.y0 > -5 && s.y0 < 1.5 && !s.door) b.fillRect(Math.min(X(s.x0), X(s.x1)), Math.min(Y(s.z0), Y(s.z1)), (s.x1 - s.x0) * k, (s.z1 - s.z0) * k); }
  g.clearRect(0, 0, c.width, c.height); g.drawImage(miniBase, 0, 0); if (G.drop) { g.fillStyle = '#ffe100'; g.beginPath(); g.arc(X(0), Y(0), 9, 0, 7); g.fill(); } for (const t of G.tags) { g.fillStyle = t.team === me.team ? '#8fc0ff' : '#e6ff3f'; g.fillRect(X(t.x) - 6, Y(t.z) - 6, 12, 12); } if (map.mow) { const m = map.mow.at(clock()); g.fillStyle = '#ff7a1a'; g.fillRect(X(m.x) - 10, Y(m.z) - 10, 20, 20); } for (const h of map.hobs) if (h.at(clock()) > 5.5) { g.fillStyle = h.on(clock()) ? '#ff2414' : '#ff7a1a'; g.beginPath(); g.arc(X(h.x), Y(h.z), h.r * k, 0, 7); g.fill(); } if (map.bus && map.bus.on) { g.fillStyle = '#ffc21a'; g.fillRect(X(map.bus.x) - 18, Y(0) - 7, 36, 14); }
  for (const p of G.ps) { if (!p.alive) continue; const foe = enemy(me, p); if (foe && !(G.nosey > now) && p.cool <= 0 && !(p.shown > now)) continue; if (foe && p.cool > 0) p.shown = now + 1.2; const x = X(p.pos.x), y = Y(p.pos.z); g.fillStyle = p === me ? '#e6ff3f' : foe ? '#ff3b2f' : '#4d97ff'; g.beginPath();
    if (p === me) { const u = Math.sin(p.yaw) * f, v = Math.cos(p.yaw) * f; g.moveTo(x + u * 17, y + v * 17); g.lineTo(x - u * 11 - v * 11, y - v * 11 + u * 11); g.lineTo(x - u * 11 + v * 11, y - v * 11 - u * 11); } else g.arc(x, y, 8.5, 0, 7);
    g.fill(); }
}

// ---- menu ---------------------------------------------------------------
let mRig = null, mKey = ''; const spin = { a: 0.35, id: null, x: 0 };
let part = 'c0', trial = null, jobI = 0;
const mates = [null, null, null], tags = SLOT.map((_, i) => { const e = document.createElement('div'); e.className = 'slot'; $('slots').append(e); return e; }), invs = [1, 2, 3].map(() => { const e = document.createElement('button'); e.className = 'inv'; e.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>Invite'; e.onclick = () => openSocial(true); $('slots').append(e); return e; });
function squad() { // rebuild whoever changed
  const o = party ? members().filter(x => !x.mine).slice(0, 3) : []; for (let i = 0; i < 3; i++) { const m = o[i] && o[i].m, c = m ? int(m.c, CREW.length) : 0, cl = m && [0, 1, 2].map(k => /^#[0-9a-f]{6}$/i.test((m.cl || [])[k]) ? m.cl[k] : '#ffffff'), key = m ? [c, cl, int(m.h, HATS.length)].join() : ''; if ((mates[i] ? mates[i].key : '') !== key) { if (mates[i]) { stage.remove(mates[i].rig.root); disposeTree(mates[i].rig.root); } mates[i] = m ? { key, c, rig: makeRig(c, cl, [], LINE, int(m.h, HATS.length)) } : null; if (m) stage.add(mates[i].rig.root); } tags[i + 1].textContent = m ? tagOk(m.n) : ''; } tags[0].textContent = S.tag;
}
function menuRig() { const st = look1(S.crew), h = trial && trial.k === 'hat' ? trial.i : st.hat, k = [S.crew, st.c, S.gun, h].join(); if (k === mKey) return; mKey = k; if (mRig) { stage.remove(mRig.root); disposeTree(mRig.root); } mRig = makeRig(S.crew, st.c, [S.gun], LINE, h); stage.add(mRig.root); mRig.pop = 1; }
const PARTS = [['c0', 'Main'], ['c1', 'Second'], ['c2', 'Details'], ['hat', 'Hats'], ['dance', 'Dances'], ['exit', 'Exits']];
const ownN = () => ['hat', 'dance', 'exit'].reduce((a, k) => a + S.own[k].length - 1, 0), allN = HATS.length + DANCES.length + EXITS.length - 3;
let prevI = -1, prevT = 0; // the match screen flies over a different map every few seconds
function preview() { loadMap(prevI); prevT = 0; const m = MAPS[prevI], e = $('mapN'); if (e) e.innerHTML = `<b>Random map, ${MAPS.length} in the mix.</b> ${m.name}: ${m.gimmick.charAt(0).toLowerCase() + m.gimmick.slice(1)}`; if (e) fitText($('info')); }
let lastTab = '';
function refresh() {
  $('lobby').hidden = tab !== 'home'; $('panel').hidden = tab === 'home';
  document.querySelectorAll('.tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.t === tab)); const wasAt = [...$('info').querySelectorAll('.slide')].map(e => e.scrollLeft), sameTab = lastTab === tab; lastTab = tab; const rk = rankOf(S.clout), c = CREW[S.crew], g = GUNS[S.gun], I = $('info'), st = look1(S.crew), home = tab === 'home', lvl = lvOf(S.xp[S.crew] || 0), x = S.xp[S.crew] || 0;
  $('clout').textContent = RANKS[rk]; $('cloutB').style.width = (rk < RANKS.length - 1 ? clamp((S.clout - rankAt(rk)) / (rankAt(rk + 1) - rankAt(rk)), 0, 1) * 100 : 100) + '%'; $('boxB').hidden = !S.box; $('boxB').textContent = S.box > 1 ? `Open ${S.box} boxes` : 'Open box'; playLabel();
  if (tab === 'crew') I.innerHTML = `<h2>${c.name}</h2><p>${c.bio}<br><b>${c.ab}:</b> ${c.abText}</p><div style="font-size:calc(14px*var(--f));font-weight:700">Level ${lvl}<span style="float:right;color:#cfc7c1">${lvAt(lvl + 1) - x} to a free box</span><i class="bar" style="margin-top:5px"><i style="width:${(x - lvAt(lvl)) / (lvAt(lvl + 1) - lvAt(lvl)) * 100}%"></i></i></div><p style="font-size:calc(14px*var(--f))"><b>Win boxes:</b> ${S.jobs.map(j => `${JOBS[j.j][1].toLowerCase()} (${j.n}/${JOBS[j.j][2]})`).join(', ')}</p>`;
  if (tab === 'style') { const keep = [...I.querySelectorAll('.slide')].map(e => e.scrollLeft), col = part[0] === 'c' && part.length === 2; I.innerHTML = `<div class="slide chips">${PARTS.map(([k, n]) => `<button data-p="${k}" aria-pressed="${k === part}">${n}</button>`).join('')}</div><div class="slide ${col ? 'sw' : 'chips'}">${col ? PAL.map(p => `<button data-c="${p}" aria-pressed="${st.c[+part[1]] === p}" aria-label="${p}" style="background:${p}"></button>`).join('') : STUFF[part].map((_, i) => `<button data-i="${i}" class="${S.own[part].includes(i) ? '' : 'off'}" aria-pressed="${(trial && trial.k === part ? trial.i : st[part]) === i}">${nameOf(part, i)}</button>`).join('')}</div><p id="note">${trial ? 'Just trying it on. Win it from a drip box.' : col ? 'All colours are free.' : `Collected ${ownN()} of ${allN}. Drip boxes only drop from playing.`}</p>`; [...I.querySelectorAll('.slide')].forEach((e, i) => e.scrollLeft = keep[i] || 0); }
  if (tab === 'gun') I.innerHTML = `<h2>${g.name}</h2><p>${g.text}</p><div class="bars">${['Damage', 'Speed', 'Range'].map(n => `<span>${n}</span>`).join('')}${g.stat.map(v => `<i style="--v:${v}%"></i>`).join('')}</div><div class="slide chips">${PERKS.map((k, i) => `<button data-k="${i}" aria-pressed="${i === S.perk}">${k.n}</button>`).join('')}</div><p><b>Perk:</b> ${PERKS[S.perk].t}</p>`;
  if (tab === 'map') { const M = MODES.find(q => q.id === S.mode); I.innerHTML = `<h2>${M.id === 'twist' ? 'Today: ' : ''}${M.n}</h2><p>${M.t}</p><div class="slide chips">${MODES.map(q => `<button data-m="${q.id}" aria-pressed="${q.id === S.mode}">${q.id === 'twist' ? 'Today: ' : ''}${q.n}</button>`).join('')}</div><p id="mapN"></p>`; if (prevI < 0) prevI = S.map; preview(); const on = I.querySelector('[aria-pressed=true]'); if (on) on.parentNode.scrollLeft = on.offsetLeft - 120; } if (tab === 'gun' && sameTab) [...I.querySelectorAll('.slide')].forEach((e, i) => e.scrollLeft = wasAt[i] || 0);
  menuRig(); squad(); { const M = MODES.find(q => q.id === S.mode), e = $('matchB'), sm = document.createElement('small'); e.textContent = (M.id === 'twist' ? 'Today: ' : '') + M.n; sm.textContent = 'Random map'; e.append(sm); } document.body.style.background = c.field; job(); fitText(I); save(); showMe(); beam();
}
const job = () => {}; const playLabel = () => { const n = party ? members().length : 1; $('play').textContent = n > 1 ? (amHost() ? 'Start' : 'Waiting') : 'Drop in'; $('play').style.opacity = n > 1 && !amHost() ? 0.55 : 1; };
document.querySelectorAll('.tabs,#dock').forEach(n => n.onclick = e => { const b = e.target.closest('[data-t]'); if (b) { tab = b.dataset.t; trial = null; Snd.start(); refresh(); } }); $('doneB').onclick = () => { tab = 'home'; trial = null; danceT = 0; refresh(); };
const openSocial = async go => { socOpen = true; social(); show(); if (go && room && !party) await joinParty(rid(4)); };
const step1 = d => { Snd.start(); trial = null; if (tab === 'crew' || tab === 'style') S.crew = (S.crew + d + CREW.length) % CREW.length; if (tab === 'gun') S.gun = (S.gun + d + PRIMARY.length) % PRIMARY.length; if (tab === 'map') S.mode = MODES[(MODES.findIndex(q => q.id === S.mode) + d + MODES.length) % MODES.length].id; Snd.tick(); refresh(); };
$('prev').onclick = () => step1(-1); $('next').onclick = () => step1(1);
$('info').onclick = e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset, st = look1(S.crew); Snd.start(); if (d.p) { part = d.p; trial = null; } if (d.c) { st.c = [...st.c]; st.c[+part[1]] = d.c; } if (d.i) { const i = +d.i; if (S.own[part].includes(i)) { st[part] = i; trial = null; } else trial = { k: part, i }; danceT = part === 'dance' ? 5 : danceT; if (part === 'exit') exitT = 1; } if (d.m) S.mode = d.m; if (d.k) S.perk = +d.k; Snd.tick(); refresh(); };
let danceT = 0, exitT = 0;
// ---- drip boxes: earned only, never sold; every pull is something new until you own the lot
let got = null;
function openBox() {
  if (S.box < 1) return; Snd.start(); S.box--; const left = []; for (const k in STUFF) STUFF[k].forEach((_, i) => { if (!S.own[k].includes(i)) left.push({ k, i }); }); got = left.length ? pick(left) : null; clear(); state = 'box'; tab = 'crew'; trial = got; if (got) { S.own[got.k].push(got.i); if (got.k === 'dance') danceT = 99; } else gain(250); save(); show(); refresh(); mRig.pop = 1.6; exitT = 1; Snd.kill(3); buzz(60);
  $('openT').textContent = got ? nameOf(got.k, got.i) : '250 clout'; $('openS').textContent = got ? { hat: 'New hat', dance: 'New dance', exit: 'New exit: how people go when you knock them out' }[got.k] + `. ${ownN()} of ${allN} collected.` : 'You already own everything.'; $('wear').textContent = got ? { hat: 'Wear it', dance: 'Use this dance', exit: 'Use it' }[got.k] : 'Nice'; $('keep').hidden = !got;
}
function boxDone(use) { if (use && got) look1(S.crew)[got.k] = got.i; got = trial = null; danceT = 0; mKey = ''; if (S.box > 0) return openBox(); state = 'menu'; tab = 'home'; show(); refresh(); }
$('box').onclick = $('boxB').onclick = openBox; $('wear').onclick = () => boxDone(true); $('keep').onclick = () => boxDone(false); $('rep').onclick = endReplay;
$('setB').onclick = () => { setOpen = true; opts(); show(); };
$('play').onclick = $('again').onclick = () => go(); $('toMenu').onclick = $('quit').onclick = () => { setOpen = false; leaveMatch(); save(); clear(); state = 'menu'; tab = 'home'; Snd.hot(false); Snd.skip(); $('dead').hidden = true; show(); refresh(); };
$('deadG').onclick = e => { const g = e.target.dataset.g; if (g) { S.gun = +g; [...$('deadG').children].forEach((b, i) => b.setAttribute('aria-pressed', i === S.gun)); } };
function pause(v) { if (v && N && state === 'play') { setOpen = true; opts(); release(); show(); return; } if (v && state === 'play') { state = 'pause'; release(); opts(); } else if (!v && state === 'pause') state = 'play'; show(); }
$('pauseB').onclick = () => pause(true); $('resume').onclick = () => { Snd.start(); if (setOpen) { setOpen = false; show(); } else pause(false); }; document.addEventListener('visibilitychange', () => { if (document.hidden) { if (!N) pause(true); save(); } });
const opts = () => { $('sens').value = S.sens; $('edge').value = S.edge; $('size').value = S.size; $('bots').textContent = lvName(); $('vol').value = S.vol; $('song').textContent = Snd.names[S.song]; $('quit').hidden = state === 'menu'; $('resume').textContent = state === 'menu' ? 'Done' : 'Back in'; for (const [i, k] of [['tAuto', 'auto'], ['tSfx', 'sfx']]) $(i).setAttribute('aria-checked', S[k]); Snd.set({ vol: S.vol, sfx: S.sfx }); }; for (const [i, k] of [['tAuto', 'auto'], ['tSfx', 'sfx']]) $(i).onclick = () => { S[k] = !S[k]; opts(); resize(); save(); }; $('sens').oninput = e => { S.sens = +e.target.value; save(); }; for (const k of ['edge', 'size']) $(k).oninput = e => { S[k] = +e.target.value; resize(); save(); }; $('vol').oninput = e => { S.vol = +e.target.value; Snd.set({ vol: S.vol }); save(); }; $('song').onclick = () => { S.song = (S.song + 1) % Snd.names.length; Snd.start(); Snd.choose(S.song); opts(); save(); }; Snd.choose(S.song); $('bots').onclick = () => { S.level = (S.level + 1) % 4; opts(); save(); };
function show() { $('menu').hidden = state !== 'menu'; $('hud').hidden = !['play', 'pause'].includes(state); $('pause').hidden = state !== 'pause' && !setOpen; $('end').hidden = state !== 'end'; $('rep').hidden = state !== 'replay'; $('open').hidden = state !== 'box'; $('social').hidden = !socOpen || state !== 'menu'; if (state !== 'play' && state !== 'pause') $('dead').hidden = true; fitAll(); }

// ---- the living lobby: a sunburst in your character's colour, with bits of the game floating through it
const skyU = { a: { value: new T3.Color(CREW[S.crew].field) }, b: { value: new T3.Color(CREW[S.crew].field) }, w: { value: 1 }, t: { value: 0 }, p: { value: 0 }, c: { value: new T3.Vector2(0, 0) }, r: { value: 2 } };
{ const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); const m = new T3.Mesh(g, new T3.ShaderMaterial({ uniforms: skyU, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 u;void main(){u=position.xy;gl_Position=vec4(position.xy,1.,1.);}',
  fragmentShader: `varying vec2 u;uniform vec3 a,b;uniform float w,t,p,r;uniform vec2 c;
  void main(){vec2 q=(u-c)*vec2(r,1.);float d=length(q),an=atan(q.y,q.x);
  vec3 k=d<w*4.2?b:a;
  float ray=smoothstep(-.06,.06,sin(an*9.+t*.35+sin(d*2.2-t*.8)*.16));k*=mix(.9,1.06,ray);
  vec2 g=mat2(.8,-.6,.6,.8)*q*15.;g=fract(g)-.5;float s=clamp((d-.55)*.23+p*.05+sin(d*5.-t*1.7)*.05,0.,.42);k*=1.-.11*smoothstep(s+.05,s-.05,length(g));
  float o=abs(d-fract(t*.23)*3.4);k+=.07*smoothstep(.12,0.,o)*(1.-fract(t*.23));k+=.10*exp(-d*d*2.2)*(1.+p);
  gl_FragColor=vec4(k,1.);
  #include <colorspace_fragment>
  }` })); m.frustumCulled = false; m.renderOrder = -20; stage.add(m); }
const silM = new T3.MeshBasicMaterial({ transparent: true, opacity: 0.9 }), floats = Array.from({ length: 12 }, (_, i) => { const b = new Bld(0), k = i % 6; if (k === 0) trainer(b, '#fff', '#fff', '#fff'); if (k === 1) b.add('sq', '#fff', 1.6, 1.6, 0.4, 0, 0, 0).add('sph', '#fff', 1, 0.9, 0.44, -0.42, 0.72, 0).add('sph', '#fff', 1, 0.9, 0.44, 0.42, 0.72, 0); if (k === 2) b.add('tor', '#fff', 1.6, 1.6, 1.4, 0, 0, 0); if (k === 3) for (const a of [0, 1.05, 2.1]) b.add('sq', '#fff', 0.5, 2, 0.4, 0, 0, 0, [0, 0, a]); if (k === 4) for (const z of [-1, 1]) b.add('sph', '#fff', 1.05, 1.05, 0.5, z * 0.38, 0.3, 0).add('sq', '#fff', 0.98, 0.98, 0.46, 0, -0.08, 0, [0, 0, 0.785]); if (k === 5) b.add('sph', '#fff', 1.4, 1.4, 1.4, 0, 0, 0).add('cyl', '#fff', 0.3, 0.7, 0.3, 0.45, 0.85, 0, [0, 0, -0.6]);
  const m = b.build().children[0]; m.material = silM; m.scale.setScalar(k ? 0.42 : 0.26); m.renderOrder = -10; stage.add(m); return { m, x: ((i * 5) % 12) - 5.5, y: ((i * 7) % 12) * 0.67, v: 0.22 + (i % 5) * 0.07, r: i }; });
let wipe = CREW[S.crew].field; function lobbySky(raw, x, beat) {
  const f = CREW[S.crew].field; if (f !== wipe) { skyU.a.value.set(wipe); skyU.b.value.set(f); skyU.w.value = 0; wipe = f; } skyU.w.value = Math.min(1, skyU.w.value + raw * 2.1); const q = calm ? 0 : raw; skyU.t.value += q; skyU.p.value = calm ? 0 : Math.pow(Math.abs(Math.cos(beat)), 6); skyU.r.value = W / H; lp.set(x, 0.9, 0).project(sCam); skyU.c.value.set(lp.x, lp.y); silM.color.set(f).multiplyScalar(0.8);
  for (const o of floats) { o.y += o.v * q; if (o.y > 8) o.y -= 8; o.m.position.set(o.x + Math.sin(mt * 0.3 + o.r) * 0.4 * (calm ? 0 : 1), o.y - 3, -5.5); o.m.rotation.set(0, Math.sin(mt * 0.4 + o.r) * 0.7, mt * 0.15 * (o.r % 2 ? 1 : -1) * (calm ? 0 : 1) + o.r); }
}
// Faces in the lobby: they look about, get bored, and react when you poke them
const RX = ['happy', 'shock', 'love', 'angry', 'smug'], IDLES = ['idle', 'smug', 'idle', 'happy', 'idle', 'sad', 'idle', 'love', 'angry']; let rx = null, emN = 0;
function lobbyFace(r, n, t, dt, side, m) { const k = Math.floor(t / 3.1 + n * 1.7), gx = [0, -1, 0.9, 0, 1, -0.6][(k * 5 + n) % 6], q = t % 7 > 5 && side ? side : gx; r.face.set(m || IDLES[(k + n * 2) % IDLES.length], t, dt, q, (k % 3 - 1) * 0.5); }
function poke() { const m = (rx ? RX.indexOf(rx.m) + 1 : Math.random() * RX.length | 0) % RX.length; rx = { m: RX[m], t: 2 }; mRig.pop = 1.4; if (m !== 1 && m !== 3) danceT = Math.max(danceT, 1.9); Snd.start(); Snd.boing(); buzz(15); if (party && party.r) party.r.presence({ em: [++emN, m] }).catch(() => {}); }

// Strips and lists slide with a finger or a mouse. Done by hand because the scaled, touch-locked page stops phones doing it
{ let q = null, ate = 0; const u = $('ui'), top1 = e => q.h ? PX(e) : PY(e), put = v => { q.el[q.h ? 'scrollLeft' : 'scrollTop'] = v; };
  u.addEventListener('pointerdown', e => { const el = e.target.closest('.slide,.scr'); if (!el) return; const h = el.classList.contains('slide'); if (q) cancelAnimationFrame(q.raf); q = { el, h, id: e.pointerId, a: h ? PX(e) : PY(e), s0: h ? el.scrollLeft : el.scrollTop, v: 0, moved: false, t: performance.now() }; q.last = q.a; });
  addEventListener('pointermove', e => { if (!q || q.id !== e.pointerId) return; const at = top1(e), n = performance.now(); if (!q.moved && Math.abs(at - q.a) < 7) return; if (!q.moved) { q.moved = true; q.a = at; q.last = at; } q.v = q.v * 0.6 + (q.last - at) / US / Math.max(4, n - q.t) * 0.4; q.last = at; q.t = n; put(q.s0 + (q.a - at) / US); });
  const end = e => { if (!q || q.id !== e.pointerId) return; q.id = null; if (!q.moved) return; ate = performance.now() + 350; const me1 = q; let v = q.v, t0 = performance.now(), pos = q.h ? q.el.scrollLeft : q.el.scrollTop; if (t0 - q.t > 90) v = 0; const run = t => { const d = Math.min(40, Math.max(0, t - t0)); t0 = t; pos += v * d; v *= Math.exp(-d / 240); if (q !== me1 || Math.abs(v) < 0.02) return; put(pos); q.raf = requestAnimationFrame(run); }; q.raf = requestAnimationFrame(run); };
  addEventListener('pointerup', end); addEventListener('pointercancel', end); u.addEventListener('click', e => { if (performance.now() < ate && e.target.closest('.slide,.scr')) { e.stopPropagation(); e.preventDefault(); } }, true); }

// ---- quick chat: fixed phrases only, so there is nothing to moderate --------
const SAYS = ['Oi oi', 'On me', 'Behind you', 'Help', 'Sorry not sorry', 'Well played', 'Get the aux', 'Watch it'], bubs = Array.from({ length: 8 }, () => { const e = document.createElement('div'); e.className = 'bub'; e.hidden = true; $('nums').append(e); return e; });
$('says').innerHTML = SAYS.map((t, i) => `<button data-i="${i}">${t}</button>`).join('');
function says() { if (state !== 'play') return; shT = 0.001; $('says').hidden = !$('says').hidden; $('bC').style.visibility = $('bD').style.visibility = $('bV').style.visibility = $('says').hidden ? '' : 'hidden'; }
function pickSay(i) { $('says').hidden = true; $('bC').style.visibility = $('bD').style.visibility = $('bV').style.visibility = ''; if (!me || !SAYS[i]) return; say(me, i); if (N) N.say = [(N.say ? N.say[0] : 0) + 1, i]; Snd.tick(); }
$('bC').onclick = says; $('bV').onclick = $('viewB').onclick = flipView; viewUI(); $('says').onclick = e => { const i = e.target.dataset.i; if (i) pickSay(+i); };
function say(p, i) { p.say = { i, t: 2.6 }; }
function bubbles(dt) { G.ps.forEach((p, i) => { const e = bubs[i], q = p.say; if (!e) return; if (q && (q.t -= dt) <= 0) p.say = null; let on = !!p.say && p.alive; if (on) { pv.set(p.pos.x, p.pos.y + 2.75, p.pos.z).project(cam); on = pv.z < 1 && Math.abs(pv.x) < 0.95 && Math.abs(pv.y) < 0.95; if (on) { if (e.textContent !== SAYS[q.i]) e.textContent = SAYS[q.i]; e.style.transform = `translate(${(pv.x + 1) / 2 * UW}px,${(1 - pv.y) / 2 * UH}px) translate(-50%,-100%)`; } } if (e.hidden === on) e.hidden = !on; }); }

// ---- friends, parties and online matches --------------------------------
// The transport is one small object with presence and named rooms. Here it is the page's shared room; on our own site it becomes a WebSocket.
const ADJ = ['Spicy', 'Crispy', 'Moody', 'Dodgy', 'Golden', 'Salty', 'Fancy', 'Greasy', 'Sleepy', 'Cheeky', 'Turbo', 'Soggy'], NOUN = ['Pigeon', 'Toast', 'Kebab', 'Brolly', 'Trainer', 'Biscuit', 'Badger', 'Kettle', 'Nugget', 'Duchess', 'Pickle', 'Teabag'];
const newTag = () => pick(ADJ) + pick(NOUN) + (10 + Math.random() * 90 | 0), rid = n => Array.from({ length: n }, () => 'bcdfghjkmnpqrstvwxz'[Math.random() * 19 | 0]).join('');
if (!S.id) S.id = rid(12); if (!S.tag) S.tag = newTag();
const tagOk = x => typeof x === 'string' && x.replace(/[^A-Za-z0-9 ]/g, '').slice(0, 18) || 'Someone', num = (x, a, b, d = a) => typeof x === 'number' && isFinite(x) ? clamp(x, a, b) : d, int = (x, n) => num(x, 0, n - 1) | 0;
let room = null, roomSt = (window.claude && window.claude.use) || (/^http/.test(location.protocol) && !hosted) ? 'wait' : 'none', party = null, socOpen = false; let N = null; const seenInv = new Set();
function client() { return !!N && !N.host; }
const card = () => ({ id: S.id, n: S.tag, c: S.crew, r: rankOf(S.clout), s: state === 'menu' ? 0 : 1, p: party ? party.code : null });
const beam = () => { if (room) room.presence({ g: card() }).catch(() => {}); };
async function connect() {
  if (roomSt !== 'wait') return; try { room = window.claude && window.claude.use ? await window.claude.use('room') : P2P.room(); } catch (e) { room = null; } if (!room) { roomSt = 'none'; return social(); } roomSt = 'on'; beam();
  room.onPeers(() => { for (const p of room.peers()) { const v = p.presence && p.presence.inv; if (!p.isMe && v && v.to === S.id && !seenInv.has(v.k) && /^[a-z]{4}$/.test(v.code)) { seenInv.add(v.k); if (state === 'menu' && !(party && party.code === v.code)) toast(`${tagOk((p.presence.g || {}).n)} wants you in their party`, () => joinParty(v.code)); } } $('socN').textContent = people().length ? ` ${people().length}` : ''; if (socOpen) social(); }, () => { room = null; party = null; roomSt = 'none'; social(); });
  const inv = new URLSearchParams(location.search).get('p'); if (room.p2p && /^[a-z]{4}$/i.test(inv || '')) { history.replaceState(null, '', location.pathname); joinParty(inv.toLowerCase()); }
}
function people() { if (!room) return []; const o = new Map(); for (const p of room.peers()) { const g = p.presence && p.presence.g; if (p.isMe || !g || typeof g.id !== 'string' || g.id === S.id) continue; o.set(g.id, { id: g.id.slice(0, 20), n: tagOk(g.n), c: int(g.c, CREW.length), r: int(g.r, RANKS.length), s: g.s ? 1 : 0, p: /^[a-z]{4}$/.test(g.p) ? g.p : null }); } return [...o.values()]; }
function befriend(id, n, c) { if (!S.friends.some(f => f.id === id)) S.friends.push({ id, n: tagOk(n), c }); S.friends = S.friends.slice(-60); save(); Snd.power(); }
let toT; function toast(t, yes) { $('toastT').textContent = t; $('toast').hidden = false; $('toastY').onclick = () => { $('toast').hidden = true; yes(); }; clearTimeout(toT); toT = setTimeout(() => $('toast').hidden = true, 14000); Snd.power(); } $('toastN').onclick = () => $('toast').hidden = true;
function invite(id) { const v = { to: id, code: party.code, k: rid(8) }; room.presence({ inv: v }).catch(() => {}); setTimeout(() => room && room.presence({ inv: null }).catch(() => {}), 12000); }
// Party: whoever has been in it longest is the host
const members = () => { if (!party || !party.r) return []; return party.r.peers().filter(p => p.presence && p.presence.m && typeof p.presence.m.id === 'string').map(p => ({ peer: p.peer, mine: p.sameTab, m: p.presence.m, pr: p.presence })).sort((a, b) => num(a.m.t, 0, 1e6) - num(b.m.t, 0, 1e6) || (a.peer < b.peer ? -1 : 1)); };
function amHost() { const l = members(); return !party || !l.length || l[0].mine; }
const showMe = () => { if (party && party.t) party.r.presence({ m: { ...mySeat(), p: 0, t: party.t } }).catch(() => {}); };
async function joinParty(code) {
  if (!room) return; leaveParty(); const P = party = { code, r: null, t: 0, vs: false, last: null, msg: 'Joining' }; social(); try { P.r = await room.join('v6-' + code); } catch (e) { if (party === P) party = null; P.msg = ''; social('That party could not be opened. Try again.'); return; } if (party !== P) return P.r.leave();
  P.r.onPeers(partyNews, () => { if (party === P) { party = null; social(); refresh(); } }); await new Promise(q => setTimeout(q, 900)); if (party !== P) return; const l = members(); for (const x of l) if (x.pr.st) P.last = x.pr.st.k; P.t = l.length ? num(l[l.length - 1].m.t, 0, 1e6) + 1 : 1; showMe(); beam(); social(); if (state === 'menu') refresh();
}
function leaveParty() { if (!party) return; const r0 = party.r; party = null; if (r0) r0.leave().catch(() => {}); beam(); social(); if (state === 'menu') refresh(); }
let crowd = '', crowdN = 0; function partyNews() {
  if (!party) return; const l = members(), h = l[0], st = h && h.pr.st; { const sig = JSON.stringify(l.map(x => [x.peer, x.m.n, x.m.c, x.m.cl, x.m.h])); if (sig !== crowd) { if (l.length > crowdN && state === 'menu') Snd.power(); crowdN = l.length; crowd = sig; social(); squad(); playLabel(); } l.filter(x => !x.mine).slice(0, 3).forEach((x, i) => { const e = x.pr.em, q = mates[i]; if (q && Array.isArray(e) && e[0] !== q.em) { if (q.em !== undefined || e[0] > 0) q.rx = { m: RX[int(e[1], RX.length)], t: 2 }; q.em = e[0]; } }); }
  if (!h || h.mine || !st || st.k === party.last || !Array.isArray(st.seats) || !party.t) return; party.last = st.k; const my = l.find(x => x.mine); if (!my) return;
  const seats = st.seats.slice(0, 8).map(q => ({ p: typeof q.p === 'string' ? q.p : '', id: typeof q.id === 'string' ? q.id.slice(0, 20) : '', n: q.p ? tagOk(q.n) : String(q.n).slice(0, 14), c: int(q.c, CREW.length), cl: [0, 1, 2].map(i => /^#[0-9a-f]{6}$/i.test((q.cl || [])[i]) ? q.cl[i] : ['#ffffff', '#1f7bff', '#ffc21a'][i]), h: int(q.h, HATS.length), g: int(q.g, PRIMARY.length), x: int(q.x, EXITS.length), d: int(q.d, DANCES.length) })), mine = seats.findIndex(q => q.p === my.peer);
  if (mine < 0 || (seats.length !== 8 && seats.length !== 6)) return; N = netNew(String(st.k), false, h.peer); start({ map: int(st.map, MAPS.length), mode: MODES.some(m => m.id === st.mode) ? st.mode : 'team', tw: int(st.tw, TWISTS.length), seats, mine }); beam();
}
const netNew = (k, host, peer) => ({ k, host, peer, r: party.r, q: 0, out: 0, wait: 0, hits: [], hid: 0, evs: [], eid: 0, seen: 0, drop: 0, say: null, said: {}, gone: {}, sk: null, skQ: 0, skSeen: 0, mySk: null });
function go() {
  const l = members(); if (party && l.length > 1 && !amHost()) { toast(`${tagOk(l[0].m.n)} starts the match`, () => {}); return; } if (!party || l.length < 2) { N = null; start(); beam(); return; }
  const hs = l.map(x => ({ p: x.peer, id: String(x.m.id).slice(0, 20), n: tagOk(x.m.n), c: int(x.m.c, CREW.length), cl: Array.isArray(x.m.cl) ? x.m.cl.slice(0, 3) : CREW[0].skins[0], h: int(x.m.h, HATS.length), g: int(x.m.g, PRIMARY.length), x: int(x.m.x, EXITS.length), d: int(x.m.d, DANCES.length) })), seats = makeSeats(S.mode, hs, party.vs), k = rid(8), mine = seats.findIndex(q => q.p === l[0].peer);
  const st = { k, map: nextMap(), mode: S.mode, tw: TWISTS.indexOf(TW), seats }; party.last = k; N = netNew(k, true, l[0].peer); party.r.presence({ st, w: null, s: null }).catch(() => {}); start({ ...st, mine }); beam();
}
function leaveMatch() { if (N) { N.r.presence({ s: null, w: null, st: null }).catch(() => {}); N = null; } setTimeout(beam, 50); }
function lostHost() { N = null; if (party) party.r.presence({ s: null }).catch(() => {}); clear(); state = 'menu'; Snd.hot(false); show(); refresh(); toast('The host left, so that match is over', () => {}); }
const f2 = x => Math.round(x * 100) / 100, flags = p => (p.ground ? 1 : 0) | (p.slide > 0 ? 2 : 0) | (p.dance > 0 ? 4 : 0) | (p.cur ? 8 : 0) | (p.rel > 0 ? 16 : 0) | (p.glide > 0 ? 32 : 0) | (p.fast > 0 ? 64 : 0) | (p.aura > 0 ? 128 : 0) | (p.slow > 0 ? 256 : 0) | (p.prot > 0 ? 512 : 0) | (p.dropIn ? 1024 : 0);
const body = p => [f2(p.pos.x), f2(p.pos.y), f2(p.pos.z), f2(p.yaw), f2(p.pitch), f2(p.vel.x), f2(p.vel.y), f2(p.vel.z), flags(p)];
function wear(p, g) { if (p.gun === g || (fixed())) return; p.gun = g; const v = p.rig.root.visible; setGuns(p); p.rig.root.visible = v; }
function heard(p, a) { // a = body array from another phone
  const v = i => num(a[i], -200, 200, 0), F = num(a[8], 0, 4095, 0); p.nt = { x: num(a[0], -30, 30, 0), y: num(a[1], 0, 40, 0), z: num(a[2], -30, 30, 0), yaw: v(3), pit: num(a[4], -1.4, 1.4, 0), vx: num(a[5], -40, 40, 0), vy: num(a[6], -40, 40, 0), vz: num(a[7], -40, 40, 0), g: !!(F & 1), age: 0 };
  p.slide = F & 2 ? 0.25 : 0; p.dance = F & 4 ? 0.4 : 0; const c = F & 8 ? 1 : 0; if (c !== p.cur) { p.cur = c; p.rig.hold(c); } p.rel = F & 16 ? 0.3 : 0; p.fast = F & 64 ? 0.3 : 0; return F;
}
function netMove(p, dt) {
  const t = p.nt; if (!t) return; t.age += dt; const a = Math.min(t.age, 0.2), x = t.x + t.vx * a, z = t.z + t.vz * a, y = t.g ? t.y : Math.max(0, t.y + t.vy * a), far = Math.hypot(x - p.pos.x, z - p.pos.z) > 4.5 || Math.abs(y - p.pos.y) > 6, k = far ? 1 : 1 - Math.exp(-dt * 15);
  p.pos.x += (x - p.pos.x) * k; p.pos.y += (y - p.pos.y) * k; p.pos.z += (z - p.pos.z) * k; p.vel.x += (t.vx - p.vel.x) * k; p.vel.y = t.g ? 0 : t.vy; p.vel.z += (t.vz - p.vel.z) * k; p.yaw = wrap(p.yaw + wrap(t.yaw - p.yaw) * (1 - Math.exp(-dt * 18))); p.pitch += (t.pit - p.pitch) * k; if (t.g && !p.ground) p.land = 0.5; p.ground = t.g;
  if (p.aura > 0 && Math.random() < dt * 24) bit(p.pos.x + rand(-0.5, 0.5), p.pos.y + rand(0, 1.6), p.pos.z + rand(-0.5, 0.5), 0, 2.4, 0, '#ffe100', 0.13, 0.5, 0);
}
function shots(p, n) { const d = clamp(num(n, 0, 1e6) - (p.shN || 0), 0, 4); if ((p.shN || 0) > n) p.shN = n; for (let i = 0; i < d; i++) ghostShot(p); p.shN = num(n, 0, 1e6); }
function netTick(raw) {
  if (!N || !G) return; const ps = N.r.peers(), get = id => { const q = ps.find(x => x.peer === id); return q && q.presence; };
  for (const p of G.ps) if (p.peer && p !== me) { const pr = get(p.peer), y = pr && pr.s && pr.s.k === N.k && pr.s.sy || pr && pr.w && pr.w.k === N.k && pr.w.sy; if (Array.isArray(y) && y[0] !== N.said[p.i]) { N.said[p.i] = y[0]; say(p, int(y[1], SAYS.length)); } }
  if (N.host) { for (const p of G.ps) if (p.net) hostRead(p, get(p.peer), raw); } else {
    const pr = get(N.peer), w = pr && pr.w; if (w && w.k === N.k) { if (w.q !== N.wq) { N.wq = w.q; N.wait = 0; clientRead(w); if (!N || !G) return; } else N.wait += raw; } else N.wait += raw; if (N.wait > 6 && state === 'play') return lostHost();
  }
  if ((N.out += raw) < 0.062) return; N.out = 0; N.q++;
  if (N.host) N.r.presence({ w: { k: N.k, q: N.q, t: f2(G.t), sc: G.score.map(f2), ov: G.over ? 1 : 0, b: map.bus ? [f2(map.bus.t), map.bus.on ? 1 : 0, map.bus.dir, f2(map.bus.x)] : 0, d: G.drop ? 1 : 0, tg: G.drip ? G.tags.map(t => [t.id, t.x, t.y, t.z, t.team]) : 0, ev: N.evs, sk: N.sk, sy: N.say, ps: G.over && G.last ? G.ps.map(p => [...body(p), 0, 0, 0, p.kills, p.deaths, p.sh, p.abN, p.gun, -1]) : G.ps.map(p => [...body(p), Math.ceil(p.hp), Math.ceil(p.arm), p.alive ? p.life : -p.life, p.kills, p.deaths, p.sh, p.abN, p.gun, p.lastBy ? p.lastBy.i : -1]) } }).catch(() => {});
  else if (state === 'play') N.r.presence({ s: { k: N.k, q: N.q, p: body(me), lf: me.life, sh: me.sh, ab: me.abN, g: S.gun, h: N.hits, sy: N.say, sk: N.mySk } }).catch(() => {});
}
const okPts = a => (Array.isArray(a) ? a : []).slice(0, 4).filter(Array.isArray).map(v => [num(v[0], -30, 30, 0), num(v[1], -30, 30, 0)]);
function hostRead(p, pr, raw) {
  const s0 = pr && pr.s; if (state !== 'play') return; if (!s0 || s0.k !== N.k) { N.gone[p.i] = (N.gone[p.i] || 0) + raw; if (N.gone[p.i] > (pr ? 9 : 4)) { p.net = false; p.bot = true; p.peer = ''; p.dropIn = false; feed(null, p, 'Left'); } return; }
  N.gone[p.i] = 0; if (s0.q === p.nq) return; p.nq = s0.q; if (p.alive && s0.lf === p.life && Array.isArray(s0.p)) { const F = heard(p, s0.p); if (p.dropIn && !(F & 1024)) { p.dropIn = false; if (p.prot > 0) p.prot = 2.2; } if (num(s0.sh, 0, 1e6) !== (p.shN || 0)) { p.prot = 0; p.sh = num(s0.sh, 0, 1e6); } shots(p, s0.sh); if (num(s0.ab, 0, 1e6) > p.abN) { const n = s0.ab; p.ab = 0; ability(p); p.abN = n; } } else if (!p.alive) wear(p, int(s0.g, PRIMARY.length));
  if (Array.isArray(s0.sk) && s0.sk[0] !== p.skS) { p.skS = s0.sk[0]; const pt = okPts(s0.sk[1]); strike(p, pt, true); N.sk = [++N.skQ, p.i, pt]; }
  if (Array.isArray(s0.h)) for (const h of s0.h.slice(-14)) { const id = num(h[0], 0, 1e6); if (id <= (p.hitN || 0)) continue; p.hitN = id; const q = G.ps[int(h[1], G.ps.length)]; if (q && enemy(p, q)) hurt(q, p, num(h[2], 0, 160), !!h[3]); }
}
function clientRead(w) {
  G.t = num(w.t, -5, 200, G.t); if (map.bus && Array.isArray(w.b)) { const B = map.bus; if (w.b[1]) { if (!B.on) { B.dir = -Math.sign(w.b[2] || 1); B.t = 0; } else B.x += (num(w.b[3], -60, 60) - B.x) * 0.3; } else if (!B.on) { B.t = num(w.b[0], 0.05, 30, 9); if (B.t > 2) B.warn = false; } } N.drop = w.d ? 1 : 0;
  if (G.drip && Array.isArray(w.tg)) { const L = w.tg.slice(0, 16).filter(Array.isArray), ids = L.map(t => num(t[0], 0, 1e6)); for (const t of [...G.tags]) if (!ids.includes(t.id)) endTag(t, Math.hypot(me.pos.x - t.x, me.pos.z - t.z) < 1.9 && me.alive ? me : G.ps.find(p => p !== me)); L.forEach((t, i) => { if (!G.tags.some(q => q.id === ids[i])) addTag(ids[i], num(t[1], -30, 30, 0), num(t[2], 0, 14, 0), num(t[3], -30, 30, 0), t[4] ? 1 : 0); }); }
  if (Array.isArray(w.ev)) for (const e of w.ev) { const id = num(e[0], 0, 1e6); if (id <= N.seen) continue; N.seen = id; const p = G.ps[int(e[1], G.ps.length)], by = e[2] >= 0 ? G.ps[int(e[2], G.ps.length)] : null; if (p.alive) { ko(p, by, !!e[3], HOWS.includes(e[4]) ? e[4] : ''); p.rag.v.set(num(e[5], -40, 40, 0), num(e[6], -40, 40, 8), num(e[7], -40, 40, 0)); } }
  if (Array.isArray(w.sk) && num(w.sk[0], 0, 1e6) > N.skSeen) { N.skSeen = w.sk[0]; const b = G.ps[int(w.sk[1], G.ps.length)]; if (b !== me) strike(b, okPts(w.sk[2]), true); }
  if (Array.isArray(w.ps)) w.ps.slice(0, G.ps.length).forEach((a, i) => {
    const p = G.ps[i], F = num(a[8], 0, 4095, 0), life = num(a[11], -1e5, 1e5, 0), hp = num(a[9], 0, 100, 0), arm = num(a[10], 0, 100, 0); p.kills = num(a[12], 0, 999); p.deaths = num(a[13], 0, 999);
    if (life > 0 && life !== p.life) { if (p !== me) wear(p, int(a[16], GUNS.length)); else if (p.gun !== S.gun) wear(p, S.gun); const keep = p === me ? S.gun : 0; spawn(p); p.life = life; p.pos.set(num(a[0], -30, 30, 0), num(a[1], 0, 14, 13), num(a[2], -30, 30, 0)); p.dropIn = !!(F & 1024); if (p === me) { $('dead').hidden = true; N.hp = 100; p.yaw = num(a[3], -4, 4, p.yaw); } }
    if (life <= 0 || !p.alive) return; if (p === me) { if (hp + arm < (N.hp || 100) - 0.5) { p.lastHurt = now; ouch(p, G.ps[int(a[17], G.ps.length)]); } N.hp = hp + arm; p.hp = hp; p.arm = arm; if (F & 256) p.slow = Math.max(p.slow, 0.3); if (F & 128) { if (p.aura <= 0) { count('aura'); Snd.power(); shout('Gone gold', 'Double damage', 1.4); } p.aura = 0.6; } return; }
    p.hp = hp; heard(p, a); p.prot = F & 512 ? 0.3 : 0; p.aura = F & 128 ? 0.6 : 0; p.dropIn = !!(F & 1024); shots(p, a[14]); if (num(a[15], 0, 1e6) > p.abN) { p.ab = 0; const d = p.dropIn; p.dropIn = false; ability(p); p.dropIn = d; p.abN = a[15]; }
  });
  if (Array.isArray(w.sc)) G.score = [num(w.sc[0], 0, 999), num(w.sc[1], 0, 999)]; if (w.ov && !G.over && state === 'play') finish();
}
// Friends screen
function social(msg) {
  $('socN').textContent = people().length ? ` ${people().length}` : ''; $('myName').textContent = S.tag; const on = people(), l = members(); $('socS').textContent = msg || (roomSt === 'on' ? (on.length ? `${on.length} other ${on.length > 1 ? 'players' : 'player'} here right now.` : (room.p2p ? 'Start a party, then send your mates the link.' : 'You are online. Nobody else is here yet.')) : roomSt === 'wait' ? 'Connecting' : 'Online is off in this view, so matches are against bots.'); const off = roomSt !== 'on';
  $('joinR').hidden = off || !!party; $('partyB').hidden = off; $('linkR').hidden = !(party && room && room.p2p); $('partyB').textContent = party ? 'Leave party' : 'Start a party'; const P = $('partyL'); P.textContent = '';
  if (party) { const h = document.createElement('div'); h.className = 'who'; const t = document.createElement('span'); t.textContent = `Party code: ${party.code.toUpperCase()}`; h.append(t); if (l.length && amHost()) { const b = document.createElement('button'); b.textContent = party.vs ? 'Against each other' : 'Same team'; b.onclick = () => { party.vs = !party.vs; social(); }; h.append(b); } P.append(h); l.slice(0, 8).forEach((x, i) => { const t2 = document.createElement('p'); t2.style.fontWeight = 700; t2.textContent = tagOk(x.m.n) + (x.mine ? ' (you)' : '') + (i ? '' : ', host'); P.append(t2); }); }
  const box = $('people'); box.textContent = ''; const head = t => { const p = document.createElement('p'); p.style.cssText = 'font-weight:700;color:#6d625b;font-size:calc(14px*var(--f));margin-top:4px'; p.textContent = t; box.append(p); };
  const row = (n, sub, live, bs) => { const d = document.createElement('div'); d.className = 'who'; const i = document.createElement('i'); if (live) i.className = 'o'; const s0 = document.createElement('span'), m = document.createElement('small'); m.textContent = ' ' + sub; s0.append(n, m); d.append(i, s0); for (const [t, f, b] of bs) { const e = document.createElement('button'); e.textContent = t; if (b) e.className = 'b'; e.onclick = () => { f(e); }; d.append(e); } box.append(d); };
  const acts = q => { const a = []; if (!S.friends.some(f => f.id === q.id)) a.push(['Add', () => { befriend(q.id, q.n, q.c); social(); }]); if (q.p && !(party && party.code === q.p)) a.push(['Join', () => joinParty(q.p), 1]); else if (!q.s && !(party && party.code === q.p)) a.push(['Invite', async e => { e.textContent = 'Sent'; if (!party) await joinParty(rid(4)); if (party) invite(q.id); }, 1]); return a; };
  const fr = S.friends.map(f => ({ f, q: on.find(x => x.id === f.id) })), ot = on.filter(q => !S.friends.some(f => f.id === q.id));
  head('Your friends'); if (!fr.length) row('Nobody yet', 'add people after a match', 0, []); fr.sort((a, b) => !!b.q - !!a.q).forEach(({ f, q }) => q ? row(q.n, q.s ? 'in a match' : RANKS[q.r], 1, acts(q)) : row(f.n, 'offline', 0, [['Remove', () => { S.friends = S.friends.filter(x => x !== f); save(); social(); }]]));
  if (ot.length) { head('Here now'); ot.slice(0, 40).forEach(q => row(q.n, q.s ? 'in a match' : RANKS[q.r], 1, acts(q))); }
}
$('socB').onclick = () => { socOpen = true; social(); show(); }; $('socX').onclick = () => { socOpen = false; show(); refresh(); }; $('reroll').onclick = () => { S.tag = newTag(); save(); beam(); showMe(); social(); };
$('linkB').onclick = async () => { const u = `${location.origin}${location.pathname}?p=${party.code}`; try { if (navigator.share && thumbs) await navigator.share({ title: 'No Manners', text: 'Get in my squad', url: u }); else { await navigator.clipboard.writeText(u); $('linkB').textContent = 'Copied'; setTimeout(() => $('linkB').textContent = 'Copy invite link', 1500); } } catch (e) { if (e.name !== 'AbortError') $('socS').textContent = u; } };
$('partyB').onclick = () => party ? leaveParty() : joinParty(rid(4)); $('joinB').onclick = () => { const c = $('code').value.trim().toLowerCase(); /^[a-z]{4}$/.test(c) ? joinParty(c) : social('A party code is four letters.'); };

// ---- loop ---------------------------------------------------------------
let prev = 0, slow = 0, mt = 0;
function frame(t) {
  requestAnimationFrame(frame); const raw = Math.min(0.1, (t - prev) / 1000 || 0.016); prev = t; tickAll(raw);
  // drop resolution if the phone is struggling
  if (state === 'play') { slow = raw > 0.026 ? slow + raw : Math.max(0, slow - raw * 0.5); if (slow > 1.2 && ratio > 1) { ratio = Math.max(1, ratio - 0.35); R.setPixelRatio(ratio); resize(); slow = 0; } }
}
let hv = 1, al = 0; const lp = new V3(), alone = () => ffa(S.mode) && !mates.some(Boolean), slotX = i => i ? SLOT[i] : SLOT[0] * (1 - al);
function labels() { // names sit on the podium fronts, invite buttons float over the empty ones
  sCam.updateMatrixWorld(); for (let i = 0; i < 4; i++) { const at = y => { lp.set(slotX(i), y, 0).project(sCam); const u = (lp.x + 1) / 2 * UW; lp.set(slotX(i), y, 0.85).project(sCam); return [u, (1 - lp.y) / 2 * UH]; }; const [x, y] = at(-0.2), full = i === 0 || mates[i - 1]; tags[i].hidden = !full; if (full) tags[i].style.transform = `translate(${x - 56}px,${y}px) translateY(-50%)`; if (i) { const e = invs[i - 1], [u, v] = at(0.72); e.hidden = !!full || al > 0.02; if (!full) e.style.transform = `translate(${u - 43}px,${v - 35}px)`; } }
}
function tickAll(raw) {
  mt += raw; netTick(raw); const beat = Snd.beat() * Math.PI;
  if (state === 'box' || (state === 'menu' && tab !== 'map')) {
    const home = state === 'menu' && tab === 'home', st = look1(S.crew), to = home ? 1 : 0; if (spin.id === null) spin.a += ((home ? 0.12 : 0.35) - spin.a) * Math.min(1, raw * 1.5); if (danceT > 0) danceT -= raw; const full = danceT > 0; hv += (to - hv) * (calm ? 1 : 1 - Math.exp(-raw * 9)); const lone = alone(); al += ((lone ? 1 : 0) - al) * (calm ? 1 : 1 - Math.exp(-raw * 9)); if (al < 0.01) al = 0; let tr = 0; if (rx && (rx.t -= raw) <= 0) rx = null;
    if (full) tr = groove(mRig, beat, trial && trial.k === 'dance' ? trial.i : st.dance, true); else stand(mRig, S.crew, tab === 'gun' && state !== 'box', mt); if (full) mRig.guns[0].visible = false; lobbyFace(mRig, S.crew, mt, raw, 0, state === 'box' ? 'love' : rx ? rx.m : full ? 'happy' : null); mRig.pop = Math.max(0, mRig.pop - raw * 5); const k = Math.min(1, mRig.pop) * 0.16; mRig.root.position.x = pods[0].position.x = slotX(0) * hv; mRig.root.rotation.y = spin.a + tr + (tab === 'gun' ? 0.9 : 0); mRig.root.scale.set(1 + k, 1 - k, 1 + k);
    for (let i = 1; i < 4; i++) { pods[i].visible = hv > 0.5 && al < 0.5; pods[i].position.x = SLOT[i]; const q = mates[i - 1]; if (q) { q.rig.root.visible = hv > 0.5; q.rig.root.position.x = SLOT[i]; q.rig.root.rotation.y = -SLOT[i] * 0.09; if (q.rx && (q.rx.t -= raw) <= 0) q.rx = null; if (q.rx && q.rx.m !== 'shock' && q.rx.m !== 'angry') groove(q.rig, beat, q.c % DANCES.length, true); else stand(q.rig, q.c + i, false, mt + i); lobbyFace(q.rig, q.c + i, mt + i, raw, SLOT[i] > 0 ? -1 : 1, q.rx && q.rx.m); } }
    if (exitT > 0) { exitT = 0; const ex = EXITS[trial && trial.k === 'exit' ? trial.i : st.exit]; for (let i = 0; i < 60; i++) { const a = Math.random() * 6.28, u = Math.random() * 4; bit(rand(-0.5, 0.5), 1.4, 0.6, Math.cos(a) * u, rand(2, 7), Math.sin(a) * u, pick(ex.c), 0.15, rand(1, 2), ex.g || 9); } }
    stage.add(bits.m); fx(raw); const d = (tab === 'gun' ? 6.1 : 7.1) * (1 - hv) + (Math.max(8.75, 14 * H / W) * (1 - al) + 6.6 * al) * hv; sCam.position.set(0, 1.5, d); sCam.lookAt(0, 1.02 * (1 - hv) + 0.83 * hv, 0); sCam.setViewOffset(W, H, stageX * (1 - hv), 0, W, H); sCam.updateProjectionMatrix(); sCam.updateMatrixWorld(); lobbySky(raw, mRig.root.position.x, beat); if (home) labels(); R.render(stage, sCam); scene.add(bits.m); return;
  }
  if (map) for (const f of map.tick) f(state === 'pause' ? 0 : raw, mt);
  if (map && G && state !== 'pause') map.sync(clock()); else if (map && state === 'menu') map.sync(mt);
  if (state === 'menu') { if ((prevT += raw) > 6.5 && !testing) { prevI = (prevI + 1 + (Math.random() * 3 | 0)) % MAPS.length; preview(); } const a = mt * 0.16; cam.fov = 50; cam.position.set(Math.sin(a) * 27, 21, Math.cos(a) * 29); cam.lookAt(0, 0, 0); cam.setViewOffset(W, H, stageX, 0, W, H); cam.updateProjectionMatrix(); R.render(scene, cam); cam.clearViewOffset(); return; }
  if (state === 'replay') { replayTick(raw); R.render(scene, cam); return; }
  if (ring) { ring.g.rotation.y += raw * 0.4; ring.box.position.y = ring.y + Math.abs(Math.sin(beat)) * 0.4; const q = 1 + 0.07 * Math.abs(Math.sin(beat)); ring.box.scale.set(q, 2 - q, q); }
  if (state === 'play') { glide(raw); let left = raw; if (G.slowmo > 0) { G.slowmo -= raw; left *= 0.25; } fx(left); while (left > 1e-5 && state === 'play') { const s = Math.min(1 / 60, left); sim(s); left -= s; } if (state !== 'play') return; hud(); hudFx(raw); for (const p of G.ps) draw(p, G.slowmo > 0 ? raw * 0.25 : raw); }
  else if (state === 'end') { fx(raw); const a = mt * 0.16; cam.fov = 60; cam.position.set(Math.sin(a) * 26, 18, Math.cos(a) * 28); cam.lookAt(0, 0, 0); cam.updateProjectionMatrix(); for (const p of G.ps) p.rig.root.visible = false; R.render(scene, cam); return; }
  if (state === 'play' && killcam(raw)) return; if (state === 'play') { camera(raw); hemi.intensity = 1.7 * (1 - dark * 0.86) * (1 + 0.4 * (cd.in || 0)); } R.render(scene, cam); if (state === 'play') eyes(raw);
}
opts(); const fonts = document.fonts ? Promise.race([document.fonts.load('40px "Dela Gothic One"', 'NO MANNERS'), new Promise(r => setTimeout(r, 1800))]).catch(() => {}) : Promise.resolve();
fonts.then(() => { resize(); refresh(); loadMap(S.map); $('load').remove(); show(); connect(); if (location.hash === '#test') window.__t = { S, GUNS, get G() { return G; }, get me() { return me; }, get map() { return map; }, get state() { return state; }, start, tickAll, sim, refresh, setTab(t) { tab = t; refresh(); }, R, spawn, strike, targets, nosey, hurt, ability, fire, loadMap, openBox, boxDone, endReplay, dance, finish, get now() { return now; }, kill() { hurt(me, G.ps[1], 500, false); }, scene, stage, cam, resize, joinParty, go, social, members, pickSay, get N() { return N; }, get party() { return party; }, soc() { socOpen = true; social(); show(); }, setHome() { tab = 'home'; hv = 1; al = alone() ? 1 : 0; refresh(); }, poke, preview(i) { prevI = i; preview(); }, MODES, MAPS, dim, get dark() { return dark; }, nextMap, get rx() { return rx; }, flipView, reach, get cd() { return cd; }, get vm() { return vm; }, get mates() { return mates; }, S0: S, setPart(p) { part = p; refresh(); } }; else requestAnimationFrame(frame); });
}
