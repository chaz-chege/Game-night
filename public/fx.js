// The party layer: storage helpers, occasions, faces, sound, and everything that flies across the screen.
const ls = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const mix = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const any = (a) => a[Math.floor(Math.random() * a.length)];

// ---------- occasions ----------
const THEMES = {
  xmas: { name: "Christmas", hi: "Christmas, but make it loud", teams: ["Reindeer", "Elves"], tunes: ["jingle", "deck", "wish"], bits: ["#E0343F", "#1E9E63", "#FFC83D", "#FFFFFF"] },
  ny: { name: "New Year", hi: "Last one standing at midnight", teams: ["Sparklers", "Rockets"], tunes: ["auld", "groove"], bits: ["#FFC83D", "#FF5DA2", "#59C9FF", "#FFFFFF"] },
  bday: { name: "Birthday", hi: "Cake can wait five minutes", teams: ["Balloons", "Candles"], tunes: ["birthday", "groove"], bits: ["#FF5DA2", "#FFC83D", "#4BC6F0", "#8C5CFF"] },
  any: { name: "Any day", hi: "No occasion needed", teams: ["Lions", "Rhinos"], tunes: ["groove", "groove2"], bits: ["#FF8A3D", "#FFC83D", "#28B487", "#3C8DFF"] },
};
const seasonal = () => { const d = new Date(), m = d.getMonth(), n = d.getDate(); return (m === 11 && n >= 27) || (m === 0 && n <= 2) ? "ny" : m === 11 || (m === 10 && n > 20) ? "xmas" : "any"; };
let theme = THEMES[ls.get("theme")] && ls.get("themeAt") === new Date().toDateString() ? ls.get("theme") : seasonal(); // a manual choice lasts the day
function setTheme(t, keep) { if (!THEMES[t]) return; theme = t; document.body.dataset.t = t; if (keep) { ls.set("theme", t); ls.set("themeAt", new Date().toDateString()); } Sky.set(t); }

// ---------- faces ----------
const COLORS = ["#FF7A6B", "#FFB62E", "#A8D93F", "#3FCF9F", "#4DB8FF", "#A596FF", "#FF85B8", "#EBCB8B", "#5FE0E6", "#FF9D4D", "#C9A2F2", "#8FD6A0"];
const hash = (s) => { let h = 7; for (const c of String(s)) h = (h * 31 + c.codePointAt(0)) >>> 0; return h; };
const MOUTHS = ['<path d="M12 22q6 6 12 0" />', '<path d="M12 21q6 9 12 0z" fill="#7A1F3D"/>', '<path d="M14 23q5 3 9-1"/>', '<circle cx="18" cy="24" r="2.8" fill="#7A1F3D"/>', '<path d="M11 21h14q-2 7-7 7t-7-7z" fill="#fff"/>'];
const EYES = ['<circle cx="12.5" cy="15.5" r="2"/><circle cx="23.5" cy="15.5" r="2"/>', '<path d="M10 16q2.5-3.5 5 0M21 16q2.5-3.5 5 0" fill="none"/>', '<circle cx="12.5" cy="15.5" r="2.2"/><path d="M21 15.500h5"/>', '<g fill="none"><circle cx="12" cy="15.5" r="4"/><circle cx="24" cy="15.5" r="4"/><path d="M16 15.500h4"/></g><circle cx="12.5" cy="15.5" r="1.4"/><circle cx="23.5" cy="15.5" r="1.4"/>'];
const HATS = {
  xmas: '<path d="M6 8Q14-8 28-3q4 2 5 8l-6-2 1 6z" fill="#E0343F"/><rect x="4" y="5.5" width="27" height="5.5" rx="2.7" fill="#fff"/><circle cx="33" cy="6" r="3.2" fill="#fff"/>',
  ny: '<path d="M10 7V-5h16V7z" fill="#26215C"/><path d="M10 3h16v3H10z" fill="#FFC83D"/><rect x="5" y="5.5" width="26" height="3.5" rx="1.7" fill="#26215C"/>',
  bday: '<path d="M10 8L18-9l8 17z" fill="#8C5CFF"/><path d="M12.5 3l9-4 1.5 3-12 5z" fill="#FFC83D"/><circle cx="18" cy="-9" r="3" fill="#FF5DA2"/>',
  any: "",
};
// Everyone gets a face from their name, so it follows them through every game.
const ROBOTS = new Set(); // names the computer is playing under, only while somebody plays alone
const botFace = () => '<svg class="face" viewBox="0 0 36 36" aria-hidden="true"><path d="M18 3v5" stroke="#221B45" stroke-width="2"/><circle cx="18" cy="3.500" r="2.500" fill="#F0444F"/><rect x="6" y="8" width="24" height="20" rx="6" fill="#221B45"/><circle cx="13" cy="16" r="3" fill="#6FE0A6"/><circle cx="23" cy="16" r="3" fill="#6FE0A6"/><path d="M12.500 23h11" stroke="#fff" stroke-width="2.500" stroke-linecap="round" stroke-dasharray="2 3.500"/></svg>';
const face = (n) => { if (ROBOTS.has(n)) return botFace(); const h = hash(n); return `<svg class="face" viewBox="0 0 36 36" aria-hidden="true"><g fill="#221B45" stroke="#221B45" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${EYES[h % EYES.length]}<g${/^[02]$/.test(String((h >>> 4) % 5)) ? ' fill="none"' : ""}>${MOUTHS[(h >>> 4) % 5]}</g></g>${HATS[theme]}</svg>`; };
const initial = (n) => face(n);
const ava = (n, c, cls = "") => `<i class="av ${cls}" style="background:${COLORS[c % COLORS.length]}">${face(n)}</i>`;

