// Seven more maps. Each has one trick, and every trick works in every mode.
const facing = s => s > 0 ? Math.PI : 0;
MAPS.push(
  { id: 'baggage', name: 'Lost Luggage', text: 'Arrivals hall. Nobody has arrived.', gimmick: 'The belts carry you. Run with them for speed, against them for a workout.',
    hx: 20, hz: 26, sky: ['#5fb7ff', '#e9f7ff'], fog: '#dff1ff', sun: '#fff', amb: '#cfdcf0', grav: 1, auxY: 5.4,
    ground(g, w, h, m) { checker(g, w, h, m, '#dfe6ee', '#cfd9e4', 2); g.fillStyle = '#ffc21a'; for (const x of [-4, 4]) g.fillRect(w / 2 + x * m - 0.12 * m, 0, 0.24 * m, h); g.fillStyle = '#1f7bff'; g.beginPath(); g.arc(w / 2, h / 2, 5.4 * m, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(w / 2, h / 2, 4.9 * m, 0, 7); g.fill(); g.fillStyle = '#1f7bff'; g.font = `${3.2 * m}px "Dela Gothic One","Arial Black"`; g.textAlign = 'center'; g.fillText('LOST', w / 2, h / 2 + 1.1 * m); },
    build(M) {
      const { hx, hz } = M; M.belt(7.5, 11.5, -17, 17, 0, -4.2); M.belt(-11.5, -7.5, -17, 17, 0, 4.2); M.belt(-6, 6, 7, 10, 3.6, 0, '#3a2b45', '#ff4fa0'); M.belt(-6, 6, -10, -7, -3.6, 0, '#3a2b45', '#ff4fa0');
      const bag = (b, c, i) => { b.add('sq', c, 1.1, i % 2 ? 0.5 : 0.42, 0.8, 0, 0.32, 0).add('sq', INK, 0.4, 0.08, 0.14, 0, 0.6, 0).add('box', '#fff', 1.12, 0.06, 0.1, 0, 0.34, 0.2, null, 0); if (i % 3 === 0) b.add('sph', '#ffd21a', 0.3, 0.26, 0.3, 0.2, 0.66, 0); };
      for (let i = 0; i < 12; i++) { const m = M.prop(b => bag(b, POP[i % 8], i)), side = i % 2 ? 1 : -1, off = (i >> 1) / 6 * 34; M.syncs.push(T => { const q = ((off + T * 4.2) % 34); m.position.set(10.7 * side, 0.06, side > 0 ? 17 - q : q - 17); m.rotation.y = i * 1.3; }); }
      M.sym(s => {
        for (const [x, z, w, h, d, c] of [[3, 13.6, 3, 1.3, 1.8, '#ff7a1a'], [-3.4, 16.8, 2.4, 1.8, 2.4, '#1f7bff'], [15.4, 15.4, 2.6, 2.4, 3.4, '#36c26e'], [5.6, 2.6, 1.7, 1.5, 2.6, '#ffc21a']]) { M.box(x * s, 0, z * s, w, h, d, c, 'sq'); M.deco('box', '#fff', w * 1.02, 0.12, d * 0.2, x * s, h * 0.55, z * s, null, 0); M.deco('sq', INK, 0.8, 0.14, 0.2, x * s, h + 0.08, z * s); }
        // a plane parked indoors: walk down the cabin, or over the top of it
        { const h = M.house(s, { x: 16.2, z: 0, w: 6, d: 17, col: '#fff', trim: '#1f7bff', floor: '#5a6b8c', roof: '#e9eef5', doorCol: '#ff3b2f', open: [['w', -5.4, 2.4, 0, 'door'], ['w', 5.4, 2.4, 0, 'door'], ['s', -0.6, 2.4, 0, 'arch'], ['w', -1.7, 2, 0, 'win'], ['w', 1.7, 2, 0, 'win'], ['e', -4, 2, 0, 'win'], ['e', 0, 2, 0, 'win'], ['e', 4, 2, 0, 'win']], signs: [['BUDGET-ISH AIR', 'w', 0, 3.1, 8, 0.6, '#1f7bff', '#fff']] });
          for (let i = 0; i < 4; i++) { const b = -2.9 + i * 2; h.box(1.7, 0, b, 1.9, 0.9, 0.7, '#1f7bff', 'sq'); h.deco('sq', '#ff4fa0', 1.9, 1, 0.24, 1.7, 1.2, b + 0.35); } h.box(0.4, 0, -7, 1.1, 1.2, 1.1, '#c9d2dc'); h.deco('sq', '#1f7bff', 0.5, 5, 4, 0, 5.6, 6.4, [-0.4, 0, 0]); }
        M.steps(18 * s, 13.7 * s, 0, -s, 2.2, '#1f7bff', '#fff'); M.bridge(16.2 * s, -8.5 * s, 16.2 * s, -11.2 * s, 3.5, 2.6, '#c9d2dc', '#1f7bff');
        { const h = M.house(s, { x: -16, z: 15.4, w: 7.8, d: 8.4, floors: 2, cols: ['#ffc21a', '#fff'], col: '#ffc21a', trim: '#17120f', floor: '#e9eef5', roof: '#1f7bff', doorCol: '#36c26e', open: [['n', 1.8, 2.4, 0, 'door'], ['e', 1.6, 2.4, 0, 'arch'], ['s', 1.4, 2.4, 0, 'win'], ['n', 0, 2.6, 1], ['e', -1.4, 2.4, 1, 'win'], ['e', 2, 2.4, 1, 'win'], ['s', 0.8, 2.4, 1, 'win']], up: [[0, 'w', -1]], signs: [['DUTY FREE-ISH', 'e', 0, 3.1, 6.6, 0.8, '#17120f', '#ffc21a'], ['LOUNGE', 'n', 0, 6.65, 4, 0.55, '#17120f', '#fff']] });
          h.box(0.6, 0, -0.6, 0.9, 1.6, 2, '#ff4fa0'); h.box(1.6, 0, 3.2, 2.4, 1, 0.8, '#fff'); h.box(1.6, 3.5, 0.6, 1.2, 0.9, 2.4, '#ff7a1a', 'sq'); }
        for (const x of [-6.4, 6.4]) M.box(x, 0, 20.4 * s, 0.8, 5.4, 0.8, '#fff', 'cyl');
        // glass walls with planes parked outside
        M.deco('box', '#fff', hx * 2 + 1, 1.2, 0.7, 0, 0.6, (hz + 0.35) * s); M.deco('box', '#1f7bff', hx * 2 + 1, 1, 0.8, 0, 7, (hz + 0.35) * s); M.deco('box', '#fff', 0.7, 1.2, hz * 2, (hx + 0.35) * s, 0.6, 0); M.deco('box', '#1f7bff', 0.8, 1, hz * 2, (hx + 0.35) * s, 7, 0); for (let i = 0; i < 9; i++) { M.deco('box', '#c9d2dc', 0.3, 6.6, 0.4, -20 + i * 5, 3.4, (hz + 0.35) * s); M.deco('box', '#c9d2dc', 0.4, 6.6, 0.3, (hx + 0.35) * s, 3.4, -24 + i * 6); }
        const px = 6 * s, pz = 40 * s; M.deco('sph', '#fff', 26, 5, 5, px, 5, pz); M.deco('box', '#ff3b2f', 5, 6, 0.6, px - 11, 9, pz, [0, 0, -0.35]); M.deco('sq', '#ff3b2f', 5, 0.5, 18, px, 4.4, pz); for (let i = 0; i < 8; i++) M.deco('sph', '#17120f', 0.7, 0.7, 0.4, px - 7 + i * 2, 5.7, pz - s * 2.35, null, 0);
        M.sign(s > 0 ? 'GATE 404' : 'NOTHING TO DECLARE', 0, 5.4, (hz - 0.1) * s, 13, 1.7, facing(s), '#17120f', '#ffc21a');
      });
    } },

  { id: 'coldsnap', name: 'Cold Snap', text: 'Inside the big freezer.', gimmick: 'It is all ice. Turn early, and slide for miles.',
    hx: 19, hz: 25, sky: ['#7fc8ff', '#f2fbff'], fog: '#e6f6ff', sun: '#f4fbff', amb: '#b9d8ff', grav: 1, ice: 1, auxY: 5.2,
    ground(g, w, h, m) { const q = g.createLinearGradient(0, 0, w, h); q.addColorStop(0, '#c4ecff'); q.addColorStop(0.5, '#eefaff'); q.addColorStop(1, '#b4e2ff'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; let r = 11; const n = () => (r = r * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 46; i++) { let x = n() * w, y = n() * h; g.lineWidth = 1 + n() * 4; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) g.lineTo(x += (n() - 0.5) * 150, y += (n() - 0.5) * 150); g.stroke(); } g.lineWidth = 0.35 * m; g.strokeStyle = '#ff3b2f'; g.beginPath(); g.arc(w / 2, h / 2, 5.4 * m, 0, 7); g.stroke(); g.strokeStyle = '#1f7bff'; g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke(); },
    build(M) {
      const { hx, hz } = M; M.fence('#eaf7ff', '#8fd3ff', 6);
      const lolly = (x, z, c, c2) => { M.box(x, 0, z, 2, 3.4, 1.2, c, 'sq'); M.deco('sq', c2, 2.04, 1.1, 1.24, x, 1.1, z, null, 0); M.deco('sq', '#f0cf96', 0.5, 1.5, 0.24, x, 4, z); };
      M.sym(s => {
        lolly(6 * s, 6.4 * s, '#ff4fa0', '#ffc21a'); lolly(-8.4 * s, 13.4 * s, '#36c26e', '#fff'); lolly(-6.6 * s, 2 * s, '#ff7a1a', '#ff3b2f');
        M.box(0, 0, 11.6 * s, 5, 1.4, 2.6, '#1f7bff'); M.sign('FISH-ISH FINGERS', 0, 0.75, (11.6 * s) - s * 1.36, 4.6, 0.9, facing(s), '#1f7bff', '#fff'); for (let i = 0; i < 3; i++) M.deco('sq', '#e8a23c', 0.6, 0.5, 2.2, (-1.4 + i * 1.3) * s, 1.6, 11.6 * s, [0, 0.2 * (i - 1), 0]);
        M.box(10.4 * s, 0, 14.6 * s, 4, 2, 3, '#36c26e', 'sq'); for (let i = 0; i < 12; i++) M.deco('ball', '#7ddb5e', 0.6, 0.6, 0.6, (8.8 + (i * 7 % 10) * 0.34) * s, 0.3 + (i % 3) * 0.1, (12.6 - (i % 4) * 0.4) * s); M.deco('box', '#fff', 2.8, 0.9, 0.06, 10.4 * s, 1.1, 14.6 * s - s * 1.5, null, 0);
        M.box(-4.4 * s, 0, 17.4 * s, 2.2, 1.7, 2.2, '#bfe9ff', 'sq'); M.box(5.4 * s, 0, 17.8 * s, 1.8, 1.3, 1.8, '#bfe9ff', 'sq');
        for (let i = 0; i < 12; i++) M.deco('cone', '#d5f0ff', 0.6, 1.4 + (i * 5 % 4) * 0.5, 0.6, -18 + i * 3.3, 5.4, (hz - 0.1) * s, [Math.PI, 0, 0]);
        // the ice hotel: two rooms, an indoor staircase and a sun terrace; and an igloo with a door at each end
        { const h = M.house(s, { x: 14.2, z: 0, w: 8.8, d: 13, col: '#bfe9ff', trim: '#fff', floor: '#9ed4f5', roof: '#fff', doorCol: '#1f7bff', open: [['w', -4, 2.4, 0, 'door'], ['w', 4, 2.4, 0, 'door'], ['s', -1.6, 2.4, 0, 'arch'], ['n', -1.6, 2.4, 0, 'arch'], ['w', 0, 2.6, 0, 'win'], ['e', 3.6, 2.4, 0, 'win']], up: [[0, 'e', -1]], signs: [['ICE HOTEL', 'w', 0, 3.1, 6, 0.65, '#1f7bff', '#fff']] });
          h.split(0.4, -1.8); h.box(-0.4, 0, 3.4, 2, 0.8, 1.6, '#eaf7ff', 'sq'); h.box(-1.2, 0, -3.2, 1.2, 1.1, 1.8, '#ff4fa0', 'sq'); h.box(-2.6, 3.5, 3, 1.6, 1.1, 1.6, '#eaf7ff', 'sq'); h.box(-2.4, 3.5, -3, 2.4, 1, 0.8, '#eaf7ff', 'sq'); for (let i = 0; i < 12; i++) h.deco('cone', '#d5f0ff', 0.4, 0.9 + (i * 3 % 4) * 0.3, 0.4, -4.5, 2.95, -5.8 + i * 1.05, [Math.PI, 0, 0]); }
        { const h = M.house(s, { x: -14.4, z: 13.4, w: 7, d: 6.6, col: '#eaf7ff', trim: '#8fd3ff', floor: '#8fd3ff', roof: '#eaf7ff', open: [['n', 0, 2.4, 0, 'arch'], ['e', 0, 2.4, 0, 'arch'], ['s', 1, 2.4, 0, 'win']] }); h.box(0, 3.5, 0, 5.4, 0.9, 5, '#eaf7ff', 'sq'); h.box(0, 4.3, 0, 3.4, 0.8, 3.2, '#eaf7ff', 'sq'); h.box(-1.8, 0, -0.4, 1.4, 0.8, 2.4, '#ff7a1a', 'sq'); }
        // penguin on lookout
        const x = -8.6 * s, z = 7.4 * s; M.solid(x, 0, z, 1.8, 2.6, 1.6); M.deco('sph', '#17120f', 2, 2.7, 1.8, x, 1.3, z); M.deco('sph', '#fff', 1.4, 2, 0.9, x + s * 0.6, 1.1, z, [0, 1.57, 0], 0); M.deco('cone', '#ff7a1a', 0.4, 0.6, 0.4, x + s * 1.1, 1.95, z, [0, 0, -1.57 * s]); for (const k of [-1, 1]) M.deco('sph', '#fff', 0.24, 0.3, 0.24, x + s * 0.78, 2.25, z + k * 0.32);
        M.sign('SHUT THE DOOR', 0, 4, (hz - 0.05) * s, 11, 1.6, facing(s), '#1f7bff', '#fff');
      });
      const g = new T3.BufferGeometry(), P = new Float32Array(260 * 3); for (let i = 0; i < P.length; i += 3) { P[i] = (Math.random() - 0.5) * 40; P[i + 1] = Math.random() * 12; P[i + 2] = (Math.random() - 0.5) * 52; } g.setAttribute('position', new T3.BufferAttribute(P, 3)); const sn = new T3.Points(g, new T3.PointsMaterial({ color: '#fff', size: 0.16, fog: false })); M.group.add(sn); M.tick.push(dt => { for (let i = 1; i < P.length; i += 3) { P[i] -= dt * 1.3; P[i - 1] += Math.sin(P[i] + i) * dt * 0.5; if (P[i] < 0) P[i] = 12; } g.attributes.position.needsUpdate = true; });
    } },

  { id: 'spincycle', name: 'Spin Cycle', text: 'The launderette that never shuts.', gimmick: 'Jump in a washing machine. Come out of a different one.',
    hx: 20, hz: 24, sky: ['#ff9ecb', '#fff0f7'], fog: '#ffe3f1', sun: '#fff', amb: '#ffd3ea', grav: 1, auxY: 5.2,
    ground(g, w, h, m) { checker(g, w, h, m, '#fdfdfd', '#8fdcd6', 2); g.fillStyle = '#ff4fa0'; g.beginPath(); g.arc(w / 2, h / 2, 5.5 * m, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(w / 2, h / 2, 5 * m, 0, 7); g.fill(); },
    build(M) {
      const { hx, hz } = M; M.fence('#17a99c', '#fff', 6.5); const cols = ['#ff4fa0', '#1f7bff', '#ffc21a', '#36c26e'], W = [[1, 8], [-1, -8], [1, -8], [-1, 8]];
      W.forEach(([sx, z], i) => { // colours show which one leads where: pink to blue, yellow to green
        const x = sx * (hx - 1.6), c = cols[i], to = W[i ^ 1]; M.solid(x, 0, z, 3.2, 5.6, 4.8); M.deco('sq', '#fff', 3.4, 5.6, 5, x, 2.8, z); M.deco('box', '#dfe6ee', 0.1, 0.9, 4.3, x - sx * 1.68, 4.9, z, null, 0); for (const k of [0, 1]) M.deco('cyl', c, 0.5, 0.2, 0.5, x - sx * 1.75, 4.9, z - 1.3 + k * 0.8, [0, 0, 1.57]); M.deco('tor', c, 4.6, 4.6, 3, x - sx * 1.66, 2.05, z, [0, 1.57, 0]);
        const t = canvasTex(256, 256, (g, w) => { g.fillStyle = '#1b2350'; g.fillRect(0, 0, w, w); for (let a = 0; a < 5; a++) { g.strokeStyle = a % 2 ? '#fff' : c; g.lineWidth = 20; g.beginPath(); for (let k = 0; k < 40; k++) { const q = a * 1.256 + k * 0.1, d = 8 + k * 3; g.lineTo(128 + Math.cos(q) * d, 128 + Math.sin(q) * d); } g.stroke(); } }), d = new T3.Mesh(new T3.CircleGeometry(1.75, 28), new T3.MeshBasicMaterial({ map: t })); d.position.set(x - sx * 1.74, 2.05, z); d.rotation.y = -sx * Math.PI / 2; M.group.add(d); M.syncs.push(T => { d.rotation.z = T * 3; });
        M.teles.push({ x: x - sx * 2.1, z, r: 1.15, tx: to[0] * (hx - 5), tz: to[1], dx: -to[0], col: c });
      });
      M.sym(s => {
        const basket = (x, z, c) => { M.box(x, 0, z, 2.6, 1.4, 2, c, 'sq'); for (let i = 0; i < 5; i++) M.deco('sph', POP[(i * 3 + (x | 0) + 9) % 8], 1, 0.7, 0.9, x - 0.8 + i * 0.4, 1.5 + (i % 2) * 0.16, z + (i % 2 ? 0.35 : -0.35)); }; basket(5.6 * s, 7 * s, '#1f7bff'); basket(-6 * s, 11 * s, '#ffc21a'); basket(12.4 * s, 13.6 * s, '#ff7a1a'); 
        { const h = M.house(s, { x: 15.6, z: 0, w: 8.4, d: 9.6, col: '#ffd3ea', trim: '#ff4fa0', floor: '#fff', roof: '#17a99c', doorCol: '#ff4fa0', open: [['w', -2.6, 2.4, 0, 'door'], ['w', 1.4, 3, 0, 'win'], ['s', -2.2, 2.4, 0, 'arch'], ['n', -2.2, 2.4, 0, 'win']], up: [[0, 'e', -1]], signs: [['STEAM ROOM', 'w', 0, 3.1, 6, 0.65, '#fff', '#ff4fa0']] });
          h.box(-0.4, 0, 1.2, 1.2, 1.1, 2.6, '#38c9ff', 'sq'); h.deco('sq', '#fff', 1.3, 0.16, 2.7, -0.4, 1.12, 1.2); h.box(-2.8, 3.5, 2.6, 1.6, 1.1, 1.6, '#ffc21a', 'sq'); }
        M.bridge(12.9 * s, -4.8 * s, 12.9 * s, -11.2 * s, 3.5, 2.6, '#fff', '#ff4fa0');
        { const h = M.house(s, { x: -14.2, z: 15.4, w: 9, d: 8.4, floors: 2, cols: ['#fff', '#8fdcd6'], col: '#fff', trim: '#17a99c', floor: '#ffd3ea', roof: '#ff4fa0', doorCol: '#ffc21a', open: [['n', 2.4, 2.4, 0, 'door'], ['e', 1.4, 2.4, 0, 'arch'], ['s', 1, 3, 0, 'win'], ['n', 1.8, 2.6, 1], ['e', -0.6, 3, 1, 'win'], ['s', 0.6, 2.6, 1, 'win']], up: [[0, 'w', -1]], signs: [['FOLDING HQ', 'e', 0, 3.1, 6, 0.8, '#17a99c', '#fff']] });
          for (let i = 0; i < 3; i++) { h.box(0.2 + i * 1.3, 0, 3.3, 1.2, 1.5, 1.1, '#dfe6ee'); h.deco('cyl', POP[i], 0.8, 0.1, 0.8, 0.2 + i * 1.3, 0.8, 2.74, [1.57, 0, 0]); } h.box(1.2, 3.5, 0.8, 3, 0.95, 1.4, '#ff7a1a'); }
        M.box(-4 * s, 0, 5.8 * s, 2, 3, 1.4, '#ff7a1a'); M.sign('DAZED', -4 * s, 1.8, 5.8 * s - s * 0.76, 1.8, 0.8, facing(s), '#ff7a1a', '#fff'); M.deco('cyl', '#1f7bff', 0.8, 0.4, 0.8, -4 * s, 3.2, 5.8 * s);
        M.box(1 * s, 0, 14.6 * s, 6, 1.2, 2.2, '#fff'); M.deco('box', '#17a99c', 6.2, 0.14, 2.4, 1 * s, 1.2, 14.6 * s); for (let i = 0; i < 4; i++) M.deco('sq', POP[i * 2 % 8], 1, 0.24, 1.2, (-1.2 + i * 1.5) * s, 1.4 + (i % 2) * 0.1, 14.6 * s);
        // socks on a line
        M.deco('cyl', '#17120f', 0.06, hx * 2, 0.06, 0, 5.6, 9 * s, [0, 0, 1.57], 0); for (let i = 0; i < 11; i++) { const c = POP[(i * 5) % 8], x = -17 + i * 3.4; M.deco('sq', c, 0.7, 1.3, 0.2, x, 4.9, 9 * s); M.deco('sq', c, 1, 0.5, 0.22, x + 0.26, 4.3, 9 * s); }
        M.sign(s > 0 ? 'NO DYEING' : 'SOCKS LOST: 9,412', 0, 4.4, (hz - 0.05) * s, 12, 1.7, facing(s), '#fff', '#ff4fa0');
      });
      const suds = Array.from({ length: 16 }, (_, i) => { const m = new T3.Mesh(new T3.SphereGeometry(0.2 + (i % 4) * 0.1, 10, 8), new T3.MeshBasicMaterial({ color: i % 2 ? '#fff' : '#c9f5ff', transparent: true, opacity: 0.5 })); M.group.add(m); return m; }); M.tick.push((dt, t) => suds.forEach((m, i) => m.position.set(Math.sin(i * 7.3) * 17 + Math.sin(t + i), (t * 0.9 + i * 0.7) % 9, Math.cos(i * 4.1) * 20)));
    } },

  { id: 'overgrown', name: "Nan's Garden", text: 'You are two inches tall. She is mowing.', gimmick: 'The mower does laps. It is not stopping for you.',
    hx: 20, hz: 26, sky: ['#4fb4ff', '#dff5ff'], fog: '#d5f0e4', sun: '#fff6d8', amb: '#c9e8a8', grav: 1, auxY: 5.4,
    ground(g, w, h, m) { for (let i = 0; i < 14; i++) { g.fillStyle = i % 2 ? '#6cc24a' : '#7fd158'; g.fillRect(0, i * h / 14, w, h / 14 + 1); } g.strokeStyle = '#4fa334'; g.lineWidth = 2.6 * m; g.globalAlpha = 0.5; g.strokeRect(w / 2 - 8.5 * m, h / 2 - 13 * m, 17 * m, 26 * m); g.globalAlpha = 1; let r = 5; const n = () => (r = r * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 130; i++) { g.fillStyle = ['#fff', '#ffd21a', '#ff8fbd'][i % 3]; g.beginPath(); g.arc(n() * w, n() * h, 3 + n() * 4, 0, 7); g.fill(); } },
    build(M) {
      const { hx, hz } = M;
      const gnome = (x, z, c, s) => { M.solid(x, 0, z, 1.8, 3.4, 1.8); M.deco('sq', c, 1.9, 1.6, 1.6, x, 1, z); M.deco('box', INK, 1.94, 0.24, 1.64, x, 0.8, z, null, 0); M.deco('sph', '#f2bf9d', 1.4, 1.2, 1.3, x, 2.2, z); M.deco('sph', '#fff', 1.3, 1.4, 0.8, x, 1.6, z - s * 0.5); M.deco('sph', '#f09a7a', 0.4, 0.36, 0.4, x, 2.2, z - s * 0.76); M.deco('cone', '#ff3b2f', 1.6, 2.2, 1.6, x, 3.6, z); for (const k of [-1, 1]) M.deco('sph', INK, 0.16, 0.2, 0.1, x + k * 0.3, 2.42, z - s * 0.6, null, 0); };
      const pot = (x, z, c) => { M.box(x, 0, z, 2, 1.5, 2, '#d9713d', 'cyl'); M.deco('cyl', '#c25f2f', 2.3, 0.4, 2.3, x, 1.4, z); M.deco('cyl', '#3f9b35', 0.2, 1.8, 0.2, x, 2.4, z); for (let i = 0; i < 6; i++) M.deco('sph', c, 0.8, 0.8, 0.4, x + Math.cos(i * 1.05) * 0.6, 3.4 + Math.sin(i * 1.05) * 0.6, z); M.deco('sph', '#ffd21a', 0.7, 0.7, 0.6, x, 3.4, z); };
      M.sym(s => {
        gnome(4.4 * s, 8.4 * s, '#1f7bff', s); gnome(-14 * s, 3 * s, '#36c26e', s); pot(-4.4 * s, 6.6 * s, '#ff4fa0'); pot(-1.4 * s, 17.4 * s, '#fff');
        M.box(4.2 * s, 0, 17.6 * s, 4.4, 1.3, 1.4, '#3f9b35', 'sq'); M.box(12.6 * s, 0, 4 * s, 1.4, 1.9, 4.4, '#3f9b35', 'sq');
        // the shed (two floors), the greenhouse, and the picnic table that links them up
        { const h = M.house(s, { x: -15.2, z: 14.8, w: 8.2, d: 8.6, floors: 2, cols: ['#a86a35', '#c98a4b'], col: '#a86a35', trim: '#5a3218', floor: '#e0a868', roof: '#3f9b35', doorCol: '#1f7bff', open: [['n', 2, 2.4, 0, 'door'], ['e', 1.8, 2.4, 0, 'door'], ['s', 1, 2.6, 0, 'win'], ['n', 0, 2.6, 1], ['e', -0.8, 2.8, 1, 'win'], ['s', 0.6, 2.4, 1, 'win']], up: [[0, 'w', -1]], signs: [['GRANDAD LIVES HERE', 'e', 0, 3.1, 7, 0.7, '#5a3218', '#ffe28a']] });
          M.shelf(-12.6 * s, 18.2 * s, 2.6, 0.8, 1.9, '#5a3218', 2); h.box(0.4, 0, -0.8, 1.2, 1, 1.8, '#ff3b2f', 'sq'); h.box(1.2, 3.5, 0.6, 1.5, 1.5, 1.5, '#d9713d', 'cyl'); }
        { const h = M.house(s, { x: 15.2, z: 14.4, w: 7.6, d: 9, col: '#dff5ff', trim: '#fff', floor: '#a9743f', roof: '#c9f0ff', open: [['w', -2.4, 2.4, 0, 'arch'], ['w', 1.6, 3, 0, 'win'], ['n', 1.4, 2.4, 0, 'arch'], ['e', -2, 2.6, 0, 'win'], ['e', 2, 2.6, 0, 'win'], ['s', 0, 3, 0, 'win']], signs: [['PRIZE MARROWS', 'n', -1, 3.05, 5, 0.6, '#3f9b35', '#fff']] });
          for (const b of [-1.6, 1.8]) { h.box(0.4, 0, b, 1.2, 0.9, 2.2, '#5a3218'); M.solid((15.2 + 0.4) * s, 0.9, (14.4 + b) * s, 0.7, 1.2, 2.2); for (let i = 0; i < 4; i++) { h.deco('cyl', '#3f9b35', 0.12, 1, 0.12, 0.4, 1.3, b - 0.8 + i * 0.52, null, 0); h.deco('sph', i % 2 ? '#ff3b2f' : '#ffc21a', 0.5, 0.5, 0.5, 0.4, 1.8, b - 0.8 + i * 0.52, null, 0.02); } } }
        M.box(16.2 * s, 3.16, -6 * s, 6.4, 0.34, 7, '#c98a4b'); for (const a of [-2.6, 2.6]) for (const b of [-2.8, 2.8]) M.box(16.2 * s + a, 0, -6 * s + b, 0.4, 3.16, 0.4, '#a86a35'); M.steps(17.4 * s, 2.7 * s, 0, -s, 2.4, '#c98a4b', '#e0a868'); M.box(17.8 * s, 3.5, -7 * s, 1.6, 1.1, 1.6, '#fff', 'cyl'); M.deco('tor', '#fff', 1, 1, 0.8, 16.8 * s, 4.1, -7 * s); M.bridge(15.2 * s, -9.5 * s, 15.2 * s, -10.5 * s, 3.5, 2.6, '#e0a868', '#5a3218');
        // fence and sunflowers
        for (let i = 0; i < 16; i++) { M.deco('sq', i % 2 ? '#fff' : '#f1ece2', 2.4, 5 + (i % 2) * 0.4, 0.4, -18.8 + i * 2.52, 2.4, (hz + 0.3) * s); } for (let i = 0; i < 21; i++) M.deco('sq', i % 2 ? '#fff' : '#f1ece2', 0.4, 5 + (i % 2) * 0.4, 2.4, (hx + 0.3) * s, 2.4, -25 + i * 2.52); for (let i = 0; i < 5; i++) { const x = (-16 + i * 8) * s, z = (hz + 2.4) * s; M.deco('cyl', '#3f9b35', 0.5, 9, 0.5, x, 4.5, z); M.deco('cyl', '#ffc21a', 4, 0.4, 4, x, 9.4, z, [1.57, 0, 0]); M.deco('cyl', '#7a4a20', 2, 0.6, 2, x, 9.4, z - s * 0.2, [1.57, 0, 0]); }
        for (let i = 0; i < 4; i++) M.deco('sph', '#fff', 11, 5, 6, -48 + i * 32, 24 + (i * 5) % 8, 62 * s, null, 0);
        M.sign('KEEP OFF THE GRASS', 0, 3.2, (hz - 0.05) * s, 11, 1.3, facing(s), '#3f9b35', '#fff');
      });
      const m = M.prop(b => { b.add('sq', '#ff3b2f', 2.4, 1, 3, 0, 0.9, 0).add('sq', '#17120f', 1.3, 0.7, 1.4, 0, 1.6, 0.1).add('cyl', '#dfe6ee', 0.5, 2.6, 0.5, 0, 0.5, 1.6, [0, 0, 1.57]).add('box', '#ffc21a', 2.42, 0.2, 3.02, 0, 0.9, 0, null, 0).add('cyl', '#dfe6ee', 0.14, 3, 0.14, 0.8, 2, -1.9, [-0.7, 0, 0]).add('cyl', '#dfe6ee', 0.14, 3, 0.14, -0.8, 2, -1.9, [-0.7, 0, 0]).add('cyl', '#17120f', 0.2, 1.8, 0.2, 0, 3.1, -2.9, [0, 0, 1.57]).add('sq', '#c98a4b', 2, 1.4, 1.5, 0, 1.3, -2); for (const x of [-1.25, 1.25]) for (const z of [-1, 1.1]) b.add('cyl', '#17120f', 1.1, 0.34, 1.1, x, 0.55, z, [0, 0, 1.57]); });
      const a = 8.5, c = 13, L = 4 * (a + c), at = T => { let d = (Math.max(0, T - 5) * 6.6) % L; if (d < 2 * c) return [a, c - d, Math.PI]; d -= 2 * c; if (d < 2 * a) return [a - d, -c, -Math.PI / 2]; d -= 2 * a; if (d < 2 * c) return [-a, -c + d, 0]; d -= 2 * c; return [-a + d, c, Math.PI / 2]; };
      M.mow = { at: T => { const p = at(T); return { x: p[0], z: p[1] }; }, on: T => T > 5 }; M.syncs.push(T => { const [x, z, ry] = at(T); m.position.set(x, Math.sin(T * 40) * 0.04, z); m.rotation.y = ry; });
    } },

  { id: 'highrise', name: 'High Rise', text: 'Forty floors up. Hold your hat.', gimmick: 'Ride the vents upwards. Mind the wind.',
    hx: 19, hz: 25, sky: ['#1b1a4b', '#ff6f91'], fog: '#a04f86', sun: '#ffd7b8', amb: '#8f8ae0', grav: 0.85, gust: 1, auxY: 7,
    ground(g, w, h, m) { checker(g, w, h, m, '#8d87ad', '#837da4', 2.4); g.strokeStyle = '#ffc21a'; g.lineWidth = 0.5 * m; g.beginPath(); g.arc(w / 2, h / 2, 5.3 * m, 0, 7); g.stroke(); g.fillStyle = '#fff'; g.fillRect(w / 2 - 2 * m, h / 2 - 2.6 * m, 0.9 * m, 5.2 * m); g.fillRect(w / 2 + 1.1 * m, h / 2 - 2.6 * m, 0.9 * m, 5.2 * m); g.fillRect(w / 2 - 2 * m, h / 2 - 0.45 * m, 4 * m, 0.9 * m); },
    build(M) {
      const { hx, hz } = M; M.sym(s => {
        M.lift(7.4 * s, 6 * s, 1.5, 6.4, '#38c9ff'); M.lift(-7.2 * s, 13.4 * s, 1.5, 7.6, '#ff4fa0');
        
        { const h = M.house(s, { x: 14, z: 2.4, w: 8.6, d: 9.4, col: '#ff7a8f', trim: '#fff', floor: '#c98a6b', roof: '#ffd7b8', doorCol: '#5d6fb3', open: [['w', -2.4, 2.4, 0, 'door'], ['w', 1.6, 3.4, 0, 'win'], ['s', -2, 2.4, 0, 'arch'], ['n', -1.6, 2.6, 0, 'win']], up: [[0, 'e', -1]], signs: [['PENTHOUSE', 'w', 0, 3.1, 6, 0.65, '#17120f', '#ffc21a']] });
          h.box(-0.6, 0, 1.6, 1.2, 0.9, 2.8, '#5d6fb3', 'sq'); h.deco('sq', '#5d6fb3', 0.4, 1.5, 2.8, 0.1, 0.8, 1.6); h.box(-2.2, 3.5, 2.6, 2.2, 1.1, 1.2, '#c9d2dc'); h.box(-2.8, 3.5, -2.2, 1.2, 1.1, 1.2, '#c9d2dc'); }
        M.bridge(12.4 * s, -2.3 * s, 12.4 * s, -10.6 * s, 3.5, 2.6, '#c9d2dc', '#ffc21a');
        { const h = M.house(s, { x: -13.8, z: 14.8, w: 9, d: 8.4, floors: 2, cols: ['#5d6fb3', '#7a86c9'], col: '#5d6fb3', trim: '#17120f', floor: '#b9b3d6', roof: '#5a5675', doorCol: '#ffc21a', open: [['n', 2.4, 2.4, 0, 'door'], ['e', 2, 2.4, 0, 'arch'], ['s', 1, 3, 0, 'win'], ['n', 1.4, 2.6, 1], ['e', 0.6, 3.4, 1, 'win'], ['s', 0.6, 2.6, 1, 'win']], up: [[0, 'w', -1]], signs: [['LIFT IS BROKEN', 'e', 0, 3.1, 6, 0.7, '#17120f', '#ff8fbd']] });
          h.box(0.6, 0, 0.8, 2.6, 0.9, 1.2, '#c98a6b'); h.deco('box', INK, 0.8, 0.6, 0.1, 0.6, 1.3, 0.8); h.box(3.2, 0, 3.2, 1.2, 2, 0.9, '#c9d2dc'); h.box(0.8, 3.5, 0.6, 1.2, 1.9, 1.2, '#ff7a8f'); } M.box(-4.8 * s, 0, 9.4 * s, 3, 1.4, 1.6, '#c9d2dc'); M.box(2.4 * s, 0, 11.6 * s, 1.8, 2.4, 1.8, '#5d6fb3'); M.box(-1.6 * s, 0, 17 * s, 4.2, 1.3, 1.5, '#ffc21a'); M.box(8 * s, 0, 14.8 * s, 2.2, 1.6, 2.2, '#c9d2dc');
        M.box(-14.6 * s, 7, 16 * s, 3.4, 4.2, 3.4, '#a86a42', 'cyl'); M.deco('cone', '#7a4a2c', 4, 1.6, 4, -14.6 * s, 12, 16 * s); for (const y of [8, 9.2, 10.4]) M.deco('cyl', '#17120f', 3.5, 0.14, 3.5, -14.6 * s, y, 16 * s, null, 0);
        M.deco('box', '#b9b3d6', hx * 2 + 1.4, 1, 0.7, 0, 0.5, (hz + 0.3) * s); M.deco('box', '#b9b3d6', 0.7, 1, hz * 2 + 1.4, (hx + 0.3) * s, 0.5, 0);
        // city below and beyond
        for (let i = 0; i < 13; i++) { const H = 16 + (i * 11) % 23, c = ['#3a3578', '#4a3f8c', '#2f2b66'][i % 3], x = -66 + i * 11, z = (52 + (i * 7) % 12) * s; M.deco('box', c, 9, H, 9, x, H / 2 - 9, z, null, 0); for (let k = 0; k < 6; k++) M.deco('box', (k + i) % 3 ? '#ffe28a' : '#ff8fbd', 1.2, 1, 0.1, x - 2.6 + (k % 3) * 2.6, H - 12 - (k > 2 ? 3 : 0), z - s * 4.55, null, 0); if (i < 9) { const zz = -46 + i * 11.5; M.deco('box', c, 9, H, 9, (44 + (i * 5) % 9) * s, H / 2 - 9, zz, null, 0); for (let k = 0; k < 4; k++) M.deco('box', '#ffe28a', 0.1, 1, 1.2, (39.4 + (i * 5) % 9) * s, H - 12 - (k > 1 ? 3 : 0), zz - 1.5 + (k % 2) * 3, null, 0); } }
        for (const x of [-7, 7]) M.deco('cyl', '#17120f', 0.3, 5, 0.3, x, 2.5, (hz + 0.9) * s); M.sign(s > 0 ? 'VOTE PIGEON' : 'NO REFUNDS', 0, 5.6, (hz + 0.7) * s, 16, 3, facing(s), '#ff3b2f', '#fff');
      });
    } },

  { id: 'hotplate', name: 'Hot Plate', text: 'Kitchen worktop. Dinner is you.', gimmick: 'Hobs glow before they burn. The toasters are your way up.',
    hx: 20, hz: 24, sky: ['#ffd27a', '#fff6e0'], fog: '#fff0d0', sun: '#fff', amb: '#ffe3b8', grav: 1, auxY: 5.6,
    ground(g, w, h, m) { g.fillStyle = '#efe7dc'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d8ccbd'; let r = 23; const n = () => (r = r * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 30; i++) { g.lineWidth = 2 + n() * 8; g.beginPath(); let x = n() * w, y = n() * h; g.moveTo(x, y); for (let k = 0; k < 5; k++) g.lineTo(x += (n() - 0.3) * 160, y += (n() - 0.5) * 120); g.stroke(); } g.fillStyle = '#2a2733'; g.beginPath(); g.roundRect ? g.roundRect(w / 2 - 11 * m, h / 2 - 11.5 * m, 22 * m, 23 * m, 1.4 * m) : g.rect(w / 2 - 11 * m, h / 2 - 11.5 * m, 22 * m, 23 * m); g.fill(); g.strokeStyle = '#ffc21a'; g.lineWidth = 0.2 * m; g.beginPath(); g.arc(w / 2, h / 2, 5.4 * m, 0, 7); g.stroke(); },
    build(M) {
      const { hx, hz } = M; [[6.6, 6.6, 0], [-6.6, -6.6, 0], [-6.6, 6.6, 6], [6.6, -6.6, 6]].forEach(([x, z, ph]) => {
        const mt = new T3.MeshBasicMaterial({ color: '#4a4656' }), g = new T3.Group(); for (const q of [0.5, 1.2, 1.9, 2.6]) { const m = new T3.Mesh(new T3.RingGeometry(q, q + 0.42, 32), mt); m.rotation.x = -Math.PI / 2; g.add(m); } g.position.set(x, 0.025, z); M.group.add(g); const cold = new T3.Color('#4a4656'), warm = new T3.Color('#ff7a1a'), hot = new T3.Color('#ff2414'), h = { x, z, r: 3.1, at: T => (T + ph) % 12, on: T => h.at(T) > 8 }; M.hobs.push(h);
        M.syncs.push(T => { const a = h.at(T); if (a > 8) mt.color.copy(hot).multiplyScalar(0.9 + Math.sin(T * 20) * 0.1); else if (a > 5.5) mt.color.lerpColors(cold, warm, (a - 5.5) / 2.5); else mt.color.lerpColors(hot, cold, Math.min(1, a / 1.6)); });
      });
      M.sym(s => {
        // walk-in microwave, and a gingerbread house with an upstairs
        { const h = M.house(s, { x: 15.8, z: 0.6, w: 8, d: 9, col: '#dfe6ee', trim: '#17120f', floor: '#ffe28a', roof: '#c9d2dc', doorCol: '#17120f', open: [['w', -2.4, 2.4, 0, 'door'], ['w', 1.4, 3.4, 0, 'win'], ['s', -1.8, 2.4, 0, 'arch'], ['n', 1.6, 2.4, 0, 'win']], signs: [['PING O MATIC', 'w', 0, 3.1, 6.4, 0.65, '#17120f', '#36c26e']] });
          h.box(0.6, 0, 0.2, 3, 0.5, 3, '#fff', 'cyl'); h.box(0.6, 0.5, 0.2, 1.6, 1.3, 1.6, '#ff7a1a', 'cyl'); h.box(-2, 3.5, 1.6, 2.6, 1.6, 1.6, '#ff4f4f', 'sq'); h.deco('sq', '#b8692a', 1.6, 1.2, 0.4, -2, 5.2, 1.6); }
        M.pad(14 * s, 8.2 * s, 13, 0.4 * s, -4.2 * s, '#ffc21a'); M.steps(18.4 * s, 10.3 * s, 0, -s, 2.2, '#fff', '#8fdcd6'); M.bridge(14.6 * s, -3.9 * s, 14.6 * s, -11 * s, 3.5, 2.6, '#d9a566', '#a86a35');
        { const h = M.house(s, { x: -14.9, z: 15.2, w: 9, d: 8.4, floors: 2, cols: ['#b8692a', '#c97b3a'], col: '#b8692a', trim: '#fff', floor: '#f0cf96', roof: '#ff8fbd', doorCol: '#ff3b2f', open: [['n', 2.4, 2.4, 0, 'door'], ['e', 1.4, 2.4, 0, 'arch'], ['s', 1, 3, 0, 'win'], ['n', 0.3, 2.6, 1], ['e', 0, 3, 1, 'win'], ['s', 0.6, 2.6, 1, 'win']], up: [[0, 'w', -1]], signs: [['DO NOT LICK', 'e', 0, 3.1, 6, 0.75, '#ff3b2f', '#fff']] });
          for (let i = 0; i < 10; i++) { h.deco('sph', POP[i % 8], 0.55, 0.55, 0.4, -4 + i * 0.9, 6.2, -4.25, null, 0.02); h.deco('sph', POP[(i + 3) % 8], 0.4, 0.55, 0.55, 4.55, 6.2, -3.8 + i * 0.85, null, 0.02); } h.box(0.6, 0, 0.6, 1.4, 1, 1.4, '#ff4fa0', 'cyl'); h.box(3.2, 0, 3.1, 1.4, 1.8, 1.2, '#36c26e', 'sq'); h.box(1.4, 3.5, 0.8, 2, 1.1, 1, '#ffc21a', 'sq'); }
        const shaker = (x, z, c, t) => { M.box(x, 0, z, 1.7, 3, 1.7, c, 'cyl'); M.deco('sph', '#c9d2dc', 1.8, 1.2, 1.8, x, 3, z); M.sign(t, x, 1.5, z - s * 0.92, 1, 1, facing(s), c, INK); }; shaker(1.8 * s, 9 * s, '#fff', 'S'); shaker(-1.8 * s, 14.4 * s, '#ffc21a', 'M');
        M.box(-6 * s, 0, 14 * s, 2.4, 2, 2.4, '#1f7bff', 'cyl'); M.deco('tor', '#1f7bff', 1.7, 1.7, 1.3, -7.5 * s, 1.1, 14 * s); M.deco('cyl', '#5a3218', 2.1, 0.1, 2.1, -6 * s, 2.02, 14 * s, null, 0);
        M.box(11.6 * s, 0, 15.4 * s, 3.6, 3.8, 1.6, '#e6ff3f'); M.sign('GRIM FLAKES', 11.6 * s, 2.4, 15.4 * s - s * 0.86, 3.2, 1.2, facing(s), '#ff3b2f', '#fff');
M.box(6 * s, 0, 16.8 * s, 3.4, 1.3, 1.6, '#ff7a1a', 'sq');
        // tiled wall and window
        for (let j = 0; j < 4; j++) for (let i = 0; i < 14; i++) M.deco('box', (i + j) % 2 ? '#8fdcd6' : '#fff', 2.9, 1.9, 0.4, -19 + i * 2.95, 1 + j * 2, (hz + 0.3) * s, null, 0.02); for (let i = 0; i < 9; i++) M.deco('box', i % 2 ? '#ff9f6b' : '#ffc58f', 0.5, 7, 5.6, (hx + 0.3) * s, 3.5, -22.4 + i * 5.6);
        M.sign('MIND THE HOB', 0, 5.2, (hz - 0.05) * s, 11, 1.7, facing(s), '#ff3b2f', '#fff'); M.deco('cyl', '#c9d2dc', 5, 4.4, 5, -9 * s, 2.2, (hz + 4.4) * s); M.deco('sph', '#c9d2dc', 5, 2, 5, -9 * s, 4.6, (hz + 4.4) * s);
      });
    } },

  { id: 'lightsout', name: 'Lights Out', text: 'Last club open. Questionable wiring.', gimmick: 'The power cuts out. Dance on the floor to heal.',
    hx: 19, hz: 25, sky: ['#120b2e', '#4b1f78'], fog: '#3a1c63', sun: '#ffd0f0', amb: '#7a5cff', grav: 1, disco: 1, blackout: 1, auxY: 5,
    ground(g, w, h, m) { checker(g, w, h, m, '#3b2a63', '#33245a', 2); g.fillStyle = '#ff4fa0'; g.globalAlpha = 0.5; for (const x of [-13, 13]) g.fillRect(w / 2 + x * m - 0.1 * m, 0, 0.2 * m, h); g.globalAlpha = 1; },
    build(M) {
      const { hx, hz } = M; M.fence('#2b1d52', '#ff4fa0', 6.5);
      const cv = document.createElement('canvas'); cv.width = cv.height = 8; const g = cv.getContext('2d'), t = new T3.CanvasTexture(cv); t.magFilter = T3.NearestFilter; t.colorSpace = T3.SRGBColorSpace; const fl = new T3.Mesh(new T3.PlaneGeometry(12, 12), new T3.MeshBasicMaterial({ map: t })); fl.rotation.x = -Math.PI / 2; fl.position.y = 0.025; M.group.add(fl); let lastB = -1; const C = ['#ff4fa0', '#38c9ff', '#e6ff3f', '#ff7a1a', '#8a5cff', '#36c26e'];
      M.syncs.push(T => { const b = (T * 2.2) | 0; if (b === lastB) return; lastB = b; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = C[(x * 3 + y * 5 + b * ((x + y) % 2 ? 1 : 5)) % 6]; g.fillRect(x, y, 1, 1); } t.needsUpdate = true; });
      const ball = M.prop(b => { b.add('ball', '#e9f2ff', 2.2, 2.2, 2.2); for (let i = 0; i < 40; i++) { const y = 1 - (i + 0.5) / 20, q = Math.sqrt(1 - y * y), a = i * 2.4; b.add('box', ['#ff4fa0', '#38c9ff', '#fff', '#e6ff3f'][i % 4], 0.34, 0.34, 0.34, Math.cos(a) * q, y, Math.sin(a) * q, [a, a, 0], 0); } }); ball.position.y = 8.4; M.syncs.push(T => { ball.rotation.y = T * 0.8; }); M.deco('cyl', INK, 0.1, 4, 0.1, 0, 11, 0, null, 0);
      M.sym(s => {
        const amp = (x, z) => { M.box(x, 0, z, 2.6, 3.8, 1.8, '#17120f'); for (const y of [1, 2.7]) { M.deco('cyl', '#ff4fa0', 1.7, 0.1, 1.7, x, y, z - s * 0.92, [1.57, 0, 0], 0); M.deco('cyl', '#17120f', 1.2, 0.16, 1.2, x, y, z - s * 0.94, [1.57, 0, 0], 0); M.deco('cyl', '#e6ff3f', 0.4, 0.2, 0.4, x, y, z - s * 0.96, [1.57, 0, 0], 0); } }; amp(8 * s, 8 * s); amp(-8 * s, 8.6 * s);
        M.box(0, 0, 13.6 * s, 5, 1.4, 1.8, '#8a5cff'); for (const k of [-1.2, 1.2]) M.deco('cyl', INK, 1.4, 0.12, 1.4, k, 1.46, 13.6 * s); M.sign('DJ SOGGY', 0, 0.75, 13.6 * s - s * 0.96, 4.4, 1, facing(s), '#17120f', '#e6ff3f');
        // VIP room with a rooftop bar, and backstage with the good sofa upstairs
        { const h = M.house(s, { x: 14.6, z: -2.4, w: 8.4, d: 11, col: '#ff4fa0', trim: '#17120f', floor: '#8a5cff', roof: '#4b1f78', doorCol: '#ffc21a', open: [['w', -3.4, 2.4, 0, 'door'], ['w', 3.4, 2.4, 0, 'door'], ['w', 0, 3, 0, 'win'], ['s', -1.4, 2.4, 0, 'arch']], signs: [['VERY IMPORTANT PIGEONS', 'w', 0, 3.1, 8.6, 0.65, '#17120f', '#e6ff3f']] });
          h.split(0, 1.4); h.box(1, 0, 3.4, 3, 0.9, 1.1, '#38c9ff', 'sq'); h.box(0.8, 0, -3.2, 1.2, 1, 1.2, '#e6ff3f', 'cyl'); h.box(-0.6, 3.5, 0.8, 0.9, 1.1, 5, '#17120f'); h.deco('box', '#e6ff3f', 1.1, 0.12, 5.2, -0.6, 4.65, 0.8); }
        M.steps(16.8 * s, 8.3 * s, 0, -s, 2.4, '#8a5cff', '#ff4fa0'); M.bridge(12.6 * s, -7.9 * s, 12.6 * s, -10.8 * s, 3.5, 2.6, '#e6ff3f', '#17120f');
        { const h = M.house(s, { x: -14, z: 15, w: 9, d: 8.4, floors: 2, cols: ['#38c9ff', '#8a5cff'], col: '#38c9ff', trim: '#17120f', floor: '#4b1f78', roof: '#ff4fa0', doorCol: '#ff4fa0', open: [['n', 2.4, 2.4, 0, 'door'], ['e', 1.6, 2.4, 0, 'arch'], ['s', 1, 2.6, 0, 'win'], ['n', 1.4, 2.6, 1], ['e', 0, 3.4, 1, 'win'], ['s', 0.6, 2.4, 1, 'win']], up: [[0, 'w', -1]], signs: [['BACKSTAGE', 'e', 0, 3.1, 6, 0.8, '#17120f', '#38c9ff']] });
          h.box(0.6, 0, 0.6, 1.2, 1.9, 1.2, '#17120f'); h.box(3, 0, 3.1, 2, 1, 0.9, '#e6ff3f'); h.box(1.6, 3.5, 1.2, 2.8, 0.8, 1.2, '#ff7a1a', 'sq'); h.deco('sq', '#ff7a1a', 2.8, 1.5, 0.4, 1.6, 4.3, 1.9); } for (let i = 0; i < 6; i++) { M.deco('cyl', C[i], 0.34, 0.8, 0.34, 14 * s, 5.1, (-3.7 + i * 0.8) * s); M.deco('cyl', C[i], 0.14, 0.3, 0.14, 14 * s, 5.6, (-3.7 + i * 0.8) * s); }
        for (const [x, z] of [[11, 14.8], [-4.8, 17.6]]) { M.box(x * s, 0, z * s, 3.6, 1.2, 1.6, '#38c9ff', 'sq'); M.deco('sq', '#38c9ff', 3.8, 1.9, 0.6, x * s, 0.95, (z + 0.8) * s); } M.box(4.6 * s, 0, 17 * s, 1.4, 1.2, 1.4, '#ffc21a', 'cyl'); for (const x of [-8.6, 8.6]) M.box(x, 0, 12.4 * s, 0.6, 6.5, 0.6, '#8a5cff', 'cyl');
        M.sign(s > 0 ? 'NO TRAINERS' : 'TRAINERS ONLY', 0, 4.6, (hz - 0.05) * s, 12, 1.9, facing(s), '#17120f', '#ff4fa0');
      });
    } }
);
// how each map lifts the speaker clear of its scenery
for (const [id, y] of [['soldout', 3.6], ['lastbus', 5.6], ['softplay', 8.6]]) MAPS.find(m => m.id === id).auxY = y;
