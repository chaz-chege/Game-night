// One device mode. Everything here runs in the browser with no server: players, teams, the shelf, scores, and the
// small engine the games are built on.
//
// A game is an entry in PG: { name, line, min, how: [steps], play() }. Inside play():
//   stage(key, html, acts)  draws a full screen and stops every timer from the previous one. Elements with
//                           data-p="name" data-x="value" call acts.name(value).
//   every / after / clock   timers that stop by themselves on the next stage()
//   finish(key, title, points)  shares out points and shows the end screen
//   keep(key, data)         saves the game on this device. Call it at the start of every turn and after every score.
//                           Phones throw pages away without warning, so play(data) must be able to carry on from it.
//   pnow()                  a clock that stops while the page is out of sight. Use it for anything timed.
const PG = {};
const PT = (() => { try { return JSON.parse(ls.get("party")) || null; } catch { return null; } })() || { players: [] };
const ptSave = () => ls.set("party", JSON.stringify(PT));
const pls = () => PT.players;
const team = (t) => pls().filter((p) => p.t === t);
const tname = (t) => THEMES[theme].teams[t];
const pface = (p, cls) => ava(p.n, p.c, cls);
const chipP = (p, extra = "") => `<div class="pl">${pface(p)}<b>${esc(p.n)}</b>${extra}</div>`;

let acts = {}, stops = [], ptNow = null, lastKey = "", queued = null, quitAt = 0;
const halt = () => { for (const f of stops.splice(0)) try { f(); } catch {} Snd.stop(); };
const onStop = (f) => stops.push(f);
const every = (ms, f) => { const i = setInterval(f, ms); onStop(() => clearInterval(i)); return () => clearInterval(i); };
// ---------- being interrupted ----------
let gone = 0, goneAt = document.hidden ? performance.now() : 0; const onBack = [];
const pnow = () => (goneAt || performance.now()) - gone;
document.addEventListener("visibilitychange", () => {
  if (document.hidden) goneAt ||= performance.now();
  else if (goneAt) { gone += performance.now() - goneAt; goneAt = 0; for (const f of onBack.splice(0)) f(); }
});
const keep = (k, d) => ls.set("game", JSON.stringify({ k, d, at: Date.now(), th: theme, opt: PG[k].opt }));
const drop = () => ls.set("game", "");
const ptSaved = () => { try { const g = JSON.parse(ls.get("game")); return g && PG[g.k] && Date.now() - g.at < 12 * 3600e3 && pls().length > 1 ? g : null; } catch { return null; } };
function ptResume() {
  const g = ptSaved(); if (!g) return ptHome();
  if (g.th !== theme) setTheme(g.th); PG[g.k].opt = g.opt;
  stage(g.k, `<div class="heroart wob">${ico(g.k)}</div><div class="bigt">Your game is still here</div><p class="say">Everyone's turns and scores are saved.</p><button class="btn primary big wbtn" data-p="go">Carry on</button><button class="btn ghost" data-p="shelf">Play something else</button>`, {
    go() { try { PG[g.k].play(g.d); } catch (e) { console.error(e); drop(); ptHome(); toast("That game could not be reopened"); } },
  });
}
const ids = (ps) => ps.map((p) => p.id), folk = (l) => l.map((id) => { const p = byId(id); if (!p) throw new Error("player missing"); return p; });
const after = (ms, f) => { let off = false; const go = () => { if (off) return; if (document.hidden) onBack.push(go); else f(); }, i = setTimeout(go, ms); onStop(() => { off = true; clearTimeout(i); }); return () => { off = true; clearTimeout(i); }; }

