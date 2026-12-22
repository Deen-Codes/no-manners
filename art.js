// Shapes, characters and guns. Everything is built from code: no model files.
const T3 = THREE, INK = '#17120f';

// ---- unit shapes -------------------------------------------------------
const SHAPES = (() => {
  // "sq" is a soft cube: a sphere pushed out towards a box
  const sq = new T3.SphereGeometry(0.5, 14, 10), p = sq.attributes.position, n = sq.attributes.normal, v = new T3.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    const k = Math.pow(v.x ** 4 + v.y ** 4 + v.z ** 4, 0.25);
    v.multiplyScalar(0.5 / k); p.setXYZ(i, v.x, v.y, v.z);
    v.set(v.x ** 3, v.y ** 3, v.z ** 3).normalize(); n.setXYZ(i, v.x, v.y, v.z);
  }
  return {
    box: new T3.BoxGeometry(1, 1, 1), sq, sph: new T3.SphereGeometry(0.5, 12, 9),
    cyl: new T3.CylinderGeometry(0.5, 0.5, 1, 14), cone: new T3.ConeGeometry(0.5, 1, 10),
    ball: new T3.IcosahedronGeometry(0.5, 1), tor: new T3.TorusGeometry(0.42, 0.1, 6, 16)
  };
})();

const GRAD = (() => { const t = new T3.DataTexture(new Uint8Array([120, 195, 255]), 3, 1, T3.RedFormat); t.minFilter = t.magFilter = T3.NearestFilter; t.needsUpdate = true; return t; })();
const MAT = new T3.MeshToonMaterial({ vertexColors: true, gradientMap: GRAD });
const LINE = new T3.MeshBasicMaterial({ color: INK, side: T3.BackSide });
LINE.onBeforeCompile = o => { o.fragmentShader = o.fragmentShader.replace('void main() {', 'void main() { if (1.0 / gl_FragCoord.w < 0.75) discard;'); }; // never let an outline cover the lens
const LINE_VM = new T3.MeshBasicMaterial({ color: INK, side: T3.BackSide, fog: false });
const LINE_ENEMY = new T3.MeshBasicMaterial({ color: '#ff2414', side: T3.BackSide, fog: false });
const LINE_GOLD = new T3.MeshBasicMaterial({ color: '#ffe100', side: T3.BackSide, fog: false });

// Collects many shapes into one mesh, plus a second mesh of slightly fatter copies for the ink outline
class Bld {
  constructor(line = 0.022) { this.line = line; this.f = { p: [], n: [], c: [], i: [] }; this.o = { p: [], i: [] }; }
  add(type, col, w, h, d, x = 0, y = 0, z = 0, r, line = this.line) {
    const g = SHAPES[type], q = new T3.Quaternion(); if (r) q.setFromEuler(new T3.Euler(...r));
    const pos = new T3.Vector3(x, y, z), m = new T3.Matrix4().compose(pos, q, new T3.Vector3(w, h, d));
    const nm = new T3.Matrix3().getNormalMatrix(m), c = new T3.Color(col), v = new T3.Vector3();
    const P = g.attributes.position, N = g.attributes.normal, F = this.f, b = F.p.length / 3;
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(m); F.p.push(v.x, v.y, v.z);
      v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); F.n.push(v.x, v.y, v.z); F.c.push(c.r, c.g, c.b);
    }
    const idx = g.index ? g.index.array : [...Array(P.count).keys()];
    for (const i of idx) F.i.push(i + b);
    if (line) {
      const O = this.o, ob = O.p.length / 3; m.compose(pos, q, new T3.Vector3(w + line * 2, h + line * 2, d + line * 2));
      for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m); O.p.push(v.x, v.y, v.z); }
      for (const i of idx) O.i.push(i + ob);
    }
    return this;
  }
  build(mat = MAT, line = LINE) {
    const grp = new T3.Group(), g = new T3.BufferGeometry(), F = this.f;
    g.setAttribute('position', new T3.Float32BufferAttribute(F.p, 3)); g.setAttribute('normal', new T3.Float32BufferAttribute(F.n, 3));
    g.setAttribute('color', new T3.Float32BufferAttribute(F.c, 3)); g.setIndex(F.i);
    grp.add(new T3.Mesh(g, mat));
    if (this.o.i.length) {
      const o = new T3.BufferGeometry(); o.setAttribute('position', new T3.Float32BufferAttribute(this.o.p, 3)); o.setIndex(this.o.i);
      const m = new T3.Mesh(o, line); m.userData.line = 1; grp.add(m);
    }
    return grp;
  }
}
function disposeTree(o) { o.traverse(m => { if (m.geometry) m.geometry.dispose(); if (m.material && m.material.map) { m.material.map.dispose(); m.material.dispose(); } }); }

