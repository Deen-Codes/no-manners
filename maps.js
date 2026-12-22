// Maps 1 to 3 and the kit every map is built from. Every solid thing is an axis-aligned box, so physics, bullets and bot paths all read one list.
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T3.CanvasTexture(c); t.colorSpace = T3.SRGBColorSpace; t.anisotropy = 4; return t; }

class GameMap {
  constructor(def) {
    this.def = def; this.hx = def.hx; this.hz = def.hz; this.boxes = []; this.pads = []; this.tick = []; this.syncs = []; this.belts = []; this.lifts = []; this.teles = []; this.hobs = []; this.doors = []; this.group = new T3.Group(); this.b = new Bld(0.035);
    // ground
    const t = canvasTex(1024, Math.round(1024 * def.hz / def.hx), (g, w, h) => def.ground(g, w, h, w / (def.hx * 2)));
    const gm = new T3.Mesh(new T3.PlaneGeometry(def.hx * 2, def.hz * 2), new T3.MeshToonMaterial({ map: t, gradientMap: GRAD }));
    gm.rotation.x = -Math.PI / 2; gm.receiveShadow = true; this.group.add(gm);
    // sky dome
    const sg = new T3.SphereGeometry(170, 24, 12), sp = sg.attributes.position, cols = [], a = new T3.Color(def.sky[0]), z = new T3.Color(def.sky[1]), c = new T3.Color();
    for (let i = 0; i < sp.count; i++) { const k = Math.max(0, Math.min(1, sp.getY(i) / 100 + 0.05)); c.lerpColors(z, a, k); cols.push(c.r, c.g, c.b); }
    sg.setAttribute('color', new T3.Float32BufferAttribute(cols, 3));
    this.skyMat = new T3.MeshBasicMaterial({ vertexColors: true, side: T3.BackSide, fog: false, depthWrite: false }); this.group.add(new T3.Mesh(sg, this.skyMat));
    // nobody leaves
    const { hx, hz } = def; for (const [x, z2, w, d] of [[hx + 1, 0, 2, hz * 2 + 4], [-hx - 1, 0, 2, hz * 2 + 4], [0, hz + 1, hx * 2 + 4, 2], [0, -hz - 1, hx * 2 + 4, 2]]) this.solid(x, 0, z2, w, 40, d);
    def.build(this);
    const m = this.b.build(); m.children[0].castShadow = m.children[0].receiveShadow = true; this.group.add(m);
    this.grid();
  }
  solid(x, y, z, w, h, d) { const s = { x0: x - w / 2, x1: x + w / 2, y0: y, y1: y + h, z0: z - d / 2, z1: z + d / 2 }; this.boxes.push(s); return s; }
  // y is the bottom of the box
  box(x, y, z, w, h, d, col, type = 'box') { this.solid(x, y, z, w, h, d); this.b.add(type, col, w, h, d, x, y + h / 2, z); }
  deco(type, col, w, h, d, x, y, z, r, line) { this.b.add(type, col, w, h, d, x, y, z, r, line); }
  sym(f) { f(1); f(-1); }
  stairs(x, z, dx, dz, n, w, col, col2 = col) { for (let i = 0; i < n; i++) this.box(x + dx * i * 0.8, 0, z + dz * i * 0.8, dx ? 0.8 : w, 0.5 * (i + 1), dz ? 0.8 : w, i % 2 ? col2 : col); }
  sign(text, x, y, z, w, h, ry, bg, fg) {
    const t = canvasTex(512, Math.round(512 * h / w), (g, W, H) => {
      g.fillStyle = bg; g.fillRect(0, 0, W, H); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
      let s = H * 0.72; do { g.font = `${s}px "Dela Gothic One","Arial Black",sans-serif`; s *= 0.93; } while (g.measureText(text).width > W * 0.9); g.fillText(text, W / 2, H * 0.53);
    });
    const m = new T3.Mesh(new T3.PlaneGeometry(w, h), new T3.MeshBasicMaterial({ map: t })); m.position.set(x, y, z); m.rotation.y = ry; this.group.add(m);
    this.b.add('box', INK, ry % Math.PI ? 0.1 : w + 0.3, h + 0.3, ry % Math.PI ? w + 0.3 : 0.1, x - Math.sin(ry) * 0.08, y, z - Math.cos(ry) * 0.08, null, 0);
  }
  pad(x, z, vy, vx, vz, col) { this.pads.push({ x, z, vy, vx, vz }); this.deco('cyl', INK, 2.4, 0.14, 2.4, x, 0.07, z); this.deco('cyl', col, 2, 0.24, 2, x, 0.12, z); this.deco('cyl', '#fff', 1.1, 0.3, 1.1, x, 0.13, z, null, 0); }
  // ---- moving parts. All of them run off the match clock (T), so every phone in an online match sees the same thing at the same time
  sync(T) { for (const f of this.syncs) f(T); }
  belt(x0, x1, z0, z1, vx, vz, col = '#2b2f3a', mark = '#ffc21a') { // a floor that carries you
    const w = x1 - x0, d = z1 - z0, along = vx ? w : d, wide = vx ? d : w, t = canvasTex(128, 128, (g, W, H) => { g.fillStyle = col; g.fillRect(0, 0, W, H); g.strokeStyle = mark; g.lineWidth = 15; g.beginPath(); g.moveTo(22, 92); g.lineTo(64, 44); g.lineTo(106, 92); g.stroke(); });
    t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(Math.max(1, Math.round(wide / 3)), along / 3); const m = new T3.Mesh(new T3.PlaneGeometry(wide, along), new T3.MeshToonMaterial({ map: t, gradientMap: GRAD })); m.receiveShadow = true; m.rotation.set(-Math.PI / 2, 0, vx ? (vx > 0 ? -1 : 1) * Math.PI / 2 : vz > 0 ? Math.PI : 0); m.position.set((x0 + x1) / 2, 0.025, (z0 + z1) / 2); this.group.add(m);
    const v = Math.abs(vx || vz); this.syncs.push(T => { t.offset.y = -((T * v / 3) % 1); }); this.belts.push({ x0, x1, z0, z1, vx, vz }); for (const k of [-1, 1]) this.deco('box', '#c9d2dc', vx ? w : 0.16, 0.14, vx ? 0.16 : d, (x0 + x1) / 2 + (vx ? 0 : k * w / 2), 0.07, (z0 + z1) / 2 + (vx ? k * d / 2 : 0));
  }
  lift(x, z, r, top, col) { this.lifts.push({ x, z, r, top }); this.deco('cyl', '#17120f', r * 2.2, 0.16, r * 2.2, x, 0.08, z); this.deco('cyl', col, r * 1.9, 0.2, r * 1.9, x, 0.1, z, null, 0); const b = new Bld(0.02); for (let i = 0; i < 4; i++) b.add('sq', '#fff', r * 1.7, 0.06, 0.34, 0, 0, 0, [0.35, i * 0.785, 0]); const f = b.build(); f.position.set(x, 0.3, z); this.group.add(f); this.syncs.push(T => { f.rotation.y = T * 9; }); }
  prop(fn, line = 0.035) { const b = new Bld(line); fn(b); const g = b.build(); this.group.add(g); return g; }
  fence(col, trim, h) { const { hx, hz } = this; for (const k of [-1, 1]) { this.deco('box', col, hx * 2 + 1.4, h, 0.6, 0, h / 2, (hz + 0.35) * k); this.deco('box', col, 0.6, h, hz * 2 + 1.4, (hx + 0.35) * k, h / 2, 0); this.deco('box', trim, hx * 2 + 1.6, 0.4, 0.8, 0, h, (hz + 0.35) * k); this.deco('box', trim, 0.8, 0.4, hz * 2 + 1.6, (hx + 0.35) * k, h, 0); } }
  cell(x, z) { return Math.max(0, Math.min(this.gh - 1, Math.floor(z + this.hz))) * this.gw + Math.max(0, Math.min(this.gw - 1, Math.floor(x + this.hx))); }
  dispose() { disposeTree(this.group); }
}