const iconBtns = (quit) => `<button data-p="snd" aria-label="Sound on or off">${Snd.quiet ? "🔇" : "🔊"}</button><button data-p="${quit[0]}">${quit[1]}</button>`;
function paint(cls, html, a, keepY) {
  halt(); acts = a || {};
  const y = keepY ? scrollY : 0;
  document.body.className = cls; app.innerHTML = html; scrollTo(0, y);
}
function stage(k, html, a = {}, o = {}) {
  ptNow = null;
  document.body.style.setProperty("--gc", o.color || GC[k]);
  paint("stage " + (o.cls || ""), `<header><span class="brand">${esc(o.title || PG[k]?.name || "Pamoja")}</span>${iconBtns(["quit", "Quit"])}</header>${o.raw ? html : `<div class="stagewrap">${html}</div>`}`, a);
}
app0();
function app0() {
  const root = $("#app");
  root.addEventListener("click", (e) => {
    const b = e.target.closest("[data-p]"); if (!b || b.disabled) return;
    const n = b.dataset.p, f = acts[n] || BASE[n];
    if (f) { if (!acts.hush) buzz(10); if (n !== "snd" && !acts.hush) Snd.tap(); f(b.dataset.x, b, e); }
  });
  // Pads answer on touch, not release, and several fingers can play at once.
  root.addEventListener("pointerdown", (e) => { const b = e.target.closest("[data-pad]"); if (b && acts.pad) { e.preventDefault(); padHit(+b.dataset.pad); } });
  root.addEventListener("contextmenu", (e) => { if (e.target.closest("[data-pad],.peek,canvas")) e.preventDefault(); });
  addEventListener("keydown", (e) => { const i = KEYS.indexOf(e.key.toLowerCase()); if (i >= 0 && !e.repeat && acts.pad && page === "party" && $(`[data-pad="${i}"]`)) padHit(i); });
}
const KEYS = ["q", "p", "z", "m"];
function padHit(i) { const b = $(`[data-pad="${i}"]`); if (!b) return; b.classList.add("dn"); setTimeout(() => b.classList.remove("dn"), 90); acts.pad(i); }
const BASE = {
  snd: () => H.snd(),
  quit() { if (Date.now() - quitAt < 2500) { drop(); ptHome(); } else { quitAt = Date.now(); toast("Tap Quit again to leave this game"); } },
  shelf: () => { drop(); ptHome(); },
  out() { halt(); page = "home"; stayAwake(false); render(); },
  open: (k) => ptIntro(k),
};

// ---------- little building blocks ----------
const pick1 = {}; // shuffled queues, so nothing repeats until a whole deck has been used
function deal(key, list) { let q = pick1[key]; if (!q || !q.length) q = pick1[key] = mix(list); return q.pop(); }
function clock(sec, end, o = {}) {
  const t0 = pnow(), bar = $("#tm i"), num = $("#tn"); let said = -1, over = false;
  every(60, () => {
    if (over) return;
    const left = Math.max(0, sec - (pnow() - t0) / 1000), s = Math.ceil(left);
    if (bar) bar.style.width = (left / sec) * 100 + "%";
    if (num) num.textContent = s;
    if (s !== said) { said = s; if (s <= (o.hot ?? 5) && s > 0) { Snd.tick(true); $("#tm")?.classList.add("hot"); } else if (o.loud) Snd.tick(); }
    if (left <= 0) { over = true; end(); }
  });
}
const TM = '<div class="tm" id="tm"><i></i></div>';
function count3(k, go, word = "GO!") {
  let n = 3; stage(k, `<div class="huge" id="c3" style="font-size:min(50vmin,340px)">3</div>`); Snd.beep(3);
  every(750, () => { n--; const e = $("#c3"); if (n < 0) return go(); if (!e) return; e.outerHTML = `<div class="huge pop" id="c3" style="font-size:min(${n ? 50 : 34}vmin,340px)">${n || word}</div>`; Snd.beep(n); });
}
// "Pass it to..." screen before a turn.
function passTo(k, p, line, go, btn = "I'm ready") {
  stage(k, `<p class="say">Hand it to</p><div class="wob">${pface(p, "xl")}</div><div class="huge">${esc(p.n)}</div><p class="say">${line}</p><button class="btn primary big wbtn" data-p="go">${btn}</button>`, { go });
}
// Hold to look, let go to hide. Used wherever one device has to keep a secret.
function peek(html, first) {
  let seen = false; const b = $(".peek"); if (!b) return;
  const shut = b.innerHTML, open = () => { b.classList.add("open"); b.innerHTML = html; Snd.pop(); if (!seen) { seen = true; first?.(); } }, close = () => { if (b.classList.contains("open")) { b.classList.remove("open"); b.innerHTML = shut; } };
  b.addEventListener("pointerdown", (e) => { e.preventDefault(); open(); });
  b.addEventListener("keydown", (e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); open(); } }); b.addEventListener("keyup", close); b.addEventListener("blur", close);
  addEventListener("pointerup", close); addEventListener("pointercancel", close); onStop(() => { removeEventListener("pointerup", close); removeEventListener("pointercancel", close); });
}
const PEEK = (k) => `<button class="peek">${ico(k)}Hold to look<small>Let go to hide it</small></button>`;
const faces = (list, act, on = () => false) => `<div class="targets" style="width:100%;max-width:720px">${list.map((p) => `<button class="tg ${on(p) ? "on" : ""}" data-p="${act}" data-x="${p.id}">${pface(p)}${esc(p.n)}</button>`).join("")}</div>`;
const byId = (id) => pls().find((p) => p.id === id);
const score2 = (s, now) => `<div class="score2">${[0, 1].map((t) => `<span class="t${t} ${now === t ? "now" : ""}">${tname(t)} ${s[t]}</span>`).join("")}</div>`;
const turns = (v) => { const q = v ? v.q.map(folk) : [0, 1].map((t) => mix(team(t))), i = v ? [...v.i] : [0, 0], next = (t) => q[t][i[t]++ % q[t].length]; next.at = () => ({ q: q.map(ids), i: [...i] }); return next; }; // everyone gets a go before anyone repeats