// ---- characters --------------------------------------------------------
// Each draws into named parts. Head origin is the neck, torso origin the hips, legs the hip joint, arms the shoulder.
function legs(p, trouser, shoe, sole, w = 0.27, bare) { // thigh swings from the hip, shin and shoe from the knee
  for (const [t, k] of [[p.legL, p.kneeL], [p.legR, p.kneeR]]) {
    t.add('sq', trouser, w, 0.36, w + 0.04, 0, -0.13, 0);
    if (bare) k.add('cyl', bare, 0.14, 0.28, 0.14, 0, -0.1, 0); else k.add('sq', trouser, w - 0.02, 0.32, w + 0.02, 0, -0.1, 0);
    k.add('sq', shoe, 0.27, 0.17, 0.44, 0, -0.25, 0.06); k.add('sq', sole, 0.3, 0.08, 0.47, 0, -0.325, 0.06);
  }
}
function arms(p, sleeve, hand, w = 0.22) {
  for (const a of [p.armL, p.armR]) { a.add('sq', sleeve, w, 0.44, w, 0, -0.18, 0); a.add('sph', hand, 0.2, 0.2, 0.2, 0, -0.46, 0); }
}
const CREW = [
  { id: 'pidge', face: { side: 1, eye: [0.46, 0.13, 0.3, 0.2], brow: [0.62, 0.24, 0.23], rest: 'none' }, name: 'Pidge', field: '#ff7a1a', bio: 'Rules the high street. Owes nobody a chip.', ab: 'Flap', abText: 'huge leap, then glide', cd: 9,
    skins: [['#1f7bff', '#ffffff', '#e6ff3f'], ['#17120f', '#ff3b2f', '#ffc21a'], ['#00a88f', '#ffd6e4', '#ff4fa0']],
    make(p, [a, b, c]) {
      legs(p, a, '#fff', c); arms(p, a, '#8d97a8');
      p.torso.add('sq', a, 0.72, 0.66, 0.5, 0, 0.32, 0).add('box', b, 0.06, 0.56, 0.02, 0, 0.32, 0.25, null, 0).add('sq', b, 0.76, 0.1, 0.53, 0, 0.42, 0, null, 0)
        .add('sq', c, 0.46, 0.2, 0.2, 0.06, 0.1, 0.27, [0, 0, -0.12]).add('sq', '#8d97a8', 0.36, 0.1, 0.44, 0, 0.12, -0.38, [0.5, 0, 0]);
      p.head.add('cyl', '#1fa184', 0.42, 0.2, 0.42, 0, 0.06, 0).add('cyl', '#8b5fbf', 0.45, 0.07, 0.45, 0, -0.02, 0).add('tor', '#ffc21a', 0.62, 0.62, 0.5, 0, -0.05, 0.05, [1.25, 0, 0])
        .add('sph', '#8d97a8', 0.66, 0.68, 0.7, 0, 0.42, 0).add('cone', '#ffb02e', 0.2, 0.34, 0.2, 0, 0.34, 0.45, [1.75, 0, 0]).add('sph', '#fff', 0.17, 0.1, 0.12, 0, 0.44, 0.35)
        .add('sq', c, 0.5, 0.16, 0.5, 0, 0.74, -0.02).add('sq', c, 0.44, 0.06, 0.36, 0, 0.7, -0.36);
    } },
  { id: 'nan', face: { eye: [0.38, 0.29, 0.15, 0.13], brow: [0.5, 0.33, 0.16], mouth: [0.16, 0.28, 0.2], lip: '#c4204f', col: '#d9d2ea' }, name: 'Nan Drip', field: '#e8327c', bio: '74. Banned from bingo. Still undefeated.', ab: 'Cuppa', abText: 'one brew, 55 health back', cd: 14,
    skins: [['#ff4fa0', '#e6ff3f', '#38c9ff'], ['#17120f', '#ff7a1a', '#ff3b2f'], ['#36c26e', '#ffffff', '#ffb0d2']],
    make(p, [a, b, c]) {
      const s = '#f2bf9d'; legs(p, '#cbb9a7', b, '#fff', 0.24); arms(p, a, s, 0.3);
      for (const [y, w] of [[0.1, 0.86], [0.27, 0.92], [0.44, 0.9], [0.59, 0.78]]) p.torso.add('sq', a, w, 0.24, w * 0.7, 0, y, 0);
      p.torso.add('box', b, 0.06, 0.6, 0.04, 0, 0.32, 0.32, null, 0).add('sq', b, 0.34, 0.28, 0.14, 0.52, 0.06, 0.05).add('tor', b, 0.3, 0.42, 0.3, 0.52, 0.26, 0.05);
      p.head.add('sq', s, 0.62, 0.6, 0.58, 0, 0.36, 0).add('sph', '#f3f0ff', 0.74, 0.5, 0.66, 0, 0.55, -0.07).add('sph', s, 0.12, 0.12, 0.14, 0, 0.3, 0.31);
      for (let i = 0; i < 3; i++) for (const z of [0.16, -0.14]) p.head.add('cyl', c, 0.17, 0.24, 0.17, (i - 1) * 0.24, 0.79 - Math.abs(i - 1) * 0.07, z, [0, 0, 1.57]);
      for (const k of [-1, 1]) p.head.add('tor', b, 0.34, 0.32, 0.3, k * 0.16, 0.38, 0.33, null, 0.01);
    } },
  { id: 'fizz', face: { eye: [0.38, 0.27, 0.15, 0.13], brow: [0.52, 0.27, 0.15], mouth: [0.18, 0.27, 0.2], lip: '#c4204f' }, name: 'Fizz', field: '#00a6d6', bio: 'Eight wheels, no brakes, terrible attitude.', ab: 'Skate', abText: 'double speed for 4 seconds', cd: 12,
    skins: [['#ffc21a', '#ff3b2f', '#ff4fa0'], ['#e6ff3f', '#17120f', '#1f7bff'], ['#ffffff', '#ff7a1a', '#36c26e']],
    make(p, [a, b, c]) {
      const s = '#7a4327'; legs(p, b, a, '#fff', 0.26, s); arms(p, s, s, 0.17);
      for (const l of [p.kneeL, p.kneeR]) for (const z of [-0.08, 0.2]) l.add('cyl', c, 0.13, 0.26, 0.13, 0, -0.36, z, [0, 0, 1.57]);
      p.torso.add('sq', a, 0.66, 0.46, 0.44, 0, 0.44, 0).add('sq', s, 0.5, 0.2, 0.36, 0, 0.17, 0).add('sq', b, 0.6, 0.16, 0.42, 0, 0.05, 0).add('sq', b, 0.24, 0.24, 0.04, 0, 0.46, 0.21, null, 0);
      p.head.add('sq', s, 0.6, 0.58, 0.56, 0, 0.36, 0).add('sph', c, 0.68, 0.42, 0.62, 0, 0.56, -0.06);
      for (const k of [-1, 1]) p.head.add('sph', c, 0.5, 0.5, 0.5, k * 0.42, 0.8, -0.08).add('cyl', b, 0.3, 0.13, 0.3, k * 0.34, 0.36, 0, [0, 0, 1.57]);
      p.head.add('tor', b, 0.8, 0.72, 0.4, 0, 0.44, 0.02);
    } },
  { id: 'toast', face: { eye: [0.52, 0.18, 0.17, 0.15], brow: [0.67, 0.19, 0.17], mouth: [0.27, 0.19, 0.26], col: '#8a4d1c' }, name: 'Big Toast', field: '#c8341f', bio: 'Golden on the outside. Unhinged in the middle.', ab: 'Butter up', abText: '45 extra armour', cd: 15,
    skins: [['#36c26e', '#17120f', '#ffc21a'], ['#ff4fa0', '#ffffff', '#38c9ff'], ['#4a413b', '#e6ff3f', '#ff7a1a']],
    make(p, [a, b, c]) {
      legs(p, b, c, '#fff', 0.3); arms(p, a, '#f3cf8e', 0.29);
      p.torso.add('sq', a, 0.88, 0.76, 0.6, 0, 0.32, 0).add('sq', a, 0.5, 0.24, 0.1, 0, 0.15, 0.3).add('sq', a, 0.7, 0.26, 0.5, 0, 0.66, -0.12).add('cyl', '#fff', 0.03, 0.24, 0.03, 0.11, 0.5, 0.32, null, 0.01).add('cyl', '#fff', 0.03, 0.2, 0.03, -0.11, 0.52, 0.32, null, 0.01);
      p.head.add('sq', '#b8692a', 0.86, 0.72, 0.3, 0, 0.42, 0).add('sph', '#b8692a', 0.56, 0.4, 0.3, -0.2, 0.76, 0).add('sph', '#b8692a', 0.56, 0.4, 0.3, 0.2, 0.76, 0)
        .add('sq', '#f7d796', 0.74, 0.62, 0.08, 0, 0.44, 0.14, null, 0).add('sph', '#f7d796', 0.44, 0.28, 0.08, -0.18, 0.75, 0.13, null, 0).add('sph', '#f7d796', 0.44, 0.28, 0.08, 0.18, 0.75, 0.13, null, 0)
        .add('sq', '#ffe45c', 0.3, 0.12, 0.26, 0.08, 1, 0.02, [0, 0.4, -0.1]);
    } },
  { id: 'duchess', face: { brow: [0.585, 0.3, 0.14], mouth: [0.2, 0.26, 0.18], lip: '#c4204f', col: '#e9dfc0', rest: 'flat' }, name: 'Duchess', field: '#1c8a63', bio: 'Front row at every show. Never clapped once.', ab: 'Blanked', abText: 'hurts and slows everyone nearby', cd: 13,
    skins: [['#fff3dc', '#17120f', '#ff3b2f'], ['#ff4fa0', '#fff', '#e6ff3f'], ['#38c9ff', '#ff7a1a', '#ffc21a']],
    make(p, [a, b, c]) {
      const s = '#a86a42'; legs(p, b, b, c, 0.23); arms(p, a, s, 0.32);
      p.torso.add('sq', c, 0.5, 0.62, 0.36, 0, 0.32, 0.06);
      for (const k of [-1, 1]) for (let i = 0; i < 4; i++) p.torso.add('ball', a, 0.44, 0.36, 0.5, k * (0.32 - i * 0.015), 0.62 - i * 0.2, -0.03);
      p.torso.add('ball', a, 0.86, 0.36, 0.5, 0, 0.66, -0.16).add('ball', a, 0.7, 0.8, 0.4, 0, 0.26, -0.2);
      p.head.add('sq', s, 0.54, 0.66, 0.54, 0, 0.42, 0).add('sph', '#f5efda', 0.58, 0.4, 0.58, 0, 0.62, -0.03).add('sq', INK, 0.6, 0.17, 0.2, 0, 0.45, 0.22).add('box', c, 0.5, 0.03, 0.02, 0, 0.49, 0.325, null, 0)
        .add('sph', s, 0.09, 0.12, 0.12, 0, 0.33, 0.28);
      for (const k of [-1, 1]) p.head.add('tor', '#ffc21a', 0.24, 0.28, 0.2, k * 0.31, 0.24, 0, [0, 1.57, 0]);
    } },
  { id: 'lag', face: { px: '#5cffc6', eye: [0.5, 0.335, 0.15, 0.13], mouth: [0.33, 0.335, 0.28] }, name: 'Lag', field: '#ffb400', bio: 'Not late. Just buffering.', ab: 'Blink', abText: 'skip 8 metres forward', cd: 7,
    skins: [['#ff3b2f', '#3d6fc9', '#fff'], ['#fff', '#17120f', '#ff4fa0'], ['#36c26e', '#ff7a1a', '#17120f']],
    make(p, [a, b, c]) {
      const s = '#d99a6c'; legs(p, b, c, '#17120f', 0.34, s); arms(p, a, s, 0.24);
      p.torso.add('sq', a, 0.8, 0.66, 0.5, 0, 0.32, 0); for (const x of [-0.24, 0, 0.24]) p.torso.add('box', c, 0.09, 0.56, 0.02, x, 0.32, 0.25, null, 0);
      p.head.add('sq', '#e9dfc9', 0.86, 0.72, 0.66, 0, 0.42, -0.04).add('sq', '#cfc2a6', 0.56, 0.5, 0.3, 0, 0.42, -0.4).add('sq', '#10302a', 0.7, 0.54, 0.1, 0, 0.44, 0.28)
        .add('cyl', INK, 0.03, 0.44, 0.03, 0.14, 0.96, -0.05, [0, 0, -0.4], 0).add('cyl', INK, 0.03, 0.44, 0.03, -0.14, 0.96, -0.05, [0, 0, 0.4], 0).add('sph', a, 0.13, 0.13, 0.13, 0.23, 1.16, -0.05).add('sph', a, 0.13, 0.13, 0.13, -0.23, 1.16, -0.05);
    } }
];