// ---------- sound: all synthesised, nothing to download ----------
const Snd = (() => {
  let ac = null, out = null, noise = null, tune = null, quiet = ls.get("quiet") === "1";
  const wake = () => {
    if (!ac) {
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return false;
      ac = new A(); out = ac.createDynamicsCompressor(); const g = ac.createGain(); g.gain.value = 0.85; out.connect(g); g.connect(ac.destination);
      noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ac.state === "suspended") ac.resume();
    return true;
  };
  addEventListener("pointerdown", wake, { passive: true }); addEventListener("keydown", wake);
  const ok = () => !quiet && ac && ac.state !== "closed";
  const tone = (f, dur, o = {}) => {
    if (!ok()) return;
    const t = o.at ?? ac.currentTime + (o.d || 0), s = ac.createOscillator(), g = ac.createGain();
    s.type = o.w || "triangle"; s.frequency.setValueAtTime(f, t); if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(o.v ?? 0.25, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(g); g.connect(o.bus || out); s.start(t); s.stop(t + dur + 0.02);
  };
  const hiss = (dur, o = {}) => {
    if (!ok()) return;
    const t = o.at ?? ac.currentTime + (o.d || 0), s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noise; s.loop = true; f.type = o.k || "lowpass"; f.frequency.setValueAtTime(o.f || 900, t); if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + dur);
    g.gain.setValueAtTime(o.v ?? 0.4, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(o.bus || out); s.start(t); s.stop(t + dur + 0.02);
  };
  const hz = (m) => 440 * 2 ** ((m - 69) / 12);
  // Tunes are [midi, beats]; 0 is a rest. The carols, Auld Lang Syne and the birthday song are all public domain melodies.
  const parse = (s) => s.trim().split(/\s+/).map((x) => x.split(":").map(Number));
  const T = {
    jingle: parse("76:1 76:1 76:2 76:1 76:1 76:2 76:1 79:1 72:1.5 74:.5 76:4 77:1 77:1 77:1.5 77:.5 77:1 76:1 76:1 76:.5 76:.5 76:1 74:1 74:1 76:1 74:2 79:2 76:1 76:1 76:2 76:1 76:1 76:2 76:1 79:1 72:1.5 74:.5 76:4 77:1 77:1 77:1.5 77:.5 77:1 76:1 76:1 76:.5 76:.5 79:1 79:1 77:1 74:1 72:4"),
    deck: parse("79:1.5 77:.5 76:1 74:1 72:1 74:1 76:1 72:1 74:.5 76:.5 77:.5 74:.5 76:1.5 74:.5 72:1 71:1 72:2 79:1.5 77:.5 76:1 74:1 72:1 74:1 76:1 72:1 74:.5 76:.5 77:.5 74:.5 76:1.5 74:.5 72:1 71:1 72:2 74:1.5 76:.5 77:1 74:1 76:1.5 77:.5 79:1 74:1 76:.5 78:.5 79:1 81:.5 83:.5 84:1 83:1 81:1 79:2 79:1.5 77:.5 76:1 74:1 72:1 74:1 76:1 72:1 81:.5 81:.5 81:.5 81:.5 79:1.5 77:.5 76:1 74:1 72:2"),
    wish: parse("67:1 72:1 72:.5 74:.5 72:.5 71:.5 69:1 69:1 69:1 74:1 74:.5 76:.5 74:.5 72:.5 71:1 67:1 67:1 76:1 76:.5 77:.5 76:.5 74:.5 72:1 69:1 67:.5 67:.5 69:1 74:1 71:1 72:2"),
    birthday: parse("67:.75 67:.25 69:1 67:1 72:1 71:2 67:.75 67:.25 69:1 67:1 74:1 72:2 67:.75 67:.25 79:1 76:1 72:1 71:1 69:1 77:.75 77:.25 76:1 72:1 74:1 72:2"),
    auld: parse("67:1 72:1.5 72:.5 72:1 76:1 74:1.5 72:.5 74:1 76:1 72:1.5 72:.5 76:1 79:1 81:3 81:1 79:1.5 76:.5 76:1 72:1 74:1.5 72:.5 74:1 76:1 72:1.5 69:.5 69:1 67:1 72:3"),
    groove: parse("72:.5 0:.5 75:.5 77:.5 0:.5 77:.5 75:.5 72:.5 70:.5 0:.5 72:.5 0:.5 67:.5 70:.5 72:1 72:.5 0:.5 75:.5 77:.5 0:.5 79:.5 77:.5 75:.5 77:.5 0:.5 75:.5 72:.5 70:.5 67:.5 72:1"),
    groove2: parse("67:.5 72:.5 76:.5 79:.5 0:.5 76:.5 79:1 81:.5 79:.5 76:.5 72:.5 74:.5 76:.5 74:1 67:.5 72:.5 76:.5 79:.5 0:.5 76:.5 81:1 79:.5 76:.5 74:.5 76:.5 72:1.5 0:.5"),
  };
  const kick = (at, bus) => tone(150, 0.16, { at, to: 45, w: "sine", v: 0.5, bus });
  const S = {
    get quiet() { return quiet; },
    toggle() { quiet = !quiet; ls.set("quiet", quiet ? "1" : ""); if (quiet) S.stop(); else { wake(); S.ding(); } return quiet; },
    tap() { tone(520, 0.06, { to: 760, v: 0.14 }); },
    pop() { tone(380, 0.09, { to: 900, w: "sine", v: 0.22 }); },
    tick(hot) { tone(hot ? 1250 : 880, 0.045, { w: "square", v: hot ? 0.16 : 0.09 }); },
    beep(n) { tone(n ? 523 : 1046, n ? 0.16 : 0.5, { w: "square", v: 0.15 }); },
    ding() { tone(988, 0.12, { v: 0.25 }); tone(1319, 0.4, { d: 0.09, v: 0.25 }); },
    no() { tone(210, 0.3, { to: 95, w: "sawtooth", v: 0.2 }); },
    whoosh() { hiss(0.45, { k: "bandpass", f: 300, to: 3800, v: 0.35 }); },
    boom() { hiss(1.6, { f: 1400, to: 50, v: 1 }); tone(130, 1.1, { to: 26, w: "sine", v: 0.9 }); hiss(0.2, { k: "highpass", f: 2500, v: 0.5 }); },
    freeze() { [1568, 1976, 2349, 3136].forEach((f, i) => tone(f, 0.7, { d: i * 0.035, w: "sine", v: 0.16 })); hiss(0.5, { k: "highpass", f: 5000, v: 0.25 }); },
    roll(sec = 1.6) { for (let t = 0, i = 0; t < sec; t += 0.045, i++) hiss(0.05, { d: t, k: "bandpass", f: 320, v: 0.1 + 0.3 * (t / sec) }); },
    hit() { hiss(0.9, { k: "highpass", f: 4200, v: 0.32 }); kick(ac ? ac.currentTime : 0); },
    buzz(i) { tone(i ? 233 : 330, 0.45, { w: "sawtooth", v: 0.22 }); tone(i ? 236 : 334, 0.45, { w: "square", v: 0.12 }); },
    fanfare() { [[523, 0], [523, 0.13], [523, 0.26], [698, 0.39], [622, 0.62], [698, 0.8], [880, 0.98]].forEach(([f, d], i) => { tone(f, i > 5 ? 0.9 : 0.2, { d, w: "square", v: 0.12 }); tone(f / 2, i > 5 ? 0.9 : 0.2, { d, v: 0.2 }); }); S.crash(0.98); },
    crash(d = 0) { hiss(1.1, { d, k: "highpass", f: 3800, v: 0.3 }); },
    note(i) { const n = T[THEMES[theme].tunes[0]].filter((x) => x[0]); tone(hz(n[i % n.length][0]), 0.8, { w: "sine", v: 0.3 }); tone(hz(n[i % n.length][0] + 12), 0.4, { w: "sine", v: 0.1 }); },
    stop() { if (tune) { clearInterval(tune.id); try { tune.bus.gain.setValueAtTime(0, ac.currentTime); } catch {} tune = null; } },
    play(name, bpm = 150) {
      S.stop(); if (!wake() || quiet) return;
      const bus = ac.createGain(); bus.connect(out); bus.gain.value = 0.9;
      const me = { bus, i: 0, at: ac.currentTime + 0.06, beat: ac.currentTime + 0.06, b: 0 }, q = 60 / bpm, N = T[name] || T.groove;
      const fill = () => {
        while (me.at < ac.currentTime + 0.35) { const [m, d] = N[me.i++ % N.length]; if (m) { tone(hz(m), Math.max(0.12, d * q * 0.9), { at: me.at, w: "square", v: 0.09, bus }); tone(hz(m - 12), d * q * 0.9, { at: me.at, v: 0.17, bus }); } me.at += d * q; }
        while (me.beat < ac.currentTime + 0.35) { kick(me.beat, bus); hiss(0.05, { at: me.beat + q / 2, k: "highpass", f: 7000, v: 0.2, bus }); if (me.b++ % 2) hiss(0.13, { at: me.beat, k: "bandpass", f: 1900, v: 0.35, bus }); me.beat += q; }
      };
      fill(); me.id = setInterval(fill, 100); tune = me;
    },
  };
  return S;
})();
const buzz = (p) => { try { if (navigator.userActivation?.hasBeenActive !== false) navigator.vibrate?.(p); } catch {} };

// ---------- the sky behind everything: snow, sparks, balloons or drifting seeds ----------
const Sky = (() => {
  const c = document.createElement("canvas"), x = c.getContext("2d"); c.id = "sky"; document.body.prepend(c);
  let bits = [], w = 0, h = 0, kind = "any", busy = false, r = 1;
  const size = () => { r = Math.min(2, devicePixelRatio || 1); w = innerWidth; h = innerHeight; c.width = w * r; c.height = h * r; };
  const seed = (anywhere) => {
    const d = Math.random(), p = { d, x: Math.random() * w, y: anywhere ? Math.random() * h : -20, s: 1.5 + d * 4, v: 14 + d * 38, a: Math.random() * 6.3, c: any(THEMES[kind].bits) };
    if (kind === "bday") { p.y = anywhere ? Math.random() * h : h + 40; p.s = 9 + d * 13; p.v = -(16 + d * 26); }
    return p;
  };
  const fill = () => { const n = calm ? 0 : { xmas: 70, ny: 0, bday: 11, any: 16 }[kind]; bits = Array.from({ length: Math.round(n * Math.min(1.8, w / 700 + 0.5)) }, () => seed(true)); };
  // Christmas snow is a toy. It piles up along the bottom, a swipe blows it about, and a tap throws a snowball.
  const COL = 8, floor = () => ($(".hero")?.getBoundingClientRect().bottom ?? 0) - 40;
  let pile = [], balls = [], splats = [], puffs = [], storm = 0, finger = null, taps = [];
  const poke = () => { const t = $(".snowtip"); if (t) { t.remove(); ls.set("snowed", "1"); } };
  const land = (px, n) => { const i = Math.round(px / COL); for (const [j, k] of [[0, 0.5], [-1, 0.25], [1, 0.25]]) if (pile[i + j] !== undefined) pile[i + j] = Math.min(58, pile[i + j] + n * k); };
  const puff = (px, py, n, sp) => { if (!calm) for (let i = 0; i < n && puffs.length < 260; i++) { const a = Math.random() * 6.283, v = sp * Math.random(); puffs.push({ x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v - sp * 0.5, s: 1.5 + Math.random() * 3.5 }); } };
  const blizzard = () => { if (kind !== "xmas" || storm > 0 || calm) return; storm = 5; Snd.whoosh(); buzz([40, 40, 40]); toast("Blizzard!"); };
  const toss = (px, py) => { poke(); balls.push({ x: px, y: py, x0: w / 2 + (px - w / 2) * 0.3, y0: floor() + 20, t: 0 }); Snd.whoosh(); taps = [...taps.filter((t) => Date.now() - t < 1600), Date.now()]; if (taps.length > 5) { taps = []; blizzard(); } };
  const smash = (b) => {
    Snd.hit(); buzz(20); puff(b.x, b.y, 26, 190);
    splats.push({ x: b.x, y: b.y - floor(), l: 3, blobs: Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * 6.283, d = 8 + Math.random() * 17; return [Math.cos(a) * d, Math.sin(a) * d, 5 + Math.random() * 8]; }) }); splats = splats.slice(-12);
    const s = $(".sleigh")?.getBoundingClientRect();
    if (s && b.x > s.left - 14 && b.x < s.right + 14 && b.y > s.top - 20 && b.y < s.bottom + 20) { Snd.fanfare(); Pop.burst(70, b.x, b.y); toast("You hit the sleigh! Presents everywhere!"); }
  };
  const onSnow = (e) => kind === "xmas" && !busy && e.target.closest?.(".hero") && !e.target.closest("button");
  addEventListener("pointerdown", (e) => { if (onSnow(e)) finger = { x: e.clientX, y: e.clientY, t: performance.now(), far: 0 }; }, { passive: true });
  addEventListener("pointermove", (e) => {
    if (!onSnow(e)) return; const now = performance.now(), f = finger || (finger = { x: e.clientX, y: e.clientY, t: now, far: 0, hover: true });
    const dt = Math.max(8, now - f.t) / 1000, vx = Math.max(-900, Math.min(900, (e.clientX - f.x) / dt)), vy = Math.max(-900, Math.min(900, (e.clientY - f.y) / dt)); f.far += Math.hypot(e.clientX - f.x, e.clientY - f.y); f.x = e.clientX; f.y = e.clientY; f.t = now;
    if (!f.hover && f.far > 30) poke();
    for (const p of bits) { const d = Math.hypot(p.x - f.x, p.y - f.y); if (d < 110) { const k = (1 - d / 110) * 0.5; p.vx = (p.vx || 0) + vx * k; p.vy = (p.vy || 0) + vy * k; } }
    if (!f.hover) for (let i = Math.floor((f.x - 34) / COL); i <= (f.x + 34) / COL; i++) if (pile[i] > 1 && f.y > floor() - pile[i] - 14) { puff(i * COL, floor() - pile[i], 2, 60 + Math.abs(vx) * 0.25); const cut = pile[i] * 0.45; pile[i] -= cut; land(i * COL + Math.sign(vx) * 60, cut * 0.5); }
  }, { passive: true });
  addEventListener("pointerup", (e) => { const f = finger; finger = null; if (f && !f.hover && f.far < 12 && onSnow(e)) toss(e.clientX, e.clientY); });
  addEventListener("pointercancel", () => (finger = null));
  let jolt = 0; addEventListener("devicemotion", (e) => { const a = e.accelerationIncludingGravity; if (!a || busy || kind !== "xmas") return; if (Math.hypot(a.x || 0, a.y || 0, a.z || 0) > 24 && Date.now() - jolt > 250) { taps.push(jolt = Date.now()); taps = taps.filter((t) => Date.now() - t < 1600); if (taps.length > 2) { taps = []; poke(); blizzard(); } } });
  const snow = (dt) => {
    const base = floor(), n = Math.ceil(w / COL) + 1; if (pile.length !== n) pile = Array.from({ length: n }, (_, i) => pile[i] ?? 5 + Math.sin(i * 0.35) * 3);
    storm = Math.max(0, storm - dt); const wind = storm ? 340 * Math.sin(storm * 2.4) : 0, want = storm ? 260 : 0;
    while (want && bits.length < want) bits.push(Object.assign(seed(false), { x: Math.random() * w * 1.4 - w * 0.2, extra: true, v: 160 + Math.random() * 160 }));
    for (let i = 1; i < n; i++) { const d = pile[i - 1] - pile[i]; if (Math.abs(d) > 5) { const m = (Math.abs(d) - 5) * 0.2 * Math.sign(d); pile[i - 1] -= m; pile[i] += m; } } // steep heaps slide
    x.fillStyle = "#fff";
    bits = bits.filter((p) => {
      p.a += dt; p.vx = (p.vx || 0) * (1 - 2.2 * dt); p.vy = (p.vy || 0) * (1 - 2.2 * dt);
      p.x += (Math.sin(p.a) * 14 + p.vx + wind * (0.5 + p.d)) * dt; p.y += (p.v + p.vy) * dt;
      const i = Math.round(p.x / COL), top = base - (pile[i] ?? 0);
      if (p.y >= top) { if (p.y < top + 60) land(p.x, p.s * 1.4); if (p.extra && !storm) return false; Object.assign(p, seed(false), { vx: 0, vy: 0, extra: p.extra }); if (p.extra) p.v = 160 + Math.random() * 160; }
      if (p.y < -90) p.y = -20; if (p.x < -40) p.x = w + 30; else if (p.x > w + 40) p.x = -30;
      x.globalAlpha = 0.45 + p.d * 0.5; x.beginPath(); x.arc(p.x, p.y, p.s * 0.7, 0, 7); x.fill(); return true;
    });
    x.globalAlpha = 1;
    if (!calm) { x.beginPath(); x.moveTo(0, base + 4); pile.forEach((d, i) => x.lineTo(i * COL, base - d)); x.lineTo(w, base + 4); x.closePath(); x.fill(); x.strokeStyle = "rgba(120,150,230,.45)"; x.lineWidth = 2; x.beginPath(); pile.forEach((d, i) => x[i ? "lineTo" : "moveTo"](i * COL, base - d)); x.stroke(); }
    splats = splats.filter((s) => { s.l -= dt; if (s.l <= 0) return false; s.y += (s.l < 2.2 ? 9 : 0) * dt; x.globalAlpha = Math.min(1, s.l); x.fillStyle = "#fff"; for (const [dx, dy, r2] of [[0, 0, 17], ...s.blobs]) { x.beginPath(); x.arc(s.x + dx, base + s.y + dy, r2, 0, 7); x.fill(); } return true; });
    x.globalAlpha = 0.95; x.fillStyle = "#fff";
    puffs = puffs.filter((p) => { p.vy += 420 * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.y > base - (pile[Math.round(p.x / COL)] ?? 0)) { land(p.x, p.s * 0.4); return false; } x.beginPath(); x.arc(p.x, p.y, p.s, 0, 7); x.fill(); return true; });
    balls = balls.filter((b) => { b.t += calm ? 1 : dt / 0.38; if (b.t >= 1) { smash(b); return false; } const k = b.t, px = b.x0 + (b.x - b.x0) * k, py = b.y0 + (b.y - b.y0) * k - Math.sin(k * Math.PI) * 60; x.globalAlpha = 1; x.beginPath(); x.arc(px, py, 22 - 12 * k, 0, 7); x.fill(); x.fillStyle = "rgba(120,150,230,.35)"; x.beginPath(); x.arc(px + 3, py + 3, (22 - 12 * k) * 0.7, 0, 7); x.fill(); x.fillStyle = "#fff"; return true; });
    x.globalAlpha = 1;
  };
  let last = 0, spark = 0;
  const step = (t) => {
    requestAnimationFrame(step);
    if (document.hidden || busy) { last = t; return; }
    const dt = Math.min(0.05, (t - last) / 1000); last = t;
    x.restore(); x.save(); x.setTransform(r, 0, 0, r, 0, 0); x.clearRect(0, 0, w, h);
    if (kind === "ny" && !calm && (spark -= dt) < 0) {
      spark = 0.7 + Math.random() * 1.3; const cx = w * (0.12 + Math.random() * 0.76), cy = h * (0.06 + Math.random() * 0.24), col = any(THEMES.ny.bits.slice(0, 3)), n = 34;
      for (let i = 0; i < n; i++) { const a = (i / n) * 6.283, sp = 60 + Math.random() * 90; bits.push({ x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, l: 1.5, c: col }); }
    }
    // Only the sky gets weather. It never falls across words people are trying to read.
    const low = $(".hero")?.getBoundingClientRect().bottom ?? 0; if (low <= 0) return;
    x.beginPath(); x.rect(0, 0, w, low - 40); x.clip();
    if (kind === "xmas") return snow(dt);
    bits = bits.filter((p) => {
      if (kind === "ny") { p.l -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 45 * dt; p.vx *= 0.985; if (p.l <= 0) return false; x.globalAlpha = Math.min(1, p.l); x.fillStyle = p.c; x.beginPath(); x.arc(p.x, p.y, 2.2, 0, 7); x.fill(); return true; }
      p.a += dt; p.y += p.v * dt; p.x += Math.sin(p.a) * 14 * dt;
      if (p.y > h + 60 || p.y < -70) Object.assign(p, seed(false));
      if (kind === "bday") { x.globalAlpha = 0.85; x.strokeStyle = "rgba(255,255,255,.7)"; x.lineWidth = 1.2; x.beginPath(); x.moveTo(p.x, p.y + p.s); x.quadraticCurveTo(p.x + 5, p.y + p.s * 2, p.x, p.y + p.s * 3); x.stroke(); x.fillStyle = p.c === "#FFFFFF" ? "#FF5DA2" : p.c; x.beginPath(); x.ellipse(p.x, p.y, p.s * 0.82, p.s, 0, 0, 7); x.fill(); }
      else { x.globalAlpha = 0.7; x.fillStyle = "#FFF3B8"; x.beginPath(); x.arc(p.x, p.y, 1.8, 0, 7); x.fill(); }
      return true;
    });
    x.globalAlpha = 1;
  };
  addEventListener("resize", () => { size(); fill(); });
  size(); requestAnimationFrame(step);
  return { set(k) { kind = k; bits = []; balls = []; splats = []; puffs = []; storm = 0; fill(); }, rest(b) { busy = b; if (b) { x.restore(); x.clearRect(0, 0, c.width, c.height); } } };
})();

