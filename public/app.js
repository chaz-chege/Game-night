const app = $("#app");
const ALPHA = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const newCode = () => Array.from({ length: 4 }, () => ALPHA[Math.floor(Math.random() * ALPHA.length)]).join("");
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : "p" + Math.random().toString(36).slice(2) + Date.now().toString(36));
let pid = ls.get("pid") || (() => { const v = uid(); ls.set("pid", v); return v; })();
let inLine = null; // set while this phone waits for the next game to start
let name = ls.get("name") || "", code = null, create = false, ws = null, S = null, P = {}, page = "home", tries = 0, timer = null, hb = null, live = false, lock = false, lastMsg = 0, tv = false, want = null; // tv: this device is the big screen. want: the game somebody tapped before a room existed

const send = (o) => ws && ws.readyState === 1 && ws.send(JSON.stringify(o));
const toast = (t) => { const d = document.createElement("div"); d.className = "toast"; d.textContent = t; document.body.append(d); setTimeout(() => d.remove(), 2400); };
const splash = (t) => { const d = document.createElement("div"); d.className = "splash"; d.textContent = t; document.body.append(d); setTimeout(() => d.remove(), 1800); };
const col = (id) => COLORS[S.players.find((p) => p.id === id)?.c ?? 0];
const who = (id) => esc(S.players.find((p) => p.id === id)?.name || "Someone");

// What phone rooms have already asked. The room tells every phone between games, and the next room is told when this phone joins.
const asked = () => { try { return JSON.parse(ls.get("asked")) || {}; } catch { return {}; } };
function remember(seen) {
  const mine = asked();
  for (const [k, v] of Object.entries(seen || {})) { const now = new Set(v); mine[k] = [...(Object.hasOwn(mine, k) ? mine[k] : []).filter((x) => !now.has(x)), ...v].slice(-600); } // newest last
  ls.set("asked", JSON.stringify(mine));
}

function connect() {
  clearTimeout(timer);
  if (ws && ws.readyState < 2) return;
  ws = new WebSocket((location.protocol === "https:" ? "wss://" : "ws://") + location.host + "/ws?room=" + code);
  ws.onopen = () => {
    tries = 0; lastMsg = Date.now();
    const seen = S ? undefined : asked();
    send(tv ? { t: "screen", create, theme, seen } : { t: "join", pid, name, create, theme, seen });
    clearInterval(hb);
    hb = setInterval(() => ws.readyState === 1 && ws.send("ping"), 15000);
    render();
  };
  ws.onmessage = (e) => {
    lastMsg = Date.now();
    if (e.data === "pong") return;
    const m = JSON.parse(e.data);
    if (m.t === "state") {
      lock = false; create = false; inLine = null; P = S || {}; S = m;
      if (m.note && m.note !== P.note) toast(m.note);
      if (S.theme !== theme) setTheme(S.theme); // everyone sees the host's occasion
      if (want && S.phase === "lobby" && (tv || S.host === pid)) { const g = want; want = null; if (g !== S.game) send({ t: "pick", game: g }); }
      cheer(P, S); tvTell(P, S);
      render();
    } else if (m.t === "wait") { inLine = m; S = null; P = {}; create = false; if (m.theme !== theme) setTheme(m.theme); render(); }
    else if (m.t === "seat") { pid = m.pid; ls.set("pid", pid); } // the room knew this name, so this phone takes its old place back
    else if (m.t === "seen") remember(m.seen);
    else if (m.t === "joy") brJoy(m);
    else if (m.t === "react") {
      floatUp(m.e, S?.players.find((p) => p.id === m.from)?.name || ""); Snd.pop();
    } else if (m.t === "err") {
      toast(m.msg);
      if (m.kind === "taken") { code = newCode(); create = true; ls.set("room", code); history.replaceState(null, "", "#" + code); ws.onclose = null; ws.close(); connect(); return; }
      leave();
    }
  };
  ws.onclose = () => { clearInterval(hb); if (!live) return; tries++; render(); timer = setTimeout(connect, Math.min(4000, 300 * tries)); };
}
function reconnect() { if (ws) { ws.onclose = null; try { ws.close(); } catch {} } connect(); }
function enter(c, cr, big = false) { tv = big; ls.set("tv", big ? "1" : ""); code = c; create = cr; live = true; stayAwake(true); S = null; P = {}; ls.set("room", c); history.replaceState(null, "", "#" + c); connect(); render(); }
function leave() {
  live = false; clearTimeout(timer); clearInterval(hb);
  if (ws) { ws.onclose = null; try { ws.close(); } catch {} }
  ws = null; S = null; P = {}; inLine = null; code = null; page = "home"; tv = false; want = null; ls.set("room", ""); ls.set("tv", ""); window.speechSynthesis?.cancel(); stayAwake(false); clearInterval(fuse); fuse = 0;
  history.replaceState(null, "", location.pathname); render();
}
// Phones suspend background tabs. When the player returns, check the socket is really alive.
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && (live || page === "party")) stayAwake(true);
  if (document.hidden || !live) return;
  if (!ws || ws.readyState > 1) { tries = 0; return connect(); }
  const t0 = Date.now(); ws.send("ping");
  setTimeout(() => { if (live && lastMsg < t0) reconnect(); }, 2000);
});
addEventListener("online", () => live && reconnect());