CREW.push(
  { id: 'army', face: { eye: [0.36, 0.265, 0.13, 0.11], white: '#6fce5c', dot: '#17451a', brow: [0.46, 0.27, 0.13], mouth: [0.17, 0.265, 0.18], lip: '#17451a', col: '#1d5a20' }, name: 'Sgt. Plastic', field: '#8a9a2b', bio: 'Left in a sandpit in 1998. Still at war.', ab: 'Go stiff', abText: 'nothing hurts for 2 seconds, or until you shoot', cd: 13,
    skins: [['#3f9b35', '#357f2d', '#2f7328'], ['#c9a86a', '#ab8a4f', '#8f7340'], ['#5b7fa6', '#486688', '#3a536f']],
    make(p, [a, b, c]) { // one colour of plastic, like the toy
      legs(p, b, c, c, 0.27); arms(p, a, a, 0.23);
      p.torso.add('sq', a, 0.7, 0.66, 0.46, 0, 0.32, 0).add('sq', c, 0.74, 0.12, 0.5, 0, 0.06, 0); for (const k of [-1, 1]) p.torso.add('sq', c, 0.2, 0.2, 0.12, k * 0.18, 0.4, 0.24).add('sq', c, 0.18, 0.18, 0.14, k * 0.24, 0.08, 0.26);
      p.torso.add('sq', b, 0.5, 0.52, 0.24, 0, 0.36, -0.3).add('cyl', c, 0.2, 0.56, 0.2, 0, 0.66, -0.3, [0, 0, 1.57]).add('box', b, 0.09, 0.62, 0.03, -0.2, 0.34, 0.235, [0, 0, 0.16], 0);
      p.head.add('sq', a, 0.56, 0.56, 0.54, 0, 0.32, 0).add('sph', b, 0.82, 0.62, 0.86, 0, 0.55, -0.02).add('cyl', b, 0.92, 0.07, 0.96, 0, 0.5, 0).add('sq', c, 0.13, 0.24, 0.06, 0.34, 0.24, 0.12, [0, 0.9, 0]).add('sq', c, 0.13, 0.24, 0.06, -0.34, 0.24, 0.12, [0, -0.9, 0]).add('sph', a, 0.12, 0.1, 0.12, 0, 0.27, 0.28);
    } },
  { id: 'cuddz', face: { eye: [0.45, 0.365, 0.18, 0.13], bead: 1, brow: [0.565, 0.375, 0.17], mouth: [0.21, 0.42, 0.16] }, name: 'Cuddz', field: '#b43fd1', bio: 'Soft to touch. Do not touch.', ab: 'Bear hug', abText: 'yanks nearby enemies in and squeezes', cd: 12,
    skins: [['#ff7fc0', '#ffd3ea', '#e6ff3f'], ['#8fd8ff', '#ffffff', '#ff7a1a'], ['#c69cff', '#fff1a8', '#36c26e']],
    make(p, [a, b, c]) {
      for (const [t, k] of [[p.legL, p.kneeL], [p.legR, p.kneeR]]) { t.add('sph', a, 0.36, 0.42, 0.38, 0, -0.12, 0); k.add('sph', a, 0.34, 0.34, 0.36, 0, -0.1, 0).add('sq', a, 0.34, 0.2, 0.46, 0, -0.25, 0.05).add('sph', b, 0.2, 0.05, 0.26, 0, -0.33, 0.12, null, 0); }
      for (const m of [p.armL, p.armR]) m.add('sph', a, 0.3, 0.54, 0.3, 0, -0.18, 0).add('sph', a, 0.27, 0.26, 0.27, 0, -0.44, 0).add('sph', b, 0.15, 0.06, 0.15, 0, -0.56, 0, null, 0);
      p.torso.add('sph', a, 0.94, 0.88, 0.76, 0, 0.34, 0).add('sph', b, 0.6, 0.62, 0.3, 0, 0.3, 0.26, null, 0).add('sph', a, 0.24, 0.24, 0.24, 0, 0.12, -0.42).add('tor', '#ffc21a', 0.7, 0.7, 0.6, 0, 0.66, 0.06, [1.35, 0, 0]).add('sq', '#ffc21a', 0.2, 0.24, 0.06, 0, 0.42, 0.42);
      for (let i = 0; i < 3; i++) p.torso.add('box', INK, 0.09, 0.02, 0.02, -0.2, 0.2 + i * 0.07, 0.39, [0, 0, 0.3], 0);
      p.head.add('sph', a, 0.9, 0.8, 0.78, 0, 0.42, 0).add('sph', b, 0.44, 0.34, 0.32, 0, 0.28, 0.27).add('sq', INK, 0.15, 0.1, 0.1, 0, 0.36, 0.42, null, 0); for (const k of [-1, 1]) p.head.add('sph', a, 0.36, 0.36, 0.22, k * 0.34, 0.76, -0.02).add('sph', b, 0.21, 0.21, 0.1, k * 0.34, 0.76, 0.08, null, 0);
      p.head.add('sq', c, 0.76, 0.12, 0.68, 0, 0.67, -0.01, [0.06, 0, 0.04]);
    } }
);