function checker(g, w, h, m, a, b, s) { for (let j = 0; j * s * m < h; j++) for (let i = 0; i * s * m < w; i++) { g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i * s * m, j * s * m, s * m + 1, s * m + 1); } }
const POP = ['#ff3b2f', '#1f7bff', '#ffc21a', '#ff4fa0', '#36c26e', '#fff', '#ff7a1a', '#38c9ff'];

const MAPS = [
  { id: 'soldout', name: 'Sold Out', text: 'A trainer shop on drop day.', gimmick: 'A gold pair lands in the middle. Grab it for double damage.',
    hx: 20, hz: 27, sky: ['#ff9a3c', '#ffe3a8'], fog: '#ffdb9c', sun: '#fff1d6', amb: '#ffd9b0', grav: 1, drop: true,
    ground(g, w, h, m) { checker(g, w, h, m, '#fbeedd', '#f4d9bd', 2); g.fillStyle = '#ff3b2f'; g.fillRect(w / 2 - 2 * m, 0, 4 * m, h); g.fillStyle = '#fff'; for (let y = 0; y < h; y += 3 * m) g.fillRect(w / 2 - 0.15 * m, y, 0.3 * m, 1.6 * m); g.fillStyle = '#ffc21a'; g.beginPath(); g.arc(w / 2, h / 2, 6 * m, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(w / 2, h / 2, 5.2 * m, 0, 7); g.fill(); },
    build(M) {
      const { hx, hz } = M;
      const sb = (x, y, z, w, h, d, c, lid) => { M.box(x, y, z, w, h, d, c); M.deco('box', lid, w + 0.24, h * 0.24, d + 0.24, x, y + h * 0.88 + 0.02, z); M.deco('box', '#fff', w * 0.4, h * 0.26, 0.05, x, y + h * 0.4, z + d / 2, null, 0); M.deco('box', '#fff', w * 0.4, h * 0.26, 0.05, x, y + h * 0.4, z - d / 2, null, 0); };
      M.box(0, 0, 0, 6, 0.5, 6, '#ff3b2f'); M.deco('box', '#fff', 5, 0.06, 5, 0, 0.51, 0, null, 0);
      M.sym(s => {
        sb(8 * s, 0, 7 * s, 4.4, 2.4, 3, '#1f7bff', '#fff'); sb(-8 * s, 0, 9 * s, 3.4, 2, 4.6, '#ff4fa0', '#e6ff3f'); sb(-8.4 * s, 2, 9.6 * s, 2.6, 1.7, 3, '#36c26e', '#fff');
        sb(4 * s, 0, 14.5 * s, 3, 1.3, 2, '#ffc21a', '#ff3b2f'); sb(-3.4 * s, 0, 18.5 * s, 4.4, 1.2, 1.4, '#ff7a1a', '#fff'); 
        // stockroom at the side, with a roof you can reach and a walkway to the shop upstairs
        { const h = M.house(s, { x: 15.9, z: 0, w: 7.4, d: 10, col: '#fff', trim: '#17120f', floor: '#c9b8a6', roof: '#ffc21a', doorCol: '#ff3b2f', open: [['w', -2.4, 2.4, 0, 'door'], ['w', 2.2, 2.6, 0, 'win'], ['s', -1.9, 2.3, 0, 'arch'], ['n', 1.6, 2.2, 0, 'win']], signs: [['STAFF ONLY-ISH', 'w', 0, 3.05, 5.4, 0.62, '#17120f', '#e6ff3f']] });
          M.shelf(17 * s, -0.2 * s, 0.9, 5, 2.4, '#8f7a68', s > 0 ? 1 : 3); M.shelf(19 * s, -2.6 * s, 0.8, 4, 2.4, '#8f7a68', 5); h.box(-1.2, 0, -0.4, 1.2, 1.1, 1.2, '#1f7bff'); h.box(-1.2, 1.1, -0.4, 0.9, 0.7, 0.9, '#ff4fa0'); }
        M.steps(18.3 * s, 10.2 * s, 0, -s, 2.2, '#ffc21a', '#fff'); sb(13.6 * s, 3.5, 2.6 * s, 1.4, 1, 2.4, '#ff4fa0', '#17120f');
        M.bridge(14.6 * s, -5 * s, 14.6 * s, -11.2 * s, 3.5, 2.6, '#ff7a1a', '#17120f');
        { const h = M.house(s, { x: -14.8, z: 15.4, w: 9, d: 8.4, floors: 2, cols: ['#38c9ff', '#fff'], col: '#38c9ff', trim: '#17120f', floor: '#f7e3cf', roof: '#ff3b2f', doorCol: '#ff4fa0', open: [['n', 2.4, 2.4, 0, 'door'], ['e', 1.4, 2.4, 0, 'door'], ['s', 1, 3, 0, 'win'], ['n', 0.2, 2.6, 1], ['e', -1.6, 2.4, 1, 'win'], ['e', 1.8, 2.4, 1, 'win'], ['s', 0.6, 2.6, 1, 'win']], up: [[0, 'w', -1]], signs: [['DRIP DEPT', 'e', 0, 3.1, 6.4, 0.8, '#17120f', '#e6ff3f'], ['UPSTAIRS IS BETTER', 'n', 0, 6.65, 7.4, 0.55, '#17120f', '#ff4fa0']] });
          h.box(0.4, 0, 0.4, 1, 1.05, 2.6, '#ff3b2f'); h.deco('box', '#fff', 1.1, 0.1, 2.7, 0.4, 1.1, 0.4); h.box(2.9, 0, 3, 1.8, 0.8, 0.9, '#ffc21a', 'sq'); h.box(1.6, 3.5, 0.2, 1, 1.1, 2.8, '#1f7bff'); h.box(3.4, 3.5, 3.2, 1, 2, 0.8, '#36c26e'); }
        // queue ropes
        for (let i = 0; i < 4; i++) { M.box(-2.6 * s, 0, (7 + i * 1.7) * s, 0.22, 1.05, 0.22, '#ffc21a'); if (i) M.deco('cyl', '#ff3b2f', 0.12, 1.6, 0.12, -2.6 * s, 0.85, (6.15 + i * 1.7) * s, [1.57, 0, 0]); }
        // end wall and shelves
        M.deco('box', '#ff5a3c', hx * 2 + 1, 7, 0.6, 0, 3.5, (hz + 0.3) * s); M.deco('box', '#ffc21a', 0.6, 5, hz * 2 + 1, (hx + 0.3) * s, 2.5, 0);
        for (let r = 0; r < 3; r++) {
          M.deco('box', '#fff', 0.8, 0.12, hz * 2 - 4, (hx - 0.3) * s, 1.1 + r * 1.35, 0);
          for (let i = 0; i < 17; i++) if ((i * 7 + r * 5) % 6) { const c = POP[(i * 3 + r * 5) % 8], z = -23 + i * 2.85; M.deco('sq', c, 0.5, 0.34, 1.05, (hx - 0.35) * s, 1.36 + r * 1.35, z, null, 0.025); M.deco('sq', c, 0.45, 0.6, 0.45, (hx - 0.35) * s, 1.55 + r * 1.35, z - 0.28, null, 0.025); M.deco('box', '#fff', 0.52, 0.12, 1.1, (hx - 0.35) * s, 1.22 + r * 1.35, z, null, 0); }
        }
        M.sign('SOLD OUT', 0, 4.4, (hz - 0.1) * s, 15, 3, s > 0 ? Math.PI : 0, '#17120f', '#e6ff3f');
      });
      const b = new Bld(0.04); trainer(b); const t = b.build(); t.scale.setScalar(1.5); t.position.y = 6.4; M.group.add(t); M.tick.push((dt, time) => { t.rotation.y = time * 0.6; t.rotation.z = 0.25; t.position.y = 6.4 + Math.sin(time * 1.6) * 0.3; });
    } },

  { id: 'lastbus', name: 'Last Bus', text: 'Closing time on the high street.', gimmick: 'The N99 does not stop. Get off the road when it beeps.',
    hx: 21, hz: 27, sky: ['#2a3f9e', '#ff8f6b'], fog: '#e8867a', sun: '#ffd0a0', amb: '#b9b4ff', grav: 1, bus: true,
    ground(g, w, h, m) {
      checker(g, w, h, m, '#d9c4bd', '#cfb8b1', 1.5); g.fillStyle = '#4c4660'; g.fillRect(0, h / 2 - 4.6 * m, w, 9.2 * m); g.fillStyle = '#fff'; for (let x = 0; x < w; x += 4 * m) g.fillRect(x, h / 2 - 0.12 * m, 2.2 * m, 0.24 * m);
      g.fillStyle = '#ffc21a'; for (const k of [-4.2, -3.8, 3.8, 4.2]) g.fillRect(0, h / 2 + k * m - 0.06 * m, w, 0.12 * m); g.fillStyle = '#fff'; for (let i = 0; i < 9; i++) g.fillRect(w / 2 - 2.6 * m, h / 2 - 4.4 * m + i * m, 5.2 * m, 0.55 * m);
    },
    build(M) {
      const { hx, hz } = M, B = M.b;
      const car = (x, z, c) => { M.solid(x, 0, z, 4.4, 1.05, 2); M.solid(x, 1.05, z, 2.3, 0.8, 1.7); M.deco('sq', c, 4.6, 0.95, 2.1, x, 0.75, z); M.deco('sq', '#bfe9ff', 2.5, 0.95, 1.8, x - 0.1, 1.4, z); M.deco('sq', c, 2.2, 0.16, 1.8, x - 0.1, 1.86, z); for (const i of [-1.4, 1.4]) for (const k of [-1, 1]) M.deco('cyl', '#17120f', 0.8, 0.3, 0.8, x + i, 0.4, z + k * 0.95, [1.57, 0, 0]); for (const k of [-0.65, 0.65]) M.deco('sph', '#fff6c2', 0.14, 0.3, 0.4, x + 2.28, 0.8, z + k, null, 0); };
      const stall = (x, z, a) => { M.box(x, 0, z, 4, 1.15, 1.7, '#a86a42'); for (const i of [-1.9, 1.9]) M.deco('cyl', '#fff', 0.1, 2.9, 0.1, x + i, 1.45, z - 0.7); for (let i = 0; i < 6; i++) M.deco('box', i % 2 ? '#fff' : a, 0.76, 0.1, 2.5, x - 1.9 + i * 0.76, 2.9, z, [0.2, 0, 0], 0.02); for (let i = 0; i < 10; i++) M.deco('ball', ['#ff7a1a', '#36c26e', '#ff3b2f', '#ffc21a'][i % 4], 0.44, 0.44, 0.44, x - 1.6 + (i % 5) * 0.8, 1.32, z + (i > 4 ? 0.4 : -0.3), null, 0.02); };
      const shops = [['WING COMMANDER', '#ff3b2f', '#fff'], ['NAIL SALOON', '#ff4fa0', '#fff'], ['PHONES & THAT', '#ffc21a', '#17120f'], ['BIG KEV CUTS', '#1f7bff', '#fff'], ['KEBABYLON', '#36c26e', '#fff'], ['BET YOU WONT', '#17120f', '#e6ff3f']];
      const walls = ['#c9553c', '#e8a25b', '#8f4a5e', '#d97f4a', '#5d6fb3', '#b8475a'];
      M.sym(s => {
        car(10 * s, 7.4 * s, s > 0 ? '#e6ff3f' : '#ff4fa0'); stall(-6.6 * s, 9 * s, '#ff3b2f'); stall(1.5 * s, 13 * s, '#1f7bff');
        // phone box
        M.box(4.6 * s, 0, 6.6 * s, 1.3, 2.7, 1.3, '#e02418'); M.deco('box', '#bfe9ff', 1.36, 1.7, 0.8, 4.6 * s, 1.5, 6.6 * s, null, 0); M.deco('box', '#bfe9ff', 0.8, 1.7, 1.36, 4.6 * s, 1.5, 6.6 * s, null, 0); M.deco('sph', '#e02418', 1.4, 0.5, 1.4, 4.6 * s, 2.72, 6.6 * s);
        // the pub and the kebab shop: two floors each, stairs all the way up, and a footbridge over the road between their roofs
        { const h = M.house(s, { x: 14.9, z: 14, w: 9.4, d: 9, floors: 2, cols: ['#8f4a5e', '#c9553c'], col: '#8f4a5e', trim: '#2b2740', floor: '#b57a4a', roof: '#5a4a86', doorCol: '#36c26e', open: [['n', -2, 2.4, 0, 'door'], ['n', 2, 2.6, 0, 'win'], ['w', -1.4, 2.4, 0, 'door'], ['s', -2.4, 2.4, 0, 'arch'], ['n', -2.4, 2.4, 1, 'win'], ['n', 1, 2.4, 1, 'win'], ['w', 1.6, 2.4, 1, 'win'], ['s', -1, 2.6, 1, 'win']], up: [[0, 'e', -1], [1, 'w', 1]], signs: [['THE SOGGY BADGER', 'n', 0, 3.4, 8.4, 0.8, '#17120f', '#ffc21a'], ['PUB', 'w', 2.6, 3.4, 2.6, 0.8, '#17120f', '#ffc21a']] });
          h.box(-0.4, 0, 1.6, 4, 1.15, 0.9, '#6b3f26'); h.deco('box', '#e8a25b', 4.2, 0.12, 1.1, -0.4, 1.2, 1.6); for (let i = 0; i < 3; i++) h.deco('cyl', '#ffc21a', 0.3, 0.5, 0.3, -1.4 + i, 1.5, 1.6); h.box(0.6, 0, -2.2, 1.3, 0.9, 1.3, '#6b3f26', 'cyl'); h.box(1.2, 3.5, -1.6, 2.4, 0.9, 1.4, '#2f8f5a'); }
        { const h = M.house(s, { x: -15.2, z: 14, w: 9, d: 9, floors: 2, cols: ['#fff', '#36c26e'], col: '#fff', trim: '#17120f', floor: '#ffe28a', roof: '#d97f4a', doorCol: '#ff3b2f', open: [['n', 1.8, 2.4, 0, 'door'], ['n', -1.6, 2.8, 0, 'win'], ['e', 2, 2.3, 0, 'arch'], ['s', 1.8, 2.4, 0, 'win'], ['n', 0, 3, 1, 'win'], ['e', -1.6, 2.4, 1, 'win'], ['s', 0, 2.6, 1, 'win']], up: [[0, 'w', -1], [1, 'e', 1]], signs: [['KEBABYLON', 'n', 0, 3.4, 7.6, 0.8, '#ff3b2f', '#fff']] });
          h.box(0.2, 0, 0.9, 0.9, 1.1, 3.4, '#ff3b2f'); h.deco('cyl', '#b8692a', 0.9, 1.7, 0.9, 0.2, 2, 2); h.deco('cyl', '#17120f', 0.1, 2.2, 0.1, 0.2, 2.1, 2, null, 0); h.box(-0.6, 3.5, -1.4, 1.5, 0.9, 1.5, '#fff', 'cyl'); h.box(-1.8, 7, 0.4, 1.4, 1.2, 2, '#c9d2dc'); }
        if (s > 0) for (const e of [-1, 1]) { M.bridge(14.9 * e, 9.5, 14.9 * e, -9.5, 7, 2.6, '#c9d2dc', '#ff7a1a'); for (const k of [-6, 6]) { M.box(16.6 * e, 0, k, 0.5, 6.75, 0.5, '#4c4660'); M.deco('box', '#4c4660', 3, 0.4, 0.5, 15.4 * e, 6.6, k); } }
        // skip, bins, bollards
        M.box(6.5 * s, 0, 21.5 * s, 4.6, 1.5, 2.2, '#ffc21a'); M.deco('box', '#17120f', 4.2, 0.1, 1.8, 6.5 * s, 1.5, 21.5 * s, null, 0); M.box(-4 * s, 0, 19 * s, 1.5, 1.9, 1.5, '#36c26e'); M.box(-5.7 * s, 0, 19 * s, 1.5, 1.9, 1.5, '#4c4660'); for (const x of [-16, -1.6, 1.6, 16]) M.box(x * s, 0, 5.2 * s, 0.36, 1, 0.36, '#17120f', 'cyl');
        // street lamps
        for (const x of [-9.4, 8]) { M.box(x * s, 0, 10.8 * s, 0.24, 5.4, 0.24, '#2b2740', 'cyl'); M.deco('sph', '#fff3b0', 0.8, 0.7, 0.8, x * s, 5.6, 10.8 * s); }
        // shopfront terraces
        for (let i = 0; i < 3; i++) {
          const k = i + (s > 0 ? 0 : 3), x = (-14 + i * 14), z = (hz + 2) * s, H = 9 + (k * 5) % 4, [n, bg, fg] = shops[k]; M.deco('box', walls[k], 13.9, H, 4, x, H / 2, z); M.deco('box', '#ffe9a8', 9.6, 2.4, 0.2, x - 1, 1.5, (hz - 0.05) * s); M.deco('box', bg, 2, 2.8, 0.24, x + 5.2, 1.4, (hz - 0.05) * s); M.sign(n, x, 3.9, (hz - 0.2) * s, 12.4, 1.6, s > 0 ? Math.PI : 0, bg, fg); for (const w of [-4, 0, 4]) M.deco('box', (w + k) % 3 ? '#ffe28a' : '#33406e', 1.7, 2, 0.2, x + w, 6.8, (hz - 0.05) * s);
        }
        for (let i = 0; i < 2; i++) for (const e of [-1, 1]) { const k = (i + (s > 0 ? 1 : 3) + (e > 0 ? 1 : 0)) % 6, z = (10.6 + i * 10.6) * s, H = 8 + (k * 3) % 4; M.deco('box', walls[k], 4, H, 10.5, (hx + 2) * e, H / 2, z); M.deco('box', shops[k][1], 0.3, 1, 8.5, (hx - 0.1) * e, 3.6, z); M.deco('box', '#ffe9a8', 0.2, 2.2, 7, (hx - 0.05) * e, 1.5, z); for (const w of [-3, 0, 3]) M.deco('box', (w + k) % 2 ? '#ffe28a' : '#33406e', 0.2, 1.8, 1.5, (hx - 0.05) * e, 6.2, z + w); }
        // skyline and the road running off
        M.deco('box', '#4c4660', 40, 0.1, 9.2, (hx + 20) * s, -0.06, 0, null, 0); for (let i = 0; i < 7; i++) { const H = 14 + (i * 7) % 17; M.deco('box', i % 2 ? '#5a4a86' : '#6d4f8a', 9, H, 8, (-33 + i * 11), H / 2, (hz + 24) * s, null, 0); }
      });
      // the bus: hidden until it is due
      const b = new Bld(0.05), R = '#e02418'; b.add('sq', R, 9.6, 4.5, 2.8, 0, 2.75, 0).add('box', '#ffe9a8', 8.6, 0.95, 2.86, 0, 3.9, 0, null, 0).add('box', '#ffe9a8', 7.6, 1, 2.86, -0.6, 2, 0, null, 0).add('box', '#fff', 9.4, 0.16, 2.84, 0, 2.95, 0, null, 0).add('box', '#bfe9ff', 0.1, 1.2, 2.3, 4.78, 1.9, 0, null, 0).add('box', '#bfe9ff', 0.1, 0.9, 2.3, 4.78, 3.9, 0, null, 0).add('box', '#17120f', 0.12, 0.5, 1.7, 4.8, 3, 0, null, 0);
      for (const x of [-3, 3]) for (const z of [-1.3, 1.3]) b.add('cyl', '#17120f', 1.2, 0.4, 1.2, x, 0.6, z, [1.57, 0, 0]); for (const z of [-0.9, 0.9]) b.add('sph', '#fff6c2', 0.2, 0.4, 0.4, 4.78, 1, z);
      const g = b.build(); const pl = new T3.Mesh(new T3.PlaneGeometry(1.5, 0.42), new T3.MeshBasicMaterial({ map: canvasTex(256, 72, (c) => { c.fillStyle = '#17120f'; c.fillRect(0, 0, 256, 72); c.fillStyle = '#ffc21a'; c.font = '46px "Dela Gothic One","Arial Black"'; c.textAlign = 'center'; c.fillText('N99 HOME', 128, 53, 240); }) })); pl.position.set(4.9, 3, 0); pl.rotation.y = Math.PI / 2; g.add(pl);
      g.visible = false; M.group.add(g); M.bus = { mesh: g, box: M.solid(0, -90, 0, 9.4, 4.9, 2.7), t: 12, dir: 1, x: 0, on: false };
    } },

  { id: 'softplay', name: 'Soft Play', text: 'Ages 5 to unreasonable.', gimmick: 'Low gravity and bounce pads. Shoes off, gloves off.',
    hx: 20, hz: 25, sky: ['#22b8ea', '#d8f7ff'], fog: '#c9f2ff', sun: '#fff', amb: '#cfeaff', grav: 0.6,
    ground(g, w, h, m) { const c = ['#ff8fbd', '#ffd84d', '#6fd3f7', '#ffa45c']; for (let j = 0; j * 2.5 * m < h; j++) for (let i = 0; i * 2.5 * m < w; i++) { g.fillStyle = c[(i + j * 3) % 4]; g.fillRect(i * 2.5 * m, j * 2.5 * m, 2.5 * m, 2.5 * m); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 0.1 * m; g.strokeRect(i * 2.5 * m, j * 2.5 * m, 2.5 * m, 2.5 * m); } },
    build(M) {
      const { hx, hz } = M;
      // ball pit you can step into
      for (const k of [-1, 1]) { M.box(0, 0, 5.4 * k, 11.4, 0.58, 0.6, '#ff3b2f', 'sq'); M.box(5.4 * k, 0, 0, 0.6, 0.58, 10.4, '#1f7bff', 'sq'); }
      let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 330; i++) M.deco('ball', POP[(rnd() * 8) | 0], 0.52, 0.52, 0.52, rnd() * 9.8 - 4.9, 0.14 + rnd() * 0.12, rnd() * 9.8 - 4.9, null, i % 2 ? 0.02 : 0);
      M.box(0, 0, 0, 2, 3.2, 2, '#ffc21a', 'cyl'); M.deco('cyl', '#fff', 2.06, 0.5, 2.06, 0, 1.6, 0, null, 0);
      // duck on top of the middle post
      const d = new Bld(0.04); d.add('sph', '#ffd21a', 2.6, 1.7, 3.2, 0, 0.85, 0).add('cone', '#ffd21a', 1.1, 1.1, 1.1, 0, 1.3, -1.5, [-0.8, 0, 0]).add('sph', '#ffd21a', 1.7, 1.6, 1.6, 0, 2.2, 0.9).add('sq', '#ff7a1a', 0.8, 0.26, 0.7, 0, 2.05, 1.8).add('sq', INK, 1.5, 0.4, 0.3, 0, 2.45, 1.58); const duck = d.build(); duck.position.y = 3.2; M.group.add(duck); M.tick.push((dt, t) => { duck.rotation.y = t * 0.5; });
      M.sym(s => {
        // the castle and the party room, joined by a rope bridge
        { const h = M.house(s, { x: 13.9, z: 2.5, w: 8, d: 9, col: '#38c9ff', trim: '#ff4fa0', floor: '#ffd84d', roof: '#fff', open: [['w', 0, 3, 0, 'arch'], ['s', -1.6, 2.4, 0, 'arch'], ['n', 1, 2.4, 0, 'arch'], ['e', 0, 3, 0, 'win']], signs: [['CASTLE OF GERMS', 'w', 0, 3.05, 6, 0.62, '#ff3b2f', '#fff']] });
          h.box(0.6, 0, 0.4, 1.6, 2.2, 1.6, '#ff7a1a', 'cyl'); h.box(2.6, 0, -2.6, 1.8, 1.1, 1.8, '#36c26e', 'sq'); for (let i = 0; i < 14; i++) h.deco('ball', POP[i % 8], 0.5, 0.5, 0.5, -2.8 + (i * 5 % 11) * 0.5, 0.25, 2.6 + (i % 4) * 0.35, null, 0); for (const a of [-3.4, -1.2, 1.2, 3.4]) { h.box(-3.6, 3.5, a, 0.6, 0.9, 1.1, '#38c9ff', 'sq'); h.box(3.6, 3.5, a, 0.6, 0.9, 1.1, '#38c9ff', 'sq'); } }
        for (const [a, b] of [[10.2, 6.6], [10.2, -1.6]]) { M.box(a * s, 0, b * s, 1.7, 5, 1.7, '#ff4fa0', 'cyl'); M.deco('cone', '#ffc21a', 2.2, 2.2, 2.2, a * s, 6, b * s); }
        M.steps(15.4 * s, 12.2 * s, 0, -s, 2.6, '#ff7a1a', '#ffd84d'); M.bridge(14.2 * s, -2 * s, 14.2 * s, -11.2 * s, 3.5, 2.6, '#ffc21a', '#ff3b2f');
        { const h = M.house(s, { x: -14.4, z: 15.4, w: 9, d: 8.4, floors: 2, cols: ['#ff8fbd', '#6fd3f7'], col: '#ff8fbd', trim: '#fff', floor: '#ffa45c', roof: '#36c26e', doorCol: '#1f7bff', open: [['n', 2.6, 2.4, 0, 'door'], ['e', 1.2, 2.6, 0, 'arch'], ['s', 1, 3, 0, 'win'], ['n', 0.2, 2.6, 1], ['e', 0, 4, 1, 'win'], ['s', 0.6, 2.6, 1, 'win']], up: [[0, 'w', -1]], signs: [['PARTY ROOM', 'e', 0, 3.1, 6, 0.8, '#fff', '#ff3b2f']] });
          h.box(0.8, 0, 0.8, 1.4, 0.95, 3, '#fff', 'sq'); for (let i = 0; i < 4; i++) h.deco('cyl', POP[i], 0.4, 0.3, 0.4, 0.8, 1.1, -0.2 + i * 0.7); h.box(1.8, 3.5, 0.4, 1.8, 1.2, 1.8, '#ffc21a', 'sq'); }
        M.pad(6.6 * s, 11 * s, 12.6, 4.6 * s, -5 * s, '#ff4fa0'); M.pad(-11.2 * s, 8.6 * s, 13.6, -1.4 * s, -4 * s, '#36c26e');
        // foam cover
        M.box(-7.5 * s, 0, 9 * s, 2.6, 1.7, 2.6, '#36c26e', 'sq'); M.box(2 * s, 0, 10 * s, 1.7, 2.7, 1.7, '#ff4fa0', 'cyl'); M.box(-2.4 * s, 0, 14.4 * s, 4, 1.3, 1.6, '#1f7bff', 'sq'); M.box(4.6 * s, 0, 16.4 * s, 1.7, 2.4, 1.7, '#ffc21a', 'cyl'); M.box(-8.6 * s, 0, 2.6 * s, 1.5, 2.5, 1.5, '#ffd84d', 'cyl');
        // arch over the spawn side
        for (const x of [-4.4, 4.4]) M.box(x, 0, 19.6 * s, 1.5, 3.8, 1.5, '#ff4fa0', 'cyl'); M.deco('sq', '#ff4fa0', 10.6, 1.4, 1.6, 0, 4.4, 19.6 * s); M.sign('NO SHOES', 0, 4.4, 18.68 * s, 7, 1, s > 0 ? Math.PI : 0, '#fff', '#ff3b2f');
        // padded walls and netting posts
        for (let i = 0; i < 10; i++) M.deco('sq', ['#ff3b2f', '#ffc21a', '#1f7bff', '#36c26e', '#ff4fa0'][i % 5], 4.1, 4, 0.9, -18 + i * 4, 2, (hz + 0.4) * s); for (let i = 0; i < 13; i++) M.deco('sq', ['#1f7bff', '#ff4fa0', '#ffc21a', '#ff7a1a'][i % 4], 0.9, 4, 4.1, (hx + 0.4) * s, 2, -24 + i * 4);
        // clouds
        for (let i = 0; i < 4; i++) { const x = (-50 + i * 34), y = 22 + (i * 5) % 9; for (const [a, b, c] of [[0, 0, 9], [5, -1, 7], [-5, -1, 7]]) M.deco('sph', '#fff', c, c * 0.55, c * 0.7, x + a, y + b, 60 * s, null, 0); }
      });
    } }
];