const bar = () => `<header><span class="brand">Nani Next</span>${!ws || ws.readyState !== 1 ? '<span class="net">Reconnecting…</span>' : ""}${tv && S?.phase !== "lobby" ? `<span class="tvcode">Room ${esc(code)}</span>` : ""}<button id="snd" aria-label="Sound on or off">${Snd.quiet ? "🔇" : "🔊"}</button><button id="hlp">Rules</button>${tv && S && S.phase !== "lobby" ? '<button id="stopg">All games</button>' : ""}<button id="lv">Leave</button></header>`;
const pl = (p) => `<div class="pl ${p.on ? "" : "off"}"><i style="background:${COLORS[p.c]}">${initial(p.name)}</i><b>${esc(p.name)}</b>${p.id === S.host ? "<em>host</em>" : ""}</div>`;

// Sounds, twists and confetti for the phone games, all driven by what just changed.
let fuse = 0;
function cheer(o, n) {
  const began = o.phase && o.phase !== n.phase;
  clearInterval(fuse); fuse = 0;
  if (o.phase === "lobby" && began) { Snd.whoosh(); splash(GAMES[n.game][0]); }
  else if (o.phase && n.level > o.level && n.phase === "play") { splash("Level " + n.level); Snd.ding(); }
  if (began && n.phase === "reveal") { buzz([80, 50, 80]); if (n.game === "bomb") { Snd.boom(); blast(); } else if (n.game === "mind") Snd.no(); else if (n.game !== "quiz") { Snd.hit(); if (n.game !== "imp") Pop.burst(40); } }
  if (began && (n.phase === "dawn" || n.phase === "verdict")) Snd.hit();
  if (began && n.phase === "over") { const lost = n.game === "mind" && n.over !== "won"; if (lost) Snd.no(); else if (o.game === n.game) { Snd.fanfare(); Pop.party(); } }
  if (n.game === "mind" && n.top != null && n.top !== o.top) Snd.pop();
  if (n.game === "bomb" && n.phase === "play") {
    const mine = n.bomb.holder === pid; if (o.bomb && o.bomb.holder !== n.bomb.holder) Snd.whoosh();
    fuse = setInterval(() => Snd.tick(mine), mine ? 260 : 620);
  }
}
function blast() { const d = document.createElement("div"); d.className = "flashb"; document.body.append(d); setTimeout(() => d.remove(), 800); Pop.burst(120); }