// ---- faces -------------------------------------------------------------
// Eyes, pupils, brows and mouth are separate little meshes, so a face can blink, glance and change its mind
const MOODS = { // eye open, pupil size, brow height, brow slant, mouth
  idle: [1, 1, 0, 0, null], happy: [0.82, 1.05, 0.05, 0.12, 'grin'], angry: [0.72, 0.9, -0.05, -0.5, 'grit'], shock: [1.35, 0.6, 0.1, 0.15, 'o'], smug: [0.5, 1, 0.02, -0.12, 'smile'], sad: [0.8, 1.1, 0.03, 0.5, 'sad'], love: [1.15, 1.45, 0.06, 0.2, 'smile']
};
function makeFace(F) {
  const g = new T3.Group(), f = { g, F, v: [1, 1, 0, 0], mouths: {}, seed: Math.random() * 10 }, part = fn => { const b = new Bld(0); fn(b); const m = b.build().children[0]; g.add(m); return m; }, D = F.px || F.lip || INK;
  if (F.eye) {
    const [y, z, gap, s] = F.eye;
    f.eyes = part(b => { for (const k of [-1, 1]) { if (F.px) b.add('box', F.px, s, s * 1.3, 0.03, k * gap); else if (F.side) b.add('sph', INK, 0.1, s + 0.05, s + 0.05, k * gap * 0.97).add('sph', '#ff6a1a', 0.12, s, s, k * gap * 0.97); else if (F.bead) b.add('sph', INK, s, s * 1.15, 0.09, k * gap).add('sph', '#fff', s * 0.34, s * 0.34, 0.05, k * gap + s * 0.2, s * 0.28, 0.04); else b.add('sph', F.dot || INK, s * 1.2, s * 1.5, 0.05, k * gap, 0, -0.012).add('sph', F.white || '#fff', s, s * 1.28, 0.06, k * gap); } }); f.eyes.position.set(0, y, z);
    if (!F.px && !F.bead) f.pup = [-1, 1].map(k => { const m = part(b => F.side ? b.add('sph', INK, 0.06, s * 0.52, s * 0.52) : b.add('sph', F.dot || INK, s * 0.52, s * 0.74, 0.05)); m.position.set(k * (F.side ? gap + 0.05 : gap), y, z + (F.side ? 0.02 : 0.024)); m.userData.k = k; return m; });
  }
  if (F.brow) { const [y, z, gap] = F.brow; f.brows = [-1, 1].map(k => { const m = part(b => b.add('sq', F.col || INK, 0.17, 0.045, 0.05)); m.position.set(k * gap, y, z); if (F.side) m.rotation.y = k * 0.7; return m; }); }
  if (F.mouth) {
    const [y, z, w] = F.mouth, add = (n, fn) => { const m = f.mouths[n] = part(fn); m.position.set(0, y, z); m.visible = false; }, t = F.px ? 'box' : 'sq', curve = (b, u) => b.add(t, D, w * 0.52, 0.045, 0.04, 0, -0.018 * u, 0).add(t, D, w * 0.32, 0.045, 0.04, -w * 0.36, 0.012 * u, 0, [0, 0, -0.6 * u]).add(t, D, w * 0.32, 0.045, 0.04, w * 0.36, 0.012 * u, 0, [0, 0, 0.6 * u]);
    add('flat', b => b.add(t, D, w * 0.85, 0.045, 0.04)); add('smile', b => curve(b, 1)); add('sad', b => curve(b, -1)); add('o', b => b.add(F.px ? 'box' : 'sph', D, w * 0.6, w * 0.75, 0.05, 0, -0.02, 0)); add('grit', b => { b.add(t, D, w * 1.05, 0.11, 0.04); if (!F.px) b.add('box', '#fff', w * 0.86, 0.055, 0.045); });
    add('grin', b => { b.add(t, D, w * 1.1, 0.13, 0.04, 0, -0.01, 0); if (!F.px) b.add('sq', '#fff', w * 0.92, 0.045, 0.05, 0, 0.025, 0).add('sph', '#ff6f91', w * 0.5, 0.05, 0.05, 0, -0.045, 0.002); });
  }
  f.set = (mood, t, dt, gx = 0, gy = 0) => { // glance is roughly -1 to 1 each way
    const m = MOODS[mood] || MOODS.idle, k = 1 - Math.exp(-dt * 16), v = f.v; for (let i = 0; i < 4; i++) v[i] += (m[i] - v[i]) * k; const bl = (t * 0.31 + f.seed) % 1, open = bl < 0.035 || (bl > 0.05 && bl < 0.07 && f.seed > 5) ? 0.2 : v[0], shut = open === 0.2 && !F.bead && !F.px;
    if (f.eyes) f.eyes.scale.y = open; if (f.pup) for (const m of f.pup) { m.scale.set(F.side ? 1 : shut ? 2.1 : v[1], shut ? 0.3 : Math.min(v[1], open), F.side ? v[1] : 1); m.position.y = F.eye[0] + gy * 0.02; if (F.side) m.position.z = F.eye[1] + 0.02 + gx * 0.03; else m.position.x = m.userData.k * F.eye[2] + gx * 0.024; }
    if (f.brows) f.brows.forEach((b, i) => { const s = i ? 1 : -1; b.position.y = F.brow[0] + v[2] + (mood === 'smug' && i ? 0.045 : 0); b.rotation.z = -s * v[3]; });
    const want = m[4] || F.rest || 'smile'; if (f.now !== want) { f.now = want; for (const n in f.mouths) f.mouths[n].visible = n === want; }
  };
  f.set('idle', 0, 1); return f;
}

