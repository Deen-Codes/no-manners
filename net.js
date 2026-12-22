// Online play on our own site, with no game server. Phones talk to each other directly (WebRTC through PeerJS);
// PeerJS's free service only introduces them. It offers the same calls as the room used inside Claude, so the game can't tell the difference.
// The first person into a party is its hub: everyone connects to them and they pass messages on.
const P2P = (() => {
  const LIB = 'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js', rid = () => Math.random().toString(36).slice(2, 12), opts = () => window.NM_PEER || {}; let lib;
  const load = () => lib || (lib = new Promise((ok, no) => { if (window.Peer) return ok(); const s = document.createElement('script'); s.src = LIB; s.onload = ok; s.onerror = () => { lib = null; no(new Error('offline')); }; document.head.append(s); }));
  function local() { // the lobby: only you, since there is no shared list of players without a server
    let me = {}; const ls = [], id = rid(), peers = () => [{ peer: id, isMe: true, sameTab: true, presence: me }]; return { p2p: true, peers, presence(p) { me = merge(me, p); ls.forEach(f => f()); return Promise.resolve(); }, onPeers(f) { ls.push(f); setTimeout(f, 0); }, join };
  }
  const merge = (a, p) => { const o = { ...a }; for (const k in p) if (p[k] === null) delete o[k]; else o[k] = p[k]; return o; };
  const open = id => new Promise((ok, no) => { const p = id ? new Peer(id, opts()) : new Peer(opts()), t = setTimeout(() => { p.destroy(); no(new Error('timeout')); }, 12000); p.on('open', () => { clearTimeout(t); ok(p); }); p.on('error', e => { clearTimeout(t); no(e); }); });
  async function join(name) {
    await load(); const hubId = 'nomanners-v1-' + name, me = rid(), all = new Map(), ls = [], errs = [], links = new Set(); let mine = {}, seq = 0, dead = false, hub = true, peer;
    try { peer = await open(hubId); } catch (e) { if (e.type !== 'unavailable-id') throw e; hub = false; peer = await open(); }
    const fire = () => ls.forEach(f => f()), pack = () => ({ f: me, q: ++seq, p: mine }), send = m => { for (const c of links) if (c.open && !(c.dataChannel && c.dataChannel.bufferedAmount > 60000)) c.send(m); };
    const hear = (m, from) => { if (!m || typeof m.f !== 'string' || m.f === me) return; if (m.bye) { all.delete(m.f); if (hub) send(m); return fire(); } const o = all.get(m.f); if (o && m.q <= o.q) return; if (typeof m.p !== 'object' || !m.p) return; all.set(m.f, { peer: m.f, isMe: false, sameTab: false, presence: m.p, q: m.q, at: Date.now(), from }); if (hub) for (const c of links) if (c !== from && c.open) c.send(m); if (!o) push(); fire(); };
    const push = () => send(pack()), end = () => { if (dead) return; dead = true; clearInterval(beat); try { peer.destroy(); } catch (e) {} };
    const wire = c => { links.add(c); c.on('data', m => hear(m, c)); const gone = () => { if (!links.delete(c)) return; if (!hub) { end(); errs.forEach(f => f({ code: 'upstream_error' })); } else { for (const [k, v] of all) if (v.from === c) { all.delete(k); send({ f: k, bye: 1 }); } fire(); } }; c.on('close', gone); c.on('error', gone); };
    if (hub) peer.on('connection', c => { if (links.size >= 7) return c.close(); wire(c); c.on('open', () => { push(); for (const v of all.values()) c.send({ f: v.peer, q: v.q, p: v.presence }); }); }); // eight to a party
    else await new Promise((ok, no) => { const c = peer.connect(hubId, { reliable: false, serialization: 'json' }), t = setTimeout(() => { end(); no(new Error('timeout')); }, 12000); c.on('open', () => { clearTimeout(t); wire(c); push(); ok(); }); peer.on('error', e => { clearTimeout(t); end(); no(e); }); });
    peer.on('disconnected', () => { if (!dead && hub) try { peer.reconnect(); } catch (e) {} });
    const beat = setInterval(() => { push(); const old = Date.now() - 12000; for (const [k, v] of all) if (v.at < old) { all.delete(k); fire(); } }, 700); // repeats cover lost packets
    return { presence(p) { mine = merge(mine, p); push(); fire(); return Promise.resolve(); }, peers: () => [{ peer: me, isMe: true, sameTab: true, presence: mine }, ...all.values()], onPeers(f, e) { ls.push(f); if (e) errs.push(e); setTimeout(f, 0); }, leave() { send({ f: me, bye: 1 }); setTimeout(end, 120); return Promise.resolve(); } };
  }
  return { room: local };
})();