// ---------- front doors ----------
const LIGHTS = 15;
const lights = () => { const w = innerWidth, pts = Array.from({ length: LIGHTS }, (_, i) => { const x = ((i + 0.5) / LIGHTS) * 100; return [x, 16 + Math.abs(Math.sin((x / 100) * Math.PI * (w > 700 ? 4 : 2))) * 26]; });
  return `<div class="lights"><svg viewBox="0 0 100 66" preserveAspectRatio="none" aria-hidden="true"><path d="M0 14L${pts.map((p) => p.join(" ")).join("L")}L100 14" fill="none" stroke="rgba(20,10,60,.65)" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>${pts.map(([x, y], i) => `<button class="bulb" data-bulb="${i}" tabindex="${i ? -1 : 0}" aria-label="Fairy light" style="left:${x}%;top:${y - 6}px;--c:${["#FF6B73", "#FFD15C", "#58E3A0", "#6CC9FF", "#FF9AD0"][i % 5]};--w:${(i % 7) * -0.4}s"></button>`).join("")}</div>`; };
const themeChips = () => `<div class="themes" role="group" aria-label="What are we celebrating?">${Object.entries(THEMES).map(([k, t]) => `<button class="chip ${k === theme ? "on" : ""}" data-th="${k}">${t.name}</button>`).join("")}</div>`;
// A phone game on the home screen. Tapping it opens a room with that game already chosen.
const roomTile = (k) => `<button class="tile" style="--gc:${GC[k]}" data-want="${k}">${ico(k)}<span><b>${GAMES[k][0]}</b><small>${GAMES[k][2]}+ phones${BIG[k] === 2 ? " and a big screen" : BIG[k] ? ", great with a big screen" : ""}</small></span></button>`;
function home() {
  const own = Object.keys(PG).filter(special), big = seasonGames().filter((k) => BIG[k]), rest = seasonGames().filter((k) => !BIG[k]), shelf = (t, sub, html) => `<h2 class="sec">${t}</h2>${sub ? `<p class="sub">${sub}</p>` : ""}<div class="shelf">${html}</div>`;
  app.innerHTML = `<main><div class="hero">${lights()}${scene()}<button class="quietb" id="snd" aria-label="Sound on or off">${Snd.quiet ? "🔇" : "🔊"}</button><h1 class="logo" aria-label="Nani Next">${[..."Nani\u00a0Next"].map((c, i) => `<span style="--i:${i}">${c}</span>`).join("")}</h1><p class="hi">${THEMES[theme].hi}</p>${theme === "xmas" && !ls.get("snowed") ? '<p class="snowtip">Tap to throw a snowball. Swipe to blow the snow.</p>' : ""}</div>
  <div class="pad"><div class="doors">
    <button class="door" id="one" style="--c:#D62F45;--c2:#8E1829">${ico("oneup")}<span><b>One device</b>Pass it round or put it in the middle.</span></button>
    <button class="door" id="alone" style="--c:#AD4707;--c2:#6E2C03">${ico("robot")}<span><b>Just me</b>Play against the computer.</span></button>
    <button class="door" id="many" style="--c:#4A3AB8;--c2:#2B2078">${ico("phones")}<span><b>Everyone's phone</b>Join with a code. Secrets, votes and races.</span></button>
    <button class="door" id="tvon" style="--c:#0F7049;--c2:#084A2F">${ico("screen")}<span><b>Phones and a big screen</b>Open this on a tablet or TV. Phones are the controllers.</span></button></div>
  <div><p class="lbl">What are we celebrating?</p>${themeChips()}</div>
  ${own.length ? shelf(theme === "bday" ? "Only at birthdays" : "Only at " + THEMES[theme].name, "", own.map(ptTile).join("")) : ""}
  ${shelf("On one device", "Nobody else needs a phone.", SHELVES.flatMap(([, ks]) => ks).filter(inSeason).map(ptTile).join(""))}
  ${shelf("Phones and a big screen", "The board, the scores and the action go on the tablet or TV.", big.map(roomTile).join(""))}
  ${shelf("Everyone on their own phone", "These work on phones alone. A big screen can join in too.", rest.map(roomTile).join(""))}
  <div class="howto"><h3>What is Nani Next?</h3><p>Nani Next is a set of free party games for family and friends. "Nani" is Swahili for "who", so the name asks the only question that matters: who's next? Play Imposter, Mafia, Pass the Bomb, charades, quizzes and board games on one phone, on everyone's phones or on a TV.</p></div>
  <p class="foot">Free, with no app and no sign-up. We count visits and games played, never names.<br>How to play: <a href="/imposter">Imposter</a> · <a href="/mafia">Mafia</a> · <a href="/charades">Charades</a><br> <a href="/privacy">Privacy</a></p></div></main>`;
}
function phones() {
  const h = location.hash.slice(1).toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4);
  app.innerHTML = `<header><span class="brand">Everyone's phone</span><button id="bk">Back</button></header><main>
  ${want && !h ? `<div class="howto"><h3>${ico(want)} ${esc(GAMES[want][0])}</h3><p>${esc(RULES[want].tag)} Start a room and send the code to everyone.</p></div>` : ""}<div><label for="nm" class="lbl">Your name</label><input id="nm" maxlength="14" value="${esc(name)}" placeholder="What should we call you?" autocomplete="off"></div>
  ${h ? `<input type="hidden" id="cd" value="${h}"><button class="btn primary big" id="jn">Join room ${h}</button><button class="btn ghost" id="mk">Start my own room</button>` : `<button class="btn primary big" id="mk">Start a room</button><p class="or">or join one</p><div class="row"><input id="cd" maxlength="4" placeholder="CODE" aria-label="Room code" autocapitalize="characters" autocomplete="off"><button class="btn" id="jn">Join</button></div>`}
  <h2 class="sec">What you can play</h2><div class="picker">${seasonGames().map((k) => `<button class="opt" style="--gc:${GC[k]}" data-r="${k}">${ico(k)}<span><b>${GAMES[k][0]}</b><small>${GAMES[k][2]}+ players</small></span></button>`).join("")}</div>
  <a class="btn ghost" href="/preview.html">Try the phone games by yourself</a></main>`;
}
// One colour per game, used for its tile and to flood the screen while it is on.
const GC = { mind: "#2350B8", mlt: "#A3248C", mafia: "#352A66", imp: "#54309B", pick: "#B8480F", wwi: "#0F7049", spec: "#6B2FC4", santa: "#B4232F", mem: "#0B6C86", bomb: "#C93A12", clock: "#1F55CF", act: "#B51E57", rush: "#A81F4E", quiz: "#0A6A78",
  guess: "#1A5FD0", rumble: "#7030BF", freeze: "#0A719C", snap: "#16734E", duel: "#AD4707", five: "#0F7049", draw: "#3D48BE",
  fib: "#8A3B12", clash: "#B51E57", doodle: "#22703A", brawl: "#1E64A8", dip: "#A3248C", hum: "#6B2FC4", chimney: "#243B8C", midnight: "#3B2591", candles: "#B51E57", snakes: "#0F7049", tycoon: "#1A5C8F", tally: "#3A3454", puck: "#8A4A00",
  panic: "#B4232F", wires: "#243B8C", letters: "#6B2FC4", hot: "#AD4707", four: "#1A5FD0", dama: "#7A3E12", pairs: "#0B6C86", brain: "#54309B" };