// ---------- confetti ----------
const Pop = (() => {
  const c = document.createElement("canvas"), x = c.getContext("2d"); c.id = "pop"; document.body.append(c);
  let bits = [], run = false, last = 0;
  const step = (t) => {
    const dt = Math.min(0.04, (t - last) / 1000 || 0.016); last = t;
    x.clearRect(0, 0, c.width, c.height);
    bits = bits.filter((p) => { p.l -= dt; p.vy += 900 * dt; p.vx *= 0.985; p.vy = Math.min(p.vy, 420); p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt; if (p.l <= 0 || p.y > c.height + 30) return false; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = p.c; x.scale(1, Math.cos(p.a * 2)); if (p.o) { x.beginPath(); x.arc(0, 0, p.s / 2, 0, 7); x.fill(); } else x.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * 0.66); x.restore(); return true; });
    if (bits.length) requestAnimationFrame(step); else run = false;
  };
  const add = (n, px, py, sp, up) => {
    if (calm) n = Math.min(n, 12);
    if (!run) { c.width = innerWidth; c.height = innerHeight; }
    const cs = THEMES[theme].bits;
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = sp * (0.3 + Math.random()); bits.push({ x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v - up, a: a * 3, va: (Math.random() - 0.5) * 16, s: 7 + Math.random() * 10, c: any(cs), l: 3.6, o: Math.random() < 0.3 }); }
    if (!run) { run = true; last = performance.now(); requestAnimationFrame(step); }
  };
  return {
    burst(n = 60, px = innerWidth / 2, py = innerHeight / 2) { add(n, px, py, 460, 260); },
    party() { add(80, 0, innerHeight * 0.75, 620, 620); add(80, innerWidth, innerHeight * 0.75, 620, 620); setTimeout(() => add(90, innerWidth / 2, innerHeight * 0.25, 520, 200), 420); },
  };
})();
const REACT = ["😂", "🔥", "😱", "👏", "❤️", "🙈"];
function floatUp(e, name) {
  const d = document.createElement("div"); d.className = "floaty"; d.style.left = 8 + Math.random() * 76 + "%"; d.innerHTML = `${REACT[e] || ""}<small>${esc(name)}</small>`;
  document.body.append(d); setTimeout(() => d.remove(), 2600);
}