// ---------- finishing a game ----------
// points: { playerId: n }. rows: optional [player, text] lines to show.
function finish(k, title, points, rows) {
  for (const [id, n] of Object.entries(points)) { const p = byId(id); if (p) p.s = (p.s || 0) + n; }
  ptSave(); drop(); lastKey = k;
  const win = Object.entries(points).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).map(([id, n]) => [byId(id), n]).filter((x) => x[0]);
  stage(k, `<div class="trophy">${ico("cup")}</div><div class="bigt">${esc(title)}</div>
  ${rows ? `<div class="plist">${rows.map(([p, t]) => chipP(p, `<em>${t}</em>`)).join("")}</div>` : win.length ? `<div class="plist dance">${win.map(([p, n]) => chipP(p, `<em>+${n}</em>`)).join("")}</div>` : ""}
  <button class="btn primary big wbtn" data-p="shelf">Next game</button><button class="btn ghost" data-p="again">Play this one again</button>`, { again: () => PG[k].play() });
  Snd.fanfare(); Pop.party(); after(1500, () => Pop.party());
}
// Turns raw scores into 3, 2 and 1. Ties share a place, and nobody scores for zero.
const places = (score) => { const v = [...new Set(Object.values(score))].filter((n) => n > 0).sort((a, b) => b - a); return Object.fromEntries(Object.entries(score).map(([id, n]) => [id, n > 0 ? Math.max(0, 3 - v.indexOf(n)) : 0])); };
const leaders = (score) => { const top = Math.max(...Object.values(score)); return top > 0 ? Object.keys(score).filter((id) => score[id] === top).map((id) => byId(id)?.n).filter(Boolean) : []; };
const joinN = (a) => (a.length < 3 ? a.join(" and ") : a.slice(0, -1).join(", ") + " and " + a.at(-1));
function finishTeams(k, s) {
  const w = s[0] === s[1] ? -1 : s[0] > s[1] ? 0 : 1, pts = {};
  for (const p of pls()) pts[p.id] = w < 0 ? 1 : p.t === w ? 3 : 0;
  finish(k, w < 0 ? `A draw! ${s[0]} each` : `${tname(w)} win ${Math.max(...s)} to ${Math.min(...s)}`, pts);
}