Object.defineProperty(GC, "rush", { get: () => skin("rush", 2) }); // the race changes colour with its costume
const GAMES = { mafia: ["Mafia", "", 5], fib: ["Big Fat Fib", "", 3], clash: ["Punchline", "", 3], doodle: ["Doodle Chain", "", 4], get brawl() { return [skin("brawl"), "", 2]; }, snakes: ["Snakes and Ladders", "", 2], tycoon: ["Mtaa Money", "", 2], get rush() { return [skin("rush"), "", 2]; }, quiz: ["Quick Quiz", "", 2], bomb: ["Bomb Pass", "", 3], imp: ["Imposter", "", 3], mlt: ["Most Likely To", "", 3], act: ["Act It Out", "", 3], mem: ["Pair Up", "", 2], clock: ["Stop the Clock", "", 2], wwi: ["Who Wrote It", "", 3], pick: ["Pick a Side", "", 3], spec: ["Spectrum", "", 3], mind: ["Silent Cards", "", 2], tally: ["Scoreboard", "", 2], get santa() { return [skin("santa"), "", 3]; } };
// Games that shine with a big screen in the room. 2 means it cannot be played without one.
const BIG = { brawl: 2, tycoon: 1, snakes: 1, rush: 1, quiz: 1, fib: 1, clash: 1, doodle: 1, tally: 1 };
const seasonGames = () => Object.keys(GAMES).filter(inSeason);
const gamePicker = (can) => { const ks = seasonGames(), order = S.screen ? [...ks.filter((k) => BIG[k]), ...ks.filter((k) => !BIG[k])] : ks; return `<div class="picker">${order.map((k) => { const off = BIG[k] === 2 && !S.screen; return `<button class="opt ${S.game === k ? "on" : ""}" style="--gc:${GC[k]}" data-g="${k}" ${can && !off ? "" : "disabled"}>${ico(k)}<span><b>${GAMES[k][0]}</b><small>${off ? "Needs a big screen" : GAMES[k][2] + "+ players"}</small></span>${NEWG.includes(k) ? '<em class="new">New</em>' : ""}</button>`; }).join("")}</div>`; };
function lobby() {
  const host = S.host === pid, link = location.origin + "/#" + code, g = GAMES[S.game], r = RULES[S.game], few = S.players.length < g[2], dark = BIG[S.game] === 2 && !S.screen;
  app.innerHTML = `${bar()}<main>${S.screen ? '<p class="hint"><b>You are connected to the big screen.</b> Look up!</p>' : `<section class="inv">${qrSvg(link)}<p class="lbl">Friends scan this to join, or type the code</p><div class="code">${[...code].map((c, i) => `<span style="--i:${i}">${c}</span>`).join("")}</div>
  <div class="row">${navigator.share ? '<button class="btn wa" id="iv">Invite friends</button>' : `<a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent("Join my Nani Next game: " + link)}">Invite on WhatsApp</a>`}<button class="btn" id="cp">Copy link</button></div>${isLocal() ? '<p class="warnb">This address only works on this computer, so other phones cannot join from it.</p>' : ""}</section>`}
  <div class="plist">${S.players.map(pl).join("")}</div>
  ${host ? `<button class="btn primary big" id="st" ${few || dark ? "disabled" : ""}>${dark ? "Open a big screen first" : few ? esc(g[0]) + " needs " + g[2] + " players" : "Play " + esc(g[0])}</button>` : `<p class="wait">The host is picking a game</p>`}
  ${host ? themeChips() : ""}${gamePicker(host)}
  ${S.screen ? "" : `<div class="howto"><h3>${ico("screen")} Got a tablet or a TV?</h3><p>Open Nani Next on it, choose <b>Phones and a big screen</b>, then <b>Join a room that is already open</b> and type ${esc(code)}.</p></div>`}
  ${S.game === "wwi" ? modeChips() : ""}
  <div class="howto"><h3>${ico(S.game)} ${esc(g[0])}</h3><ol>${r.steps.map((x) => `<li>${esc(x)}</li>`).join("")}</ol></div></main>`;
}
// A points finish shared by the newer games.
function ptsEnd(pts, line) {
  const rows = S.players.map((p) => [p, pts[p.id] || 0]).sort((a, b) => b[1] - a[1]), mx = Math.max(1, rows[0][1]);
  app.innerHTML = `${bar()}<main class="mid"><div class="trophy">${ico("cup")}</div><h2>${rows[0][1] > 0 ? `${esc(rows[0][0].name)} ${line}` : "Nobody scored. A perfect draw!"}</h2><div class="bars">${rows.map(([p, n], i) => `<div class="br" style="--i:${i}"><span>${esc(p.name)}</span><div><i style="width:${(n / mx) * 100}%;background:${COLORS[p.c]}"></i></div><b>${n}</b></div>`).join("")}</div><button class="btn primary big" id="ag">Play another</button></main>`;
}
app.addEventListener("click", (e) => {
  const b = e.target.closest("[data-g],[data-v],[data-a],[data-c],[data-s],[data-o],[data-m],[data-r]");
  if (!b || b.disabled) return;
  const d = b.dataset; buzz(10);
  if (d.r) showRules(d.r); else if (d.m !== undefined) memTap(+d.m); else if (d.s !== undefined) send({ t: "vote", to: +d.s }); else if (d.o) send({ t: "opt", v: d.o }); else if (d.g) send({ t: "pick", game: d.g }); else if (d.v) send({ t: "vote", to: d.v }); else if (d.a) send({ t: "act", to: d.a }); else send({ t: "cast", to: d.c });
});
// The host finishes the night. Every phone and the big screen see the same podium.
function crownView() {
  const rows = S.crown, w = rows.filter((r) => r.s === rows[0].s), host = tv || S.host === pid, key = "cr" + rows.map((r) => r.s).join();
  if (crownSeen !== key) { crownSeen = key; Snd.fanfare(); Pop.party(); setTimeout(() => Pop.party(), 1500); }
  app.innerHTML = `${tv ? "" : bar()}<main class="mid"><h2 class="bigt">${esc(joinN(w.map((r) => r.name)))} ${w.length > 1 ? "share the crown!" : "is the champion!"}</h2><div class="pod">${[1, 0, 2].filter((i) => rows[i]).map((i) => `<div>${ava(rows[i].name, rows[i].c, "l")}${esc(rows[i].name)}<small>${rows[i].s} points</small><div class="blk" style="height:${[200, 140, 90][i]}px">${rows.findIndex((r) => r.s === rows[i].s) + 1}</div></div>`).join("")}</div>
  ${host ? '<button class="btn primary big wbtn" id="fresh">Call it a night</button><p class="hint">Scores go back to zero for next time.</p><button class="btn wbtn" id="uncr">One more game</button>' : '<p class="wait">Thanks for playing!</p>'}</main>`;
}
let crownSeen = "";
const nightHtml = () => {
  const rows = S.players.map((p) => [p, S.night[p.id] || 0, S.gain[p.id] || 0]).sort((a, b) => b[1] - a[1]);
  return rows.some((r) => r[1]) ? `<div class="night"><p class="lbl">Tonight's standings</p>${rows.map(([p, n, g]) => `<div class="nrow"><i style="background:${COLORS[p.c]}">${initial(p.name)}</i><span>${esc(p.name)}</span>${g ? `<em>+${g}</em>` : ""}<b>${n}</b></div>`).join("")}${S.phase === "lobby" && (tv || S.host === pid) ? '<button class="btn" id="crown" style="width:100%;margin-top:10px">Finish the night</button>' : ""}</div>` : S.phase === "lobby" && S.last ? `<div class="night"><p class="lbl">Last champion</p><div class="nrow"><i>🏆</i><span>${esc(joinN(S.last.win))}</span><b>${S.last.s}</b></div>${tv || S.host === pid ? '<button class="btn" id="oldn" style="width:100%;margin-top:10px">Bring those scores back</button>' : ""}</div>` : "";
};
function tvDoor() {
  app.innerHTML = `<header><span class="brand">The big screen</span><button id="bk">Back</button></header><main class="mid"><div class="heroart wob">${ico("screen")}</div><h2>Is this the screen everyone can see?</h2><p class="say">Prop up the tablet, or plug the laptop into the TV. Phones join it and become the controllers.</p><button class="btn primary big wbtn" id="tvmk">${want ? "Open " + esc(GAMES[want][0]) : "Yes, open a room here"}</button>
  <p class="or">or join a room that is already open</p><div class="row wbtn"><input id="cd" maxlength="4" placeholder="CODE" aria-label="Room code" autocapitalize="characters" autocomplete="off"><button class="btn" id="tvjn">Join</button></div></main>`;
}
// Some games are good on phones alone and better with a big screen, so ask.
function howPage() {
  app.innerHTML = `<header><span class="brand">${esc(GAMES[want][0])}</span><button id="bk">Back</button></header><main class="mid"><div class="heroart wob">${ico(want)}</div><h2>${esc(RULES[want].tag)}</h2><div class="doors" style="margin:0;width:100%"><button class="door" id="tvon" style="--c:#0F7049;--c2:#084A2F">${ico("screen")}<span><b>With a big screen</b>This device is the tablet or TV that everyone looks at.</span></button><button class="door" id="many" style="--c:#4A3AB8;--c2:#2B2078">${ico("phones")}<span><b>Just phones</b>Everything happens on your own phones.</span></button>${PG[want] ? `<button class="door" data-jump="${want}" style="--c:#D62F45;--c2:#8E1829">${ico("oneup")}<span><b>One device</b>Pass it round or put it in the middle.</span></button>` : ""}</div></main>`;
}
const PAGES = { how: () => howPage(), home: () => home(), phones: () => phones(), tv: () => tvDoor(), party: () => ptRender() };
let wasPage = "";
function render() {
  const inGame = live && S && S.phase !== "lobby";
  document.body.className = live ? (tv ? "tv" : "phone") + (inGame ? " stage" : "") : page === "home" ? "home" : page === "party" ? "wide" : "";
  Sky.rest(live || page !== "home");
  if (inGame) document.body.style.setProperty("--gc", GC[S.game]); else document.body.style.removeProperty("--gc");
  const y = scrollY, spot = live ? "live" + S?.phase + S?.game : page, stay = spot === wasPage; wasPage = spot;
  renderCore();
  scrollTo(0, stay ? y : 0);
  if (!live || !S) return;
  const m = app.querySelector("main"); if (!m) return;
  if (S.crown) return;
  if (S.phase === "lobby" || S.phase === "over") m.insertAdjacentHTML("beforeend", nightHtml());
  else if (S.tw && S.phase === "play" && !m.querySelector(".tw")) m.querySelector(".hud")?.insertAdjacentHTML("afterend", `<div class="tw">${esc(S.tw)}</div>`);
  if (tv) return; // the big screen shows reactions but does not send them
  // Reactions stay off in the games that are played in silence.
  if (!["mind", "mafia"].includes(S.game) || S.phase === "over" || S.phase === "lobby") if (!m.querySelector(".reacts")) m.insertAdjacentHTML("beforeend", `<div class="reacts">${REACT.map((e, i) => `<button data-re="${i}" aria-label="Send ${e}">${e}</button>`).join("")}</div>`);
}
function renderCore() {
  if (!live) return PAGES[page]();
  if (!S && inLine) return (app.innerHTML = `${bar()}<main class="mid"><div class="heroart wob">${ico(inLine.game)}</div><h2>You are in for the next game</h2><p class="say">${esc(GAMES[inLine.game]?.[0] || "A game")} is on right now. Stay here and you will join as soon as it ends.</p><p class="hint">Playing: ${esc(inLine.names.join(", "))}</p></main>`);
  if (!S) return (app.innerHTML = `${bar()}<main class="mid"><p class="hint">Joining room ${esc(code)}…</p></main>`);
  if (S.phase === "lobby" && S.crown) return crownView();
  if (tv) return tvRender();
  if (S.phase === "lobby") return lobby();
  playView();
}
// One [during, after] pair per game.
const VIEWS = { mind: [() => game(), () => end()], mlt: [() => mltView(), () => mltEnd()], mafia: [() => mfView(), () => mfEnd()], imp: [() => impView(), () => impEnd()], pick: [() => pickView(), () => pickEnd()], wwi: [() => wwiView(), () => wwiEnd()], spec: [() => specView(), () => specEnd()], santa: [() => santaView(), () => santaEnd()], mem: [() => memView(), () => memEnd()], bomb: [() => bombView(), () => bombEnd()], clock: [() => clockView(), () => clockEnd()], rush: [() => rushView(), () => rushEnd()], quiz: [() => quizView(), () => quizEnd()], act: [() => actView(), () => actEnd()],
  fib: [() => fibView(), () => fibEnd()], clash: [() => clashView(), () => clashEnd()], doodle: [() => doodleView(), () => doodleEnd()], brawl: [() => brawlView(), () => brawlEnd()], snakes: [() => boardView(), () => snakesEnd()], tycoon: [() => boardView(), () => tycoonEnd()], tally: [() => tallyView(), () => tallyEnd()] };