// ---- guns --------------------------------------------------------------
const GUNS = [
  { id: 'yapper', name: 'The Yapper', text: 'Never shuts up. Best up close.', dmg: 12, rate: 780, mag: 34, reload: 1.5, spread: 0.028, range: 30, zoom: 1.25, move: 1.08, bot: 9, snd: [520, 0.07, 0.5],
    stat: [35, 95, 40], make(b) { b.add('sq', '#ff4fa0', 0.16, 0.22, 0.6, 0, 0, 0).add('cyl', '#fff', 0.1, 0.26, 0.1, 0, 0.02, 0.4, [1.57, 0, 0]).add('sq', '#e6ff3f', 0.11, 0.4, 0.14, 0, -0.26, 0.12).add('cone', '#ff4fa0', 0.24, 0.16, 0.24, 0, 0.02, 0.54, [-1.57, 0, 0]); } },
  { id: 'main', name: 'Main Character', text: 'Does everything. Knows it.', dmg: 19, rate: 540, mag: 28, reload: 1.8, spread: 0.014, range: 60, zoom: 1.6, move: 1, bot: 16, snd: [340, 0.1, 0.6],
    stat: [55, 70, 70], make(b) { b.add('sq', '#1f7bff', 0.17, 0.24, 0.72, 0, 0, 0.04).add('cyl', '#fff', 0.09, 0.46, 0.09, 0, 0.03, 0.62, [1.57, 0, 0]).add('sq', '#ff7a1a', 0.13, 0.34, 0.16, 0, -0.24, 0.16, [0.3, 0, 0]).add('sq', '#17120f', 0.1, 0.1, 0.28, 0, 0.18, 0.06).add('sq', '#ff7a1a', 0.15, 0.2, 0.22, 0, -0.02, -0.38); } },
  { id: 'bigtalk', name: 'Big Talk', text: 'All chat until someone gets close.', dmg: 11, pellets: 9, rate: 78, mag: 6, reload: 2.1, spread: 0.075, range: 19, zoom: 1.2, move: 1, bot: 5, snd: [150, 0.22, 1],
    stat: [95, 25, 20], make(b) { for (const x of [-0.07, 0.07]) b.add('cyl', '#36c26e', 0.15, 0.8, 0.15, x, 0.03, 0.36, [1.57, 0, 0]); b.add('sq', '#ffc21a', 0.3, 0.2, 0.3, 0, -0.03, 0.34).add('sq', '#ff3b2f', 0.2, 0.26, 0.36, 0, -0.03, -0.18); } },
  { id: 'receipt', name: 'Read Receipt', text: 'They will know you saw them.', dmg: 80, rate: 58, mag: 5, reload: 2.3, spread: 0.002, hip: 0.03, range: 120, zoom: 3, move: 0.94, bot: 24, snd: [210, 0.3, 1],
    stat: [100, 15, 100], make(b) { b.add('sq', '#fff', 0.15, 0.2, 0.7, 0, 0, 0).add('cyl', '#17120f', 0.07, 0.9, 0.07, 0, 0.03, 0.74, [1.57, 0, 0]).add('cyl', '#ff3b2f', 0.16, 0.42, 0.16, 0, 0.2, 0.04, [1.57, 0, 0]).add('cyl', '#38c9ff', 0.13, 0.04, 0.13, 0, 0.2, 0.26, [1.57, 0, 0]).add('sq', '#ff3b2f', 0.14, 0.24, 0.26, 0, -0.04, -0.4).add('cyl', '#ff3b2f', 0.13, 0.14, 0.13, 0, 0.03, 1.18, [1.57, 0, 0]); } },
  { id: 'foul', name: 'Party Foul', text: 'Lobs a confetti bomb. Clears the room.', dmg: 82, rate: 66, mag: 4, reload: 2.4, spread: 0.01, range: 50, zoom: 1.3, move: 0.95, bot: 13, shell: true, snd: [110, 0.2, 0.8],
    stat: [90, 20, 45], make(b) { b.add('cyl', '#ffc21a', 0.3, 0.7, 0.3, 0, 0.04, 0.3, [1.57, 0, 0]).add('cyl', '#ff4fa0', 0.36, 0.12, 0.36, 0, 0.04, 0.64, [1.57, 0, 0]).add('cyl', '#ff4fa0', 0.34, 0.22, 0.34, 0, 0.0, 0.02, [1.57, 0, 0]).add('sq', '#1f7bff', 0.16, 0.24, 0.34, 0, -0.04, -0.24); } },
  { id: 'side', name: 'Side Eye', text: 'Your backup.', dmg: 23, rate: 290, mag: 12, reload: 1.1, spread: 0.014, range: 40, zoom: 1.4, move: 1.1, bot: 12, snd: [420, 0.09, 0.6],
    stat: [50, 45, 55], make(b) { b.add('sq', '#ffc21a', 0.13, 0.16, 0.44, 0, 0.04, 0.1).add('sq', '#17120f', 0.11, 0.24, 0.13, 0, -0.12, -0.02, [-0.2, 0, 0]); } }
];
const PRIMARY = GUNS.slice(0, 5), SIDE = 5;