// ---------- keep the screen awake while people are playing ----------
let awake = null;
async function stayAwake(on) { try { if (on && !awake && navigator.wakeLock) { awake = await navigator.wakeLock.request("screen"); awake.addEventListener("release", () => (awake = null)); } else if (!on && awake) awake.release(); } catch {} }

// ---------- the big picture on the home screen ----------
const tree = (x, y, s, a = "#1C7A5A", b = "#fff") => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-2" y="-4" width="4" height="7" fill="#6B3F2A"/><path d="M0-40l11 16H6l9 11H9l9 11h-36l9-11h-6l9-11h-5z" fill="${a}"/><path d="M0-40l6 9q-6 4-12 0zM-6-15q5 3 12 0l2 3q-8 4-17 1z" fill="${b}" opacity=".9"/></g>`;
function scene() {
  const wide = innerWidth > 700, spot = wide ? 648 : 500; // wide screens crop the top of the picture, so the big things move aside and down
  const wrap = (inner) => `<svg class="scene" viewBox="0 0 800 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${inner}</svg>`;
  if (theme === "xmas") return wrap(`<circle cx="650" cy="82" r="34" fill="#FFF4D2"/><circle cx="636" cy="74" r="34" fill="#4B3A8F"/>
    <path d="M0 300q120-90 260-40t280-30 260 20v170H0z" fill="#7C6BC4"/><path d="M0 330q150-70 330-20t470-30v140H0z" fill="#B9B4EC"/>
    ${tree(80, 338, 1.3, "#17604D")}${tree(136, 344, 0.9, "#1C7A5A")}${tree(750, 332, 1.4, "#17604D")}${tree(560, 346, 0.8, "#1C7A5A")}${tree(232, 350, 1.1)}
    <g transform="translate(${spot} 268)"><path d="M-46 0h92v62h-92z" fill="#A8472F"/><path d="M-46 14h92M-46 28h92M-46 42h92" stroke="#8C3724" stroke-width="2"/><path d="M-62 6L0-46 62 6z" fill="#fff"/><path d="M22-40h16v26L22-27z" fill="#8C3724"/><rect x="-34" y="16" width="22" height="22" rx="2" fill="#FFD166"/><rect x="12" y="16" width="22" height="22" rx="2" fill="#FFD166"/><path d="M-23 16v22M-34 27h22M23 16v22M12 27h22" stroke="#A8472F" stroke-width="2"/><path d="M-9 62V34q9-9 18 0v28z" fill="#17604D"/><circle cx="0" cy="42" r="4.5" fill="none" stroke="#E0343F" stroke-width="2.5"/></g>
    <g transform="translate(0 ${wide ? 130 : 0})"><g class="sleigh"><g transform="translate(0 0)" fill="#2A1E63"><path d="M0 20q2 14 18 14h30q10 0 12-16l-8 4H22q-10 0-12-12z"/><path d="M-4 38h62q8 0 8-7" fill="none" stroke="#2A1E63" stroke-width="3"/><circle cx="30" cy="8" r="8"/><path d="M22 4l14-10 4 8z"/><path d="M60 22q30-8 52-4M112 12q8-8 18 0l10-2-6 8-3 14h-3l-1-9h-12l-3 9h-3l1-12zM158 6q8-8 18 0l10-2-6 8-3 14h-3l-1-9h-12l-3 9h-3l1-12zM112 18q24-8 46-10" stroke="#2A1E63" stroke-width="2"/></g><circle cx="187" cy="4" r="3" fill="#FF4D5A"/></g></g>
    <path d="M0 356q200-34 400-8t400-10v90H0z" class="gnd"/><g transform="translate(352 356)"><circle r="17" cy="6" fill="#fff"/><circle r="12" cy="-18" fill="#fff"/><path d="M-9-28h18v-4H5v-10H-5v10h-4z" fill="#2A1E63"/><circle cx="-4" cy="-20" r="1.6" fill="#2A1E63"/><circle cx="4" cy="-20" r="1.6" fill="#2A1E63"/><path d="M0-17l11 3-11 1z" fill="#FF8A3D"/><path d="M-11-9q11 6 22 0l1 4q-12 6-24 0z" fill="#E0343F"/></g>`);
  if (theme === "ny") { const b = [[0, 60, 150], [66, 46, 210], [118, 70, 120], [196, 40, 250], [242, 64, 170], [312, 44, 130], [362, 76, 200], [446, 42, 280], [494, 68, 150], [570, 50, 220], [626, 74, 130], [708, 44, 240], [758, 50, 160]]; return wrap(b.map(([x, w, h], i) => `<rect x="${x}" y="${390 - h}" width="${w}" height="${h}" fill="${i % 2 ? "#2B2470" : "#352C86"}"/>` + Array.from({ length: Math.floor(h / 26) * 2 }, (_, k) => (k * 7 + i * 3) % 4 ? `<rect x="${x + 9 + (k % 2) * (w - 30)}" y="${400 - h + Math.floor(k / 2) * 26}" width="11" height="13" rx="1.5" fill="#FFD166" opacity="${0.45 + ((k * 5 + i) % 5) / 9}"/>` : "").join("")).join("") + `<path d="M467 110V60" stroke="#FFC83D" stroke-width="4"/><circle cx="467" cy="54" r="11" fill="#FF5DA2"/><path d="M0 372q200-26 400-6t400-8v70H0z" class="gnd"/>`); }
  if (theme === "bday") return wrap(`<path d="M0 320q160-80 340-30t460-40v170H0z" fill="#FFB3D3"/><path d="M0 40Q200 120 400 50T800 40" fill="none" stroke="#fff" stroke-width="3"/>${Array.from({ length: 13 }, (_, i) => { const x = 30 + i * 61, y = 46 + Math.sin((x / 800) * 12.5) * 24 + 12; return `<path d="M${x - 15} ${y}h30l-15 30z" fill="${THEMES.bday.bits[i % 4]}"/>`; }).join("")}
    <g transform="translate(${wide ? 672 : 486} ${wide ? 262 : 250}) scale(${wide ? 0.85 : 0.9})"><ellipse cy="118" rx="112" ry="12" fill="#fff"/><path d="M-84 52h168v64H-84z" fill="#FF5DA2"/><path d="M-84 52h168v16q-14 18-28 0-14 18-28 0-14 18-28 0-14 18-28 0-14 18-28 0-14 18-28 0z" fill="#fff"/><path d="M-54 4H54v48H-54z" fill="#8C5CFF"/><path d="M-54 4H54v12q-13 16-27 0-13 16-27 0-13 16-27 0-13 16-27 0z" fill="#FFF0B3"/>${[-34, -11, 12, 35].map((x, i) => `<rect x="${x - 3}" y="-24" width="6" height="28" fill="${["#4BC6F0", "#FFC83D", "#FF5DA2", "#4BC6F0"][i]}"/><path class="flame" d="M${x}-42q8 10 0 17q-8-7 0-17z" fill="#FF8A3D"/>`).join("")}</g><path d="M0 368q200-26 400-6t400-8v70H0z" class="gnd"/>`);
  return wrap(`<circle cx="${wide ? 730 : 540}" cy="${wide ? 262 : 170}" r="${wide ? 34 : 52}" fill="#FFE08A"/><path d="M0 310q100-70 230-20 90-120 190-6 130-70 380 10v130H0z" fill="#5BBE8E"/><path d="M0 340q180-60 380-14t420-16v110H0z" fill="#34A271"/>
    <g transform="translate(176 340)"><path d="M-5 0q2-40-14-62l6-2q12 14 14 32 4-20 18-34l5 4Q6-40 7 0z" fill="#6B3F2A"/><path d="M-74-62q6-24 40-24 14-16 44-10 34-6 40 12 24 2 22 22-70 10-146 0z" fill="#1F7A55"/></g><g transform="translate(${spot} 340)"><path d="M-30-4h60v32h-60z" fill="#D98B4A"/><path d="M-44 0L0-40 44 0z" fill="#8A5A2B"/><path d="M-8 28V8q8-8 16 0v20z" fill="#5B3416"/></g><path d="M0 368q200-26 400-6t400-8v70H0z" class="gnd"/>`);
}