const playView = () => VIEWS[S.game][S.phase === "over" ? 1 : 0]();

const H = {
  one() { page = "party"; stayAwake(true); ptOpen(); },
  alone() { page = "party"; stayAwake(true); soEnter(); soHome(); },
  many() { page = "phones"; render(); },
  tvon() { page = "tv"; render(); },
  tvmk() { stayAwake(true); enter(newCode(), true, true); },
  tvjn() { const c = $("#cd").value.trim().toUpperCase(); if (c.length !== 4) return toast("Room codes have 4 characters"); enter(c, false, true); },
  crown() { send({ t: "crown" }); }, uncr() { send({ t: "uncrown" }); }, fresh() { send({ t: "fresh" }); }, oldn() { send({ t: "oldnight" }); },
  stopg() { send({ t: "stop!" }); },
  bk() { page = "home"; want = null; history.replaceState(null, "", location.pathname); render(); },
  snd() { const q = Snd.toggle(); document.querySelectorAll("#snd,[data-p=snd]").forEach((b) => (b.textContent = q ? "🔇" : "🔊")); },
  mk() { if (!getName()) return; enter(newCode(), true); },
  jn() { if (!getName()) return; const c = $("#cd").value.trim().toUpperCase(); if (c.length !== 4) return toast("Room codes have 4 characters"); enter(c, false); },
  lv() { send({ t: "leave" }); leave(); },
  st() { send({ t: "start" }); tellCount(countGroup()); if (S?.game) gaPlay(S.game, "room"); },
  // Opens the phone's own share menu. Closing it without sharing is not an error.
  iv() { const url = location.origin + "/#" + code; navigator.share({ title: "Nani Next", text: "Join my Nani Next game", url }).catch((e) => { if (e.name !== "AbortError") H.cp(); }); },
  cp() { if (!navigator.clipboard) return toast("Room code: " + code); navigator.clipboard.writeText(location.origin + "/#" + code).then(() => toast("Link copied"), () => toast("Room code: " + code)); },
  pl() { if (lock) return; lock = true; buzz(15); send({ t: "play" }); },
  nx() { send({ t: "next" }); },
  ag() { send({ t: "again" }); },
  go2() { send({ t: "go" }); },
  sub() { const t = ($("#ans").value || "").trim(); if (!t) return toast("Write something first"); send({ t: "say", text: t }); },
  pass() { send({ t: "say", text: "" }); },
  dial() { send({ t: "dial", v: +$("#dl").value }); },
  reveal() { if (!S.santa.mine) send({ t: "seen" }); santaShow = true; render(); },
  hide() { santaShow = false; render(); },
  sdone() { send({ t: "done" }); },
  redraw() { send({ t: "redraw" }); },
  hlp() { showRules(S && S.game); },
  agot() { actPick = true; render(); },
  acancel() { actPick = false; render(); },
  askip() { send({ t: "skip" }); },
  cstop() { send({ t: "stop", ms: Math.round(performance.now() - clkT0) }); },
};
function getName() { name = ($("#nm").value || "").trim(); if (!name) { toast("Add your name first"); return false; } ls.set("name", name); return true; }
// Play fires on press, not release: timing is the whole game.
app.addEventListener("pointerdown", (e) => { const b = e.target.closest("button#pl"); if (b && !b.disabled) { e.preventDefault(); H.pl(); } });
app.addEventListener("click", (e) => { const b = e.target.closest("button[id],a"); if (b && !b.disabled && b.id !== "pl" && H[b.id]) H[b.id](); });
app.addEventListener("input", (e) => { if (e.target.id === "cd") e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""); });
app.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.id === "cd") (page === "tv" ? H.tvjn : H.jn)(); });