// ---------- players ----------
const addP = (n) => {
  n = String(n).trim().slice(0, 14); if (!n) return false;
  if (pls().some((p) => p.n.toLowerCase() === n.toLowerCase())) { toast(n + " is already in"); return false; }
  if (pls().length >= 20) { toast("Twenty players is plenty"); return false; }
  const used = pls().map((p) => p.c), c = COLORS.findIndex((_, i) => !used.includes(i));
  PT.players.push({ id: "k" + Date.now().toString(36) + Math.floor(Math.random() * 1e4), n, c: c < 0 ? pls().length % COLORS.length : c, t: team(0).length <= team(1).length ? 0 : 1, s: 0 });
  ptSave(); Snd.pop(); return true;
};
function ptSetup() {
  ptNow = ptSetup;
  const n = pls().length;
  paint("wide", `<header><span class="brand">Who is playing?</span>${iconBtns(n >= 2 ? ["shelf", "Back"] : ["out", "Back"])}</header><main>
  <form class="row" id="addf"><input id="pn" maxlength="14" placeholder="Type a name" aria-label="Player name" autocomplete="off" enterkeyhint="done"><button class="btn primary">Add</button></form>
  ${n ? `<p class="lbl">Tap somebody to swap their team</p>` : `<div class="mid" style="padding:20px 0"><div class="heroart wob">${ico("oneup")}</div><p class="say">Add everyone in the room. Grandma too.</p></div>`}
  ${n ? `<div class="teams">${[0, 1].map((t) => `<div class="team t${t}"><h3>${tname(t)}</h3>${team(t).map((p) => `<div class="pl"><button data-p="swap" data-x="${p.id}" style="all:unset;cursor:pointer;display:flex;align-items:center;gap:6px;flex:1;min-width:0" aria-label="Move ${esc(p.n)} to the other team">${pface(p)}<b>${esc(p.n)}</b></button><button class="x" data-p="del" data-x="${p.id}" aria-label="Remove ${esc(p.n)}">✕</button></div>`).join("")}</div>`).join("")}</div>
  <button class="btn" data-p="shuf">Shuffle the teams</button>` : ""}
  <button class="btn primary big" data-p="${queued ? "open" : "shelf"}" data-x="${queued || ""}" ${n < 2 ? "disabled" : ""}>${n < 2 ? "Add at least 2 players" : queued ? "Play " + esc(PG[queued].name) : "Choose a game"}</button></main>`, {
    swap(id) { const p = byId(id); p.t = 1 - p.t; ptSave(); ptSetup(); },
    del(id) { PT.players = pls().filter((p) => p.id !== id); ptSave(); ptSetup(); },
    shuf() { mix(pls()).forEach((p, i) => (p.t = i % 2)); ptSave(); Snd.whoosh(); ptSetup(); },
  }, true);
  $("#addf").onsubmit = (e) => { e.preventDefault(); addP($("#pn").value); ptSetup(); $("#pn").focus(); };
  if (!n && matchMedia("(pointer:fine)").matches) $("#pn").focus();
}