// ---- hats: only ever earned by playing ---------------------------------
const HATS = [
  { n: 'No hat', make() {} },
  { n: 'Traffic cone', make(b) { b.add('sq', '#ff6a1a', 0.62, 0.08, 0.62, 0, 0.03, 0).add('cone', '#ff6a1a', 0.46, 0.66, 0.46, 0, 0.38, 0).add('cyl', '#fff', 0.31, 0.12, 0.31, 0, 0.3, 0, null, 0); } },
  { n: 'Tiny crown', make(b) { b.add('cyl', '#ffd21a', 0.4, 0.16, 0.4, 0, 0.1, 0); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; b.add('cone', '#ffd21a', 0.13, 0.2, 0.13, Math.cos(a) * 0.16, 0.25, Math.sin(a) * 0.16).add('sph', '#ff3b2f', 0.07, 0.07, 0.07, Math.cos(a) * 0.16, 0.36, Math.sin(a) * 0.16, null, 0.012); } } },
  { n: 'Propeller cap', make(b) { b.add('sph', '#1f7bff', 0.6, 0.36, 0.6, 0, 0.04, 0).add('sph', '#ff3b2f', 0.2, 0.4, 0.62, 0, 0.04, 0, null, 0).add('cyl', INK, 0.04, 0.2, 0.04, 0, 0.3, 0, null, 0).add('sq', '#ffc21a', 0.7, 0.04, 0.14, 0, 0.4, 0, [0, 0.6, 0]); } },
  { n: 'Fried egg', make(b) { b.add('sph', '#fff', 0.78, 0.1, 0.7, 0, 0.06, 0).add('sph', '#fff', 0.4, 0.09, 0.4, 0.26, 0.05, 0.2).add('sph', '#ffb400', 0.3, 0.2, 0.3, 0, 0.13, 0); } },
  { n: 'Halo', make(b) { b.add('tor', '#ffe45c', 0.74, 0.74, 0.8, 0, 0.36, 0, [1.57, 0, 0]); } },
  { n: 'Goldfish bowl', make(b) { b.add('sph', '#8fe0ff', 0.6, 0.52, 0.6, 0, 0.24, 0).add('cyl', '#fff', 0.42, 0.05, 0.42, 0, 0.49, 0).add('sph', '#ff7a1a', 0.26, 0.16, 0.12, 0, 0.24, 0.27).add('cone', '#ff7a1a', 0.15, 0.13, 0.06, 0.17, 0.24, 0.26, [0, 0, 1.57]); } },
  { n: 'Chef hat', make(b) { b.add('cyl', '#fff', 0.46, 0.24, 0.46, 0, 0.1, 0); for (const [x, z] of [[-0.14, 0], [0.14, 0], [0, 0.13], [0, -0.13]]) b.add('sph', '#fff', 0.4, 0.34, 0.4, x, 0.32, z); } },
  { n: 'Shark', make(b) { b.add('cone', '#6f8fb5', 0.42, 0.56, 0.16, 0, 0.24, -0.04, [-0.35, 0, 0]).add('sph', '#6f8fb5', 0.5, 0.18, 0.7, 0, 0.02, 0); } },
  { n: 'Wet floor sign', make(b) { for (const k of [-1, 1]) b.add('sq', '#ffd21a', 0.44, 0.66, 0.05, 0, 0.32, k * 0.13, [k * -0.38, 0, 0]).add('box', INK, 0.22, 0.06, 0.03, 0, 0.34, k * 0.16, [k * -0.38, 0, 0], 0).add('box', INK, 0.22, 0.06, 0.03, 0, 0.22, k * 0.205, [k * -0.38, 0, 0], 0); } },
  { n: 'Disco ball', make(b) { b.add('ball', '#e9f2ff', 0.52, 0.52, 0.52, 0, 0.34, 0); for (let i = 0; i < 16; i++) { const y = 1 - (i + 0.5) / 8, q = Math.sqrt(1 - y * y), a = i * 2.4; b.add('box', ['#ff4fa0', '#38c9ff', '#e6ff3f', '#fff'][i % 4], 0.1, 0.1, 0.1, Math.cos(a) * q * 0.23, 0.34 + y * 0.23, Math.sin(a) * q * 0.23, [a, a, 0], 0); } } }
];
const HAT_Y = [0.8, 0.9, 0.76, 0.98, 0.8, 0.77, 0.84, 0.78];