let bulbN = 0;
app.addEventListener("click", (e) => {
  const t = e.target.closest("[data-th]"), l = e.target.closest("[data-bulb]"), re = e.target.closest("[data-re]");
  const w = e.target.closest("[data-want]"); if (w) { want = w.dataset.want; page = BIG[want] ? "tv" : "phones"; if (BIG[want] === 1) page = "how"; render(); }
  if (t && live) { send({ t: "theme", v: t.dataset.th }); Snd.ding(); return; } // in a room, the occasion changes for everybody
  if (t) { setTheme(t.dataset.th, true); Snd.ding(); Pop.burst(50, innerWidth / 2, 200); render(); }
  if (l) { Snd.note(bulbN++); l.classList.remove("hit"); void l.offsetWidth; l.classList.add("hit"); buzz(12); } // each light plays the next note of the season's song
  if (re) { send({ t: "react", e: +re.dataset.re }); buzz(12); }
});
function boot() {
  const saved = ls.get("room"), hash = location.hash.slice(1).toUpperCase(), ask = new URLSearchParams(location.search), one = ask.get("play"), many = ask.get("room");
  setTheme(theme); countVisit(hash ? "invite" : "home");
  // Links from the game pages: /?play=imp opens it on this device, /?room=imp starts a room with it picked.
  if (!hash && (one || many)) {
    history.replaceState(null, "", "/");
    if (Object.hasOwn(PG, one) && !PG[one].alone && inSeason(one)) { page = "party"; stayAwake(true); if (ptStale()) { queued = one; return ptNew(); } return ptIntro(one); }
    if (Object.hasOwn(GAMES, many) && !BIG[many] && inSeason(many)) { want = many; page = "phones"; return render(); }
  }
  if (hash) page = "phones";
  if (saved && (name || ls.get("tv")) && (!hash || hash === saved)) enter(saved, false, !!ls.get("tv"));
  else { if (!hash && soNewer()) { page = "party"; ptNow = soHome; soEnter(); stayAwake(true); } else if (!hash && ptSaved()) { page = "party"; ptNow = ptOpen; stayAwake(true); } render(); }
}
// Keep one-device games working when the signal drops halfway through the party.
if ("serviceWorker" in navigator && location.protocol === "https:" && parent === window) navigator.serviceWorker.register("/sw.js").catch(() => {});
