// The building kit: walk-in houses with real doors, windows you can shoot and jump through, stairs, roofs and bridges,
// plus route-finding that understands more than one floor.
const FLOOR = 3.5, WALL = 0.3;
Object.assign(GameMap.prototype, {
  // o: x z w d (centre and size), floors, col, trim, floor, roof, open: [[side, along, width, storey, kind]], up: [[storey, side, dir]]
  // side is n (-z), s (+z), e (+x) or w (-x). kind is door (swings), arch (just a gap) or win. s = -1 turns the whole thing round.
  house(s, o) {
    const { w, d } = o, x = o.x * s, z = o.z * s, F = o.floors || 1, trim = o.trim || INK, flip = { n: 's', s: 'n', e: 'w', w: 'e' };
    const holes = (o.open || []).map(([side, at, wd, f = 0, kind = 'arch']) => ({ side: s > 0 ? side : flip[side], at: at * s, w: wd, f, kind }));
    // a sliver between the house and the edge of the map would trap anyone who fell in, so fill it
    const gap = this.hx - Math.abs(x) - w / 2, edge = x > 0 ? 'e' : 'w'; if (gap > 0.02 && gap < 1.4) { this.box(x + Math.sign(x) * (w / 2 + gap / 2), 0, z, gap, F * FLOOR - 0.02, d, o.cols ? o.cols[0] : o.col); for (let i = holes.length - 1; i >= 0; i--) if (holes[i].side === edge) holes.splice(i, 1); }
    const piece = (side, a, b, y0, y1, col, fat = 0) => { if (b - a < 0.02 || y1 - y0 < 0.02) return; const m = (a + b) / 2, L = b - a, ns = side === 'n' || side === 's', k = side === 'n' || side === 'w' ? -1 : 1; return ns ? [x + m, y0, z + k * (d / 2 - WALL / 2), L, y1 - y0, WALL + fat] : [x + k * (w / 2 - WALL / 2), y0, z + m, WALL + fat, y1 - y0, L]; };
    for (let f = 0; f < F; f++) for (const side of ['n', 's', 'e', 'w']) {
      const ns = side === 'n' || side === 's', half = ns ? w / 2 : d / 2 - WALL, y = f * FLOOR, top = y + FLOOR - 0.25, hs = holes.filter(h => h.side === side && h.f === f).sort((a, b) => a.at - b.at); let from = -half;
      const wall = (a, b, y0, y1) => { const q = piece(side, a, b, y0, y1); if (!q) return; this.box(...q, o.cols ? o.cols[f] : o.col); if (y0 === y && y1 - y0 > 0.5) { const t = piece(side, a, b, y, y + 0.32, 0, 0.1); this.deco('box', trim, t[3], t[4], t[5], t[0], t[1] + t[4] / 2, t[2], null, 0); } };
      for (const h of hs) {
        const a = h.at - h.w / 2, b = h.at + h.w / 2, lo = h.kind === 'win' ? y + 0.95 : y, hi = h.kind === 'win' ? y + 2.9 : y + 2.6; wall(from, a, y, top); wall(a, b, y, lo); wall(a, b, hi, top); from = b;
        for (const e of [a - 0.06, b + 0.06]) { const t = piece(side, e - 0.09, e + 0.09, lo, hi, 0, 0.16); this.deco('box', trim, t[3], t[4], t[5], t[0], t[1] + t[4] / 2, t[2], null, 0.02); } const l = piece(side, a - 0.15, b + 0.15, hi, hi + 0.2, 0, 0.16); this.deco('box', trim, l[3], l[4], l[5], l[0], l[1] + l[4] / 2, l[2], null, 0.02);
        if (h.kind === 'win') { const t = piece(side, a - 0.1, b + 0.1, lo - 0.02, lo + 0.1, 0, 0.3); this.deco('box', trim, t[3], t[4], t[5], t[0], t[1] + t[4] / 2, t[2], null, 0.02); }
        if (h.kind === 'door') { const q = piece(side, a, b, lo, hi); this.door(q[0], y, q[2], ns, h.w, o.doorCol || trim); }
      }
      wall(from, half, y, top);
    }
    this.deco('box', o.floor || '#fff', w - 0.62, 0.05, d - 0.62, x, 0.035, z, null, 0);
    // stairs along one wall, each cutting a hole in the ceiling above it
    const STEP = 0.7, SW = 2, ups = (o.up || []).map(([f, side, dir]) => ({ f, k: (side === 'e' ? 1 : -1) * s, dir: dir * s }));
    for (const u of ups) { const sx = x + u.k * (w / 2 - WALL - SW / 2), z0 = z - u.dir * (d / 2 - WALL - 1.25); u.sx = sx; u.a = z0 + u.dir * STEP * 0.9; u.b = z0 + u.dir * STEP * 7; for (let i = 0; i < 7; i++) this.box(sx, u.f * FLOOR, z0 + u.dir * (i + 0.5) * STEP, SW, 0.5 * (i + 1), STEP, i % 2 ? (o.floor || '#fff') : trim); }
    for (let f = 1; f <= F; f++) {
      const y = f * FLOOR - 0.25, col = f === F ? (o.roof || trim) : (o.floor || '#fff'), u = ups.find(q => q.f === f - 1), X0 = x - w / 2, X1 = x + w / 2, Z0 = z - d / 2, Z1 = z + d / 2, slab = (a, b, c, e) => { if (b - a > 0.02 && e - c > 0.02) this.box((a + b) / 2, y, (c + e) / 2, b - a, 0.25, e - c, col); };
      if (u) { const h0 = u.sx - SW / 2, h1 = u.sx + SW / 2, v0 = Math.min(u.a, u.b), v1 = Math.max(u.a, u.b); slab(X0, h0, Z0, Z1); slab(h1, X1, Z0, Z1); slab(h0, h1, Z0, v0); slab(h0, h1, v1, Z1); const rx = u.k > 0 ? h0 : h1; for (let i = 0; i < 6; i++) this.deco('box', trim, 0.08, 0.85, 0.08, rx, y + 0.65, v0 + (v1 - v0) * i / 5, null, 0); this.deco('box', trim, 0.1, 0.1, v1 - v0, rx, y + 1.08, (v0 + v1) / 2, null, 0.02); }
      else slab(X0, X1, Z0, Z1);
    }
    { const y = F * FLOOR; for (const k of [-1, 1]) { this.deco('box', trim, w + 0.3, 0.3, 0.2, x, y - 0.05, z + k * (d / 2 + 0.06)); this.deco('box', trim, 0.2, 0.3, d + 0.3, x + k * (w / 2 + 0.06), y - 0.05, z); } } for (const a of [-1, 1]) for (const b of [-1, 1]) this.deco('box', trim, 0.42, F * FLOOR, 0.42, x + a * (w / 2 - 0.1), F * FLOOR / 2, z + b * (d / 2 - 0.1), null, 0.02);
    const ry = { n: Math.PI, s: 0, e: Math.PI / 2, w: -Math.PI / 2 };
    for (const [text, side0, at, y, sw, sh, bg, fg] of o.signs || []) { const side = s > 0 ? side0 : flip[side0], ns = side === 'n' || side === 's', k = side === 'n' || side === 'w' ? -1 : 1; this.sign(text, ns ? x + at * s : x + k * (w / 2 + 0.2), y, ns ? z + k * (d / 2 + 0.2) : z + at * s, sw, sh, ry[side], bg, fg); }
    // furniture helpers in the house's own coordinates
    return { box: (a, y, b, bw, bh, bd, c, t) => this.box(x + a * s, y, z + b * s, bw, bh, bd, c, t), deco: (t, c, bw, bh, bd, a, y, b, r, l) => this.deco(t, c, bw, bh, bd, x + a * s, y, z + b * s, r, l), split: (at, gap, y = 0) => { /* a wall across the inside, with a gap */ const lo = -w / 2 + WALL, hi = w / 2 - WALL, put = (a, b, y0, h) => { if (b - a > 0.05) this.box(x + (a + b) / 2 * s, y0, z + at * s, b - a, h, 0.24, o.col); }; put(lo, gap - 1.15, y, FLOOR - 0.25); put(gap + 1.15, hi, y, FLOOR - 0.25); put(gap - 1.15, gap + 1.15, y + 2.6, FLOOR - 2.85); } };
  },
  door(x, y, z, ns, w, col) {
    const box = this.solid(x, y, z, ns ? w : 0.14, 2.6, ns ? 0.14 : w), leaf = [-1, 1].map(k => { const b = new Bld(0), l = w / 2 - 0.03; b.add('box', col, l, 2.52, 0.12, -k * l / 2, 1.27, 0).add('box', '#fff', l * 0.62, 0.8, 0.14, -k * l / 2, 1.85, 0).add('box', INK, l * 0.7, 0.2, 0.15, -k * l / 2, 0.3, 0).add('sph', '#ffc21a', 0.16, 0.16, 0.34, -k * (l - 0.16), 1.15, 0); const m = b.build().children[0]; m.position.set(ns ? x + k * w / 2 : x, y, ns ? z : z - k * w / 2); m.userData.r = ns ? 0 : Math.PI / 2; m.rotation.y = m.userData.r; this.group.add(m); return m; });
    box.door = 1; this.doors.push({ x, y, z, ns, box, y0: box.y0, y1: box.y1, leaf, k: 0, on: false, dir: 1 });
  },
  // doors swing away from whoever walks up and stay open while anyone is close
  swing(ps, dt, bang) {
    for (const d of this.doors) {
      let near = 99, who = null; for (const p of ps) if (p.alive && Math.abs(p.pos.y - d.y) < 2) { const q = Math.hypot(p.pos.x - d.x, p.pos.z - d.z); if (q < near) { near = q; who = p; } }
      if (!d.on && near < 2.7) { d.on = true; d.dir = (d.ns ? who.pos.z > d.z : who.pos.x > d.x) ? 1 : -1; bang(d); } else if (d.on && near > 5.2) d.on = false;
      d.k += ((d.on ? 1 : 0) - d.k) * Math.min(1, dt * (d.on ? 13 : 5)); const shut = d.k < 0.2 && !d.on; d.box.y0 = shut ? d.y0 : -90; d.box.y1 = shut ? d.y1 : -80; d.leaf.forEach((m, i) => { m.rotation.y = m.userData.r + (i ? -1 : 1) * d.dir * d.k * 1.7 * (d.ns ? 1 : 1); });
    }
  },
  bridge(x0, z0, x1, z1, y, w, col, rail) { // a flat walkway along x or z, with waist-high sides
    const nx = Math.abs(x1 - x0) > 0.1, L = nx ? Math.abs(x1 - x0) : Math.abs(z1 - z0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; this.box(cx, y - 0.25, cz, nx ? L : w, 0.25, nx ? w : L, col);
    for (const k of [-1, 1]) { this.box(cx + (nx ? 0 : k * (w / 2 - 0.06)), y, cz + (nx ? k * (w / 2 - 0.06) : 0), nx ? L : 0.12, 0.75, nx ? 0.12 : L, rail); }
  },
  steps(x, z, dx, dz, w, col, col2) { const g = this.hx - Math.abs(x) - w / 2; if (dz && g > 0 && g < 1.4) { x += Math.sign(x) * g / 2; w += g; } this.stairs(x, z, dx, dz, 7, w, col, col2); }, // ground to a first-floor roof
  shelf(x, z, w, d, h, col, seed = 1) { this.solid(x, 0, z, w, h, d); this.deco('box', col, w, h, d * 0.12, x, h / 2, z); const n = Math.max(2, Math.round((w > d ? w : d) / 0.9)); for (let r = 0; r < 3; r++) { this.deco('box', col, w, 0.09, d, x, 0.2 + r * h * 0.32, z, null, 0.02); for (let i = 0; i < n; i++) if ((i * 5 + r * 3 + seed) % 7) { const o = ((i + 0.5) / n - 0.5) * ((w > d ? w : d) - 0.2); this.deco('sq', POP[(i * 3 + r * 5 + seed) % 8], 0.5, h * 0.2, 0.5, x + (w > d ? o : 0), 0.26 + r * h * 0.32 + h * 0.1, z + (w > d ? 0 : o), null, 0); } } this.deco('box', col, w, 0.09, d, x, h, z, null, 0.02); },

  // ---- routes: one node for every place you can stand, on every floor
  grid() {
    const W = this.gw = Math.round(this.hx * 2), H = this.gh = Math.round(this.hz * 2), n = W * H; this.free = new Uint8Array(n); this.open = new Uint8Array(n); this.at = Array.from({ length: n }, () => []); this.nodes = []; const near = []; const bs = this.boxes.filter(b => !b.door && b.y0 > -50);
    for (let c = 0; c < n; c++) {
      const x = c % W - this.hx + 0.5, z = ((c / W) | 0) - this.hz + 0.5, B = near[c] = bs.filter(b => x > b.x0 - 0.43 && x < b.x1 + 0.43 && z > b.z0 - 0.43 && z < b.z1 + 0.43), on = B.filter(b => x >= b.x0 && x <= b.x1 && z >= b.z0 && z <= b.z1).map(b => b.y1);
      for (const y of [...new Set([0, ...on])]) { if (y > 12 || on.some(t => t > y && t <= y + 0.62) || B.some(b => b.y0 < y + 1.84 && b.y1 > y + 0.62)) continue; this.at[c].push(this.nodes.length); this.nodes.push({ c, y, to: [] }); if (y < 0.7) { this.free[c] = 1; if (!B.some(b => b.y0 > 0.7)) this.open[c] = 1; } }
    }
    const N = this.nodes, top = (x, z, y) => { let g = 0; for (const b of bs) if (b.y1 > g && b.y1 <= y + 0.63 && x > b.x0 - 0.05 && x < b.x1 + 0.05 && z > b.z0 - 0.05 && z < b.z1 + 0.05) g = b.y1; return g; };
    N.forEach(a => { const i = a.c % W, j = (a.c / W) | 0, x = i - this.hx + 0.5, z = j - this.hz + 0.5;
      const flat = m => this.at[m].some(k => Math.abs(N[k].y - a.y) <= 0.63);
      for (let k = 0; k < 8; k++) { const u = i + [1, 0, -1, 0, 1, 1, -1, -1][k], v = j + [0, 1, 0, -1, 1, -1, 1, -1][k]; if (u < 0 || v < 0 || u >= W || v >= H) continue; const m = v * W + u; if (k > 3 && (!flat(j * W + u) || !flat(v * W + i))) continue;
        for (const id of this.at[m]) { const b = N[id], dy = b.y - a.y; if (dy > 1.05 || dy < -7.5 || (k > 3 && Math.abs(dy) > 0.63)) continue; if (dy > 0.63) { const g = top((x + u - this.hx + 0.5) / 2, (z + v - this.hz + 0.5) / 2, a.y); if (g < a.y + 0.3 || b.y - g > 0.63) continue; } if (dy < -0.63 && near[m].some(q => q.y0 < a.y + 1.84 && q.y1 > b.y + 0.62)) continue; a.to.push(id); } } });
    // indoors and upstairs spots that link up with the rest, for bots to wander through
    this.rooms = N.filter(a => a.to.length > 3 && a.y < 8 && this.cover({ x: a.c % W - this.hx + 0.5, y: a.y, z: ((a.c / W) | 0) - this.hz + 0.5 })); const ok = new Uint8Array(N.length), st = [this.node(0, 0, 0)]; ok[st[0]] = 1; while (st.length) for (const m of N[st.pop()].to) if (!ok[m]) { ok[m] = 1; st.push(m); } const id = new Map(N.map((a, i) => [a, i])); this.rooms = this.rooms.filter(a => ok[id.get(a)]);
    this.traps = N.filter(a => a.to.length === 0).length; this._p = new Int32Array(N.length); this._q = new Int32Array(N.length);
  },
  node(x, z, y) { const N = this.nodes; let best = -1, bd = 1e9; for (const k of this.at[this.cell(x, z)]) { const d = Math.abs(N[k].y - y); if (d < bd) { bd = d; best = k; } } if (best >= 0 && bd < 1.2) return best; const W = this.gw, i = Math.floor(x + this.hx), j = Math.floor(z + this.hz); bd = 1e9; N.forEach((q, k) => { const d = (q.c % W - i) ** 2 + (((q.c / W) | 0) - j) ** 2 + (q.y > y + 0.7 ? 60 : (y - q.y) ** 2); if (d < bd) { bd = d; best = k; } }); return best; },
  path(x, z, gx, gz, y = 0, gy = 0) {
    const N = this.nodes, W = this.gw, prev = this._p, q = this._q; prev.fill(-1); const s = this.node(x, z, y); let h = 0, t = 0, best = s, bd = 1e9; prev[s] = s; q[t++] = s; const gi = Math.floor(gx + this.hx), gj = Math.floor(gz + this.hz);
    while (h < t) { const c = q[h++], n = N[c], d = (n.c % W - gi) ** 2 + (((n.c / W) | 0) - gj) ** 2 + ((n.y - gy) * 2.5) ** 2; if (d < bd) { bd = d; best = c; if (d < 1) break; } for (const m of n.to) if (prev[m] < 0) { prev[m] = c; q[t++] = m; } }
    const out = []; for (let c = best; c !== s && out.length < 250; c = prev[c]) out.push([N[c].c % W - this.hx + 0.5, ((N[c].c / W) | 0) - this.hz + 0.5, N[c].y]); return out.reverse();
  },
  cover(p) { for (const b of this.boxes) if (b.y0 > p.y + 1.7 && b.y0 < p.y + 6 && p.x > b.x0 && p.x < b.x1 && p.z > b.z0 && p.z < b.z1) return b.y0 - p.y; return 0; }
});