function makeRig(ci, skin, gunIdx, line = LINE, hat = 0) {
  const p = {}; for (const k of ['torso', 'head', 'legL', 'legR', 'kneeL', 'kneeR', 'footL', 'footR', 'armL', 'armR']) p[k] = new Bld();
  for (const k of ['L', 'R']) { const kn = p['knee' + k], put = kn.add; kn.add = function (t, col, w, h, d, x = 0, y = 0, z = 0, ...q) { if (y <= -0.2) p['foot' + k].add(t, col, w, h, d, x, y + 0.26, z, ...q); else put.call(kn, t, col, w, h, d, x, y, z, ...q); return kn; }; } // shoes hang off an ankle, so they can stay flat
  CREW[ci].make(p, Array.isArray(skin) ? skin : CREW[ci].skins[skin]);
  const root = new T3.Group(), pelvis = new T3.Group(), body = new T3.Group(), aim = new T3.Group(), r = { root, pelvis, body, aim, guns: [], arms() { r.armL.rotation.set(-1.45, 0, -0.62); r.armR.rotation.set(-1.4, 0, 0.2); } };
  for (const k in p) r[k] = p[k].build(MAT, line);
  // pelvis and body both pivot at the hips, so they can twist against each other
  pelvis.position.y = body.position.y = 0.62;
  r.legL.position.set(0.18, 0, 0); r.legR.position.set(-0.18, 0, 0); r.kneeL.position.y = r.kneeR.position.y = -0.26; r.legL.add(r.kneeL); r.legR.add(r.kneeR); r.footL.position.y = r.footR.position.y = -0.26; r.kneeL.add(r.footL); r.kneeR.add(r.footR);
  r.head.position.y = 0.68; aim.position.y = 0.52;
  r.armL.position.set(0.4, 0, 0); r.armR.position.set(-0.4, 0, 0); r.arms();
  r.face = makeFace(CREW[ci].face); r.head.add(r.face.g);
  if (hat) { const b = new Bld(); HATS[hat].make(b); const m = b.build(MAT, line); m.position.y = HAT_Y[ci]; r.head.add(m); }
  for (const g of gunIdx) { const b = new Bld(); GUNS[g].make(b); const m = b.build(MAT, line); m.position.set(-0.26, 0.06, 0.56); m.visible = false; aim.add(m); r.guns.push(m); }
  aim.add(r.armL, r.armR); body.add(r.torso, r.head, aim); pelvis.add(r.legL, r.legR); root.add(body, pelvis);
  r.setLine = m => { if (r.line === m) return; r.line = m; root.traverse(o => { if (o.userData.line) o.material = m; }); }; r.line = line;
  r.hold = i => r.guns.forEach((m, k) => m.visible = k === i);
  r.hold(0);
  return r;
}
// Giant trainer, used as scenery
function trainer(b, a = '#ff3b2f', w = '#fff', c = '#1f7bff') {
  b.add('sq', w, 1.7, 0.5, 4.6, 0, 0.25, 0).add('sq', c, 1.74, 0.14, 4.4, 0, 0.12, 0, null, 0)
    .add('sph', w, 1.5, 1.3, 2, 0, 0.75, 1.3).add('sq', a, 1.42, 1.1, 2.6, 0, 0.95, -0.5).add('sq', a, 1.3, 1.5, 1.3, 0, 1.5, -1.35).add('sph', INK, 0.9, 0.2, 0.9, 0, 2.22, -1.3)
    .add('sq', w, 0.8, 1.3, 0.24, 0, 1.75, -0.5, [-0.5, 0, 0]).add('sq', c, 1.36, 0.6, 0.3, 0, 1.4, -1.95);
  for (let i = 0; i < 4; i++) b.add('cyl', w, 0.12, 1, 0.12, 0, 1.38 + i * 0.13, 0.62 - i * 0.28, [0, 0, 1.57]);
  for (const k of [-1, 1]) b.add('sq', c, 0.1, 0.34, 1.7, k * 0.72, 1, -0.3, [0.35, 0, 0]);
}