// ---------- the shelf ----------
const ptTile = (k) => `<button class="tile" style="--gc:${GC[k]}" ${page === "home" ? `data-jump="${k}"` : `data-p="open" data-x="${k}"`} data-tile="${k}">${ico(k)}<span><b>${PG[k].name}</b><small>${PG[k].line}</small></span></button>`;
$("#app").addEventListener("click", (e) => { const b = e.target.closest("[data-jump]"); if (b) { page = "party"; stayAwake(true); ptIntro(b.dataset.jump); } });
const SHELVES = [["Sneaky and silly", ["mafia", "imp", "mlt", "dip", "santa"]], ["Get loud", ["guess", "rumble", "hum", "bomb", "five", "quiz"]], ["Round the table", ["snakes", "tycoon", "puck", "tally"]], ["Get moving", ["freeze", "duel", "draw"]], ["Fastest fingers", ["rush", "snap"]]];
const shelvesNow = () => { const own = Object.keys(PG).filter(special); return [...(own.length ? [[theme === "bday" ? "Only at birthdays" : "Only at " + THEMES[theme].name, own]] : []), ...SHELVES.map(([t, ks]) => [t, ks.filter(inSeason)])]; };
function ptHome() {
  queued = null; Ear.shut(); // leaving any game switches the microphone off
  if (pls().length < 2) return ptSetup();
  ptNow = ptHome;
  const top = [...pls()].sort((a, b) => (b.s || 0) - (a.s || 0)), any1 = top[0].s > 0;
  paint("wide", `<header><span class="brand">Pick a game</span>${iconBtns(["out", "Home"])}</header><main>
  <div class="plist">${top.map((p) => chipP(p, any1 ? `<em>${p.s || 0}</em>` : "")).join("")}</div>
  <div class="row" style="flex-wrap:wrap"><button class="btn primary big grow" style="flex:2 1 240px" data-p="lucky">Surprise us!</button><button class="btn grow" data-p="who">Players and teams</button>${any1 ? '<button class="btn grow" data-p="crown">Crown the champion</button>' : ""}</div>
  ${shelvesNow().map(([t, ks]) => `<h2 class="sec">${t}</h2><div class="shelf">${ks.map(ptTile).join("")}</div>`).join("")}</main>`, { who: ptSetup, crown: ptCrown, lucky: ptLucky });
}
function ptLucky() {
  const ks = Object.keys(PG).filter((k) => PG[k].min <= pls().length && k !== lastKey && inSeason(k) && !["santa", "tally"].includes(k)), end = any(ks);
  let i = 0, gap = 70; const tiles = [...document.querySelectorAll(".tile")]; acts = {};
  const hop = () => {
    const k = i > 17 ? end : any(ks);
    tiles.forEach((t) => { const on = t.dataset.tile === k; t.classList.toggle("dim", !on); t.classList.toggle("spin", on); if (on) t.scrollIntoView({ block: "center" }); });
    Snd.tick(i > 14); if (i++ > 17) { Snd.ding(); return after(700, () => ptIntro(end)); }
    after((gap *= 1.13), hop);
  };
  hop();
}
function ptIntro(k) {
  const g = PG[k];
  if (pls().length < g.min) { queued = k; ptSetup(); return toast(`${g.name} needs ${g.min} players`); }
  if (g.teams && (!team(0).length || !team(1).length)) { queued = k; ptSetup(); return toast("Put somebody in each team"); }
  queued = null;
  stage(k, `<div class="heroart wob">${ico(k)}</div><div class="bigt">${g.line}</div><ol class="steps">${g.how.map((x) => `<li>${x}</li>`).join("")}</ol>
  ${g.pick ? `<div class="plist" id="opts">${g.pick.map(([v, t]) => `<button class="chip ${(g.opt ?? g.pick[0][0]) === v ? "on" : ""}" data-p="opt" data-x="${v}">${t}</button>`).join("")}</div>` : ""}
  <button class="btn primary big wbtn" data-p="go">Let's play</button><button class="btn ghost" data-p="shelf">Pick something else</button>`, {
    go: () => g.play(),
    opt(v, b) { g.opt = v; document.querySelectorAll("#opts .chip").forEach((c) => c.classList.toggle("on", c === b)); },
  });
}

// ---------- the big finish ----------
function ptCrown() {
  const top = [...pls()].sort((a, b) => (b.s || 0) - (a.s || 0)).slice(0, 3); let shown = 0;
  const blk = [90, 150, 220], show = () => { // third, then second, then first
    const cells = [1, 0, 2].filter((i) => top[i]).map((i) => { const on = top.length - i <= shown; return `<div style="${on ? "" : "visibility:hidden;animation:none"}">${pface(top[i], "l")}${esc(top[i].n)}<small>${top[i].s || 0} points</small><div class="blk" style="height:${blk[2 - i]}px">${i + 1}</div></div>`; }).join("");
    const done = shown >= top.length;
    stage("mlt", `<div class="bigt">${done ? esc(top[0].n) + " is the champion!" : shown ? "And..." : "Drumroll, please"}</div><div class="pod">${cells}</div>${done ? `<button class="btn primary big wbtn" data-p="shelf">Keep playing</button><button class="btn ghost" data-p="zero">Start the scores again</button>` : ""}`,
      { zero() { pls().forEach((p) => (p.s = 0)); ptSave(); ptHome(); } }, { color: "#54309B", title: "The big finish" });
    if (done) { Snd.fanfare(); Pop.party(); every(1900, () => Pop.party()); } else { if (shown) Snd.hit(); Snd.roll(shown === top.length - 1 ? 2.4 : 1.5); after(shown === top.length - 1 ? 2500 : 1700, () => { shown++; show(); }); }
  };
  show();
}
const ptRender = () => (ptNow ? ptNow() : ptHome());
