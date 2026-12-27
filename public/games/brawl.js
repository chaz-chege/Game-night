// The brawl. On a phone this is a joystick and a throw button. On the big screen it is the whole arena.
const BRAWL = { xmas: { ammo: "", bg: "#DDF1FF", floor: "#BFE3FA", rim: "#7FBDE6", storm: "rgba(60,90,160,.55)" }, ny: { ammo: "💥", bg: "#241B66", floor: "#33298A", rim: "#FF5DA2", storm: "rgba(255,60,90,.4)" }, bday: { ammo: "🍰", bg: "#FFE3F0", floor: "#FFD0E4", rim: "#FF5DA2", storm: "rgba(140,60,200,.45)" }, any: { ammo: "🥭", bg: "#C9EBB4", floor: "#B2DE98", rim: "#5D9C3C", storm: "rgba(190,90,20,.45)" } };
const AW = 1600, AH = 860, PERKS = ["🛡️", "⚡", "🎯"];
let brSim = null, brPhone = -1;

// ---------- the arena ----------
function brNew(r, ps) {
  const n = ps.length, img = (p) => { const i = new Image(); i.src = "data:image/svg+xml," + encodeURIComponent(face(p.name).replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg" width="140" height="140"')); return i; };
  return { r, t: -2.6, balls: [], perks: [], nextPerk: 6, out: [], sent: 0, ps: ps.map((p, i) => { const a = (i / n) * 6.283 - 1.57; return { id: p.id, name: p.name, c: COLORS[p.c], img: img(p), x: AW / 2 + Math.cos(a) * 560, y: AH / 2 + Math.sin(a) * 290, vx: 0, vy: 0, jx: 0, jy: 0, fx: -Math.cos(a), fy: -Math.sin(a), hp: 4, cool: 0, safe: 0, fast: 0, wide: 0, shield: 0, burn: 0 }; }) };
}
const brInset = (t) => Math.max(0, Math.min(300, (t - 22) * 9)); // the edge closes in, so nobody can hide forever
function brHurt(b, p) {
  if (p.shield > 0) { p.shield = 0; p.safe = 0.6; Snd.ding(); return; }
  p.hp--; p.safe = 0.9; Snd.pop();
  if (p.hp <= 0) { b.out.unshift(p.id); b.ps = b.ps.filter((q) => q !== p); Snd.boom(); const c = $("#arena")?.getBoundingClientRect(); if (c) Pop.burst(60, c.left + (p.x / AW) * c.width, c.top + (p.y / AH) * c.height); }
}
function brThrow(b, p) {
  if (b.t < 0 || p.cool > 0) return; p.cool = 0.42; const a = Math.atan2(p.fy, p.fx);
  for (const d of p.wide > 0 ? [-0.24, 0, 0.24] : [0]) b.balls.push({ by: p.id, x: p.x + Math.cos(a + d) * 58, y: p.y + Math.sin(a + d) * 58, vx: Math.cos(a + d) * 820, vy: Math.sin(a + d) * 820, l: 1.25, s: Math.random() * 6 });
  Snd.tap();
}
function brStep(b, dt) {
  b.t += dt; if (b.t < 0) return; const e = brInset(b.t);
  for (const p of [...b.ps]) {
    for (const k of ["cool", "safe", "fast", "wide"]) p[k] = Math.max(0, p[k] - dt);
    const sp = p.fast > 0 ? 560 : 380; p.vx += (p.jx * sp - p.vx) * Math.min(1, dt * 7); p.vy += (p.jy * sp - p.vy) * Math.min(1, dt * 7);
    if (Math.hypot(p.jx, p.jy) > 0.25) { p.fx = p.jx; p.fy = p.jy; }
    p.x = Math.max(46, Math.min(AW - 46, p.x + p.vx * dt)); p.y = Math.max(46, Math.min(AH - 46, p.y + p.vy * dt));
    const wet = p.x < e || p.x > AW - e || p.y < e * 0.75 || p.y > AH - e * 0.75; p.burn = wet ? p.burn + dt : 0;
    if (p.burn > 1.3) { p.burn = 0; brHurt(b, p); }
  }
  for (const p of b.ps) for (const q of b.ps) if (p !== q) { const dx = p.x - q.x, dy = p.y - q.y, d = Math.hypot(dx, dy) || 1; if (d < 88) { const k = (88 - d) / 2 / d; p.x += dx * k; p.y += dy * k; } }
  b.balls = b.balls.filter((s) => { s.x += s.vx * dt; s.y += s.vy * dt; s.s += dt * 9; if ((s.l -= dt) < 0 || s.x < 0 || s.x > AW || s.y < 0 || s.y > AH) return false; const p = b.ps.find((q) => q.id !== s.by && Math.hypot(q.x - s.x, q.y - s.y) < 60); if (!p) return true; if (p.safe <= 0) { p.vx += s.vx * 0.9; p.vy += s.vy * 0.9; brHurt(b, p); } return false; });
  if ((b.nextPerk -= dt) < 0) { b.nextPerk = 6 + Math.random() * 3; if (b.perks.length < 3) b.perks.push({ k: Math.floor(Math.random() * 3), x: 340 + Math.random() * (AW - 680), y: 260 + Math.random() * (AH - 520) }); }
  b.perks = b.perks.filter((k) => { const p = b.ps.find((q) => Math.hypot(q.x - k.x, q.y - k.y) < 80); if (!p) return true; if (k.k === 0) p.shield = 1; else if (k.k === 1) p.fast = 6; else p.wide = 6; Snd.ding(); return false; });
}
const brOrder = (b) => [...[...b.ps].sort((p, q) => q.hp - p.hp).map((p) => p.id), ...b.out];
function brPaint(b, c) {
  const x = c.getContext("2d"), th = BRAWL[theme], e = brInset(b.t); x.setTransform(c.width / AW, 0, 0, c.height / AH, 0, 0);
  x.fillStyle = th.bg; x.fillRect(0, 0, AW, AH); x.fillStyle = th.floor; for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) if ((i + j) % 2) x.fillRect((i * AW) / 9, (j * AH) / 5, AW / 9, AH / 5);
  if (e) { x.fillStyle = th.storm; x.beginPath(); x.rect(0, 0, AW, AH); x.rect(e, e * 0.75, AW - 2 * e, AH - 1.5 * e); x.fill("evenodd"); x.strokeStyle = th.rim; x.lineWidth = 8; x.strokeRect(e, e * 0.75, AW - 2 * e, AH - 1.5 * e); }
  x.textAlign = "center"; x.textBaseline = "middle"; x.font = "52px sans-serif";
  for (const k of b.perks) { x.fillStyle = "#fff"; x.beginPath(); x.arc(k.x, k.y, 40 + Math.sin(b.t * 5) * 4, 0, 7); x.fill(); x.fillStyle = "#221B45"; x.fillText(PERKS[k.k], k.x, k.y + 4); }
  for (const p of b.ps) {
    if (p.safe > 0 && Math.floor(p.safe * 14) % 2) continue;
    const a = Math.atan2(p.fy, p.fx); x.fillStyle = "rgba(20,15,60,.18)"; x.beginPath(); x.ellipse(p.x, p.y + 42, 42, 14, 0, 0, 7); x.fill();
    x.save(); x.translate(p.x, p.y); x.rotate(a); x.fillStyle = "#221B45"; x.beginPath(); x.moveTo(74, 0); x.lineTo(50, -16); x.lineTo(50, 16); x.fill(); x.restore();
    x.fillStyle = p.c; x.beginPath(); x.arc(p.x, p.y, 46, 0, 7); x.fill(); x.lineWidth = 6; x.strokeStyle = p.shield ? "#FFC83D" : "#fff"; x.stroke();
    if (p.shield) { x.strokeStyle = "rgba(255,200,61,.8)"; x.beginPath(); x.arc(p.x, p.y, 58, 0, 7); x.stroke(); }
    if (p.img.complete && p.img.naturalWidth) x.drawImage(p.img, p.x - 44, p.y - 46, 88, 88);
    x.font = "400 30px 'Lilita One',sans-serif"; x.lineWidth = 7; x.strokeStyle = "#221B45"; x.fillStyle = "#fff"; x.strokeText(p.name, p.x, p.y + 72); x.fillText(p.name, p.x, p.y + 72);
    for (let i = 0; i < 4; i++) { x.fillStyle = i < p.hp ? "#FF4D5A" : "rgba(34,27,69,.3)"; x.beginPath(); x.arc(p.x - 27 + i * 18, p.y - 74, 7, 0, 7); x.fill(); }
  }
  x.font = "46px sans-serif"; for (const s of b.balls) { if (th.ammo) { x.save(); x.translate(s.x, s.y); x.rotate(s.s); x.fillStyle = "#000"; x.fillText(th.ammo, 0, 3); x.restore(); } else { x.fillStyle = "#fff"; x.strokeStyle = "#8DBFE0"; x.lineWidth = 4; x.beginPath(); x.arc(s.x, s.y, 19, 0, 7); x.fill(); x.stroke(); } }
  if (b.t < 0.6) { x.font = "400 230px 'Lilita One',sans-serif"; x.lineWidth = 26; x.strokeStyle = "#221B45"; x.fillStyle = "#fff"; const w = b.t < 0 ? String(Math.ceil(-b.t)) : "FIGHT!"; x.strokeText(w, AW / 2, AH / 2); x.fillText(w, AW / 2, AH / 2); }
}
function brRun() {
  let last = performance.now(), beep = 9; const me = brSim;
  const loop = (now) => {
    const c = $("#arena"); if (brSim !== me || !c || !live) return;
    let dt = Math.min(0.25, (now - last) / 1000); last = now; while (dt > 0) { brStep(me, Math.min(dt, 0.02)); dt -= 0.02; }
    const n = Math.ceil(-me.t); if (n !== beep && n >= 0) { beep = n; Snd.beep(n); }
    if ((me.ps.length < 2 || me.t > 75) && now - me.sent > 2500) { me.sent = now; send({ t: "result", order: brOrder(me) }); }
    brPaint(me, c); requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
function brJoy(m) { const p = brSim?.ps.find((q) => q.id === m.from); if (!p) return; p.jx = m.x; p.jy = m.y; if (m.f) brThrow(brSim, p); }

// ---------- the controller ----------
let stk = { x: 0, y: 0, id: null, ox: 0, oy: 0 }, stkSent = "";
const stkSend = (f) => { send({ t: "joy", x: +stk.x.toFixed(2), y: +stk.y.toFixed(2), f }); stkSent = stk.x.toFixed(2) + stk.y.toFixed(2); };
setInterval(() => { if (!tv && S?.game === "brawl" && S.phase === "play" && stk.x.toFixed(2) + stk.y.toFixed(2) !== stkSent) stkSend(0); }, 50);
app.addEventListener("pointerdown", (e) => {
  const s = e.target.closest("#stick"); if (e.target.closest("#throw")) { e.preventDefault(); buzz(15); stkSend(1); }
  if (s) { e.preventDefault(); s.setPointerCapture?.(e.pointerId); Object.assign(stk, { id: e.pointerId, ox: e.clientX, oy: e.clientY }); }
});
const stkEnd = (e) => { if (e.pointerId === stk.id) { stk.id = null; stk.x = stk.y = 0; const n = $("#nub"); if (n) n.style.translate = "0 0"; } };
addEventListener("pointermove", (e) => { if (e.pointerId !== stk.id || stk.id === null) return; let x = (e.clientX - stk.ox) / 60, y = (e.clientY - stk.oy) / 60; const d = Math.hypot(x, y); if (d > 1) { x /= d; y /= d; } stk.x = x; stk.y = y; const n = $("#nub"); if (n) n.style.translate = `${x * 46}px ${y * 46}px`; });
addEventListener("pointerup", stkEnd); addEventListener("pointercancel", stkEnd);
const stkKeys = new Set(), stkKey = (e, on) => { if (tv || S?.game !== "brawl" || S.phase !== "play") return; if (e.code === "Space") { e.preventDefault(); if (on && !e.repeat) stkSend(1); return; } if (!e.key.startsWith("Arrow")) return; e.preventDefault(); on ? stkKeys.add(e.key) : stkKeys.delete(e.key); stk.x = stkKeys.has("ArrowRight") - stkKeys.has("ArrowLeft"); stk.y = stkKeys.has("ArrowDown") - stkKeys.has("ArrowUp"); };
addEventListener("keydown", (e) => stkKey(e, true)); addEventListener("keyup", (e) => stkKey(e, false));

function brawlView() {
  const m = S.brawl, hud = `<div class="hud"><div class="lvl">Round<b>${m.r + 1}</b><small>of ${m.n}</small></div></div>`;
  if (S.phase === "reveal") { brSim = null; brPhone = -1; const [a, ...rest] = m.res || [], row = (r) => `<div class="pl"><i style="background:${col(r.id)}">${initial(who(r.id))}</i><b>${who(r.id)}</b>${r.pts ? `<em>+${r.pts}</em>` : ""}</div>`; app.innerHTML = `${bar()}<main class="mid">${hud}<h2 class="q">${a ? who(a.id) + " is the last one standing" : "Nobody was left to count"}</h2><div class="plist">${(m.res || []).map(row).join("")}</div></main>`; return; }
  if (tv) {
    if ($("#arena") && brSim?.r === m.r) return;
    app.innerHTML = `${bar()}<main>${hud}<canvas id="arena" width="1600" height="860"></canvas></main>`; brSim = brNew(m.r, S.players.filter((p) => p.on)); return brRun();
  }
  if ($("#stick") && brPhone === m.r && S.screen) return;
  brPhone = m.r; stk.x = stk.y = 0;
  app.innerHTML = `${bar()}<main>${S.screen ? `<h2 class="q">Eyes on the big screen</h2><div class="ctrl"><div id="stick" role="application" aria-label="Drag to move"><span id="nub"></span><small>Drag to move</small></div><button id="throw">THROW</button></div><p class="hint">Four hits and you are out. Grab the white bubbles.</p>` : `<div class="mid" style="flex:1;display:flex;flex-direction:column;gap:16px"><h2 class="q">The big screen has gone</h2><p class="hint">Open it again to carry on.</p>${S.host === pid ? '<button class="btn primary big" id="stopg">Pick another game</button>' : ""}</div>`}</main>`;
}
const brawlEnd = () => ptsEnd(S.brawl.pts, "rules the arena");
