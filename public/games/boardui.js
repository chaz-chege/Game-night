// Board game screens. One picture of the board, used by one device, by phones and by the big screen.
// ctx = { name(id), c(id) colour number, me: whose buttons to show (null for nobody), btn(a, label, cls) }
const SHOPC = ["#FF9D4D", "#FFD15C", "#6FE0A6", "#6CC9FF", "#C9A2F2", "#FF8AAE"];
const pawn = (id, x, cls = "") => `<i class="pawn ${cls}" data-pawn="${id}" style="background:${COLORS[x.c(id) % COLORS.length]}">${face(x.name(id))}</i>`;
const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const die = (n) => `<span class="die" aria-label="${n}">${Array.from({ length: 9 }, (_, i) => `<i class="${PIPS[n]?.includes(i) ? "on" : ""}"></i>`).join("")}</span>`;

// ---------- Snakes and Ladders ----------
const snXY = (n) => { const r = Math.floor((n - 1) / 8), k = (n - 1) % 8; return [(r % 2 ? 7 - k : k) + 0.5, 7 - r + 0.5]; };
function snArt() {
  const { JUMP } = Boards.snakes;
  return Object.entries(JUMP).map(([a, b], n) => {
    const [x1, y1] = snXY(+a), [x2, y2] = snXY(b), dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), ux = -dy / L, uy = dx / L;
    if (b > a) { const w = 0.17, steps = Math.max(3, Math.round(L * 2.4)); return `<g stroke="#A8622B" stroke-width=".11" stroke-linecap="round"><path d="M${x1 + ux * w} ${y1 + uy * w}L${x2 + ux * w} ${y2 + uy * w}M${x1 - ux * w} ${y1 - uy * w}L${x2 - ux * w} ${y2 - uy * w}"/>${Array.from({ length: steps }, (_, i) => { const t = (i + 0.5) / steps, x = x1 + dx * t, y = y1 + dy * t; return `<path d="M${x + ux * w} ${y + uy * w}L${x - ux * w} ${y - uy * w}" stroke-width=".08"/>`; }).join("")}</g>`; }
    const c = ["#E0343F", "#8C5CFF", "#1E9E63", "#2F7BEA", "#D6249F", "#C75A00"][n % 6], p = (t, s) => `${(x1 + dx * t + ux * s).toFixed(2)} ${(y1 + dy * t + uy * s).toFixed(2)}`;
    return `<path d="M${p(0, 0)}C${p(0.25, 0.75)} ${p(0.35, -0.75)} ${p(0.55, 0)}S${p(0.85, -0.5)} ${p(1, 0)}" fill="none" stroke="${c}" stroke-width=".25" stroke-linecap="round"/><circle cx="${x1}" cy="${y1}" r=".25" fill="${c}"/><circle cx="${x1 - 0.09}" cy="${y1 - 0.06}" r=".07" fill="#fff"/><circle cx="${x1 + 0.09}" cy="${y1 - 0.06}" r=".07" fill="#fff"/><circle cx="${x1 - 0.09}" cy="${y1 - 0.05}" r=".035"/><circle cx="${x1 + 0.09}" cy="${y1 - 0.05}" r=".035"/>`;
  }).join("");
}
function snakesHtml(s, x) {
  const cells = []; for (let r = 7; r >= 0; r--) for (let k = 0; k < 8; k++) { const n = r * 8 + (r % 2 ? 8 - k : k + 1); cells.push(`<span class="cell ${(r + k) % 2 ? "alt" : ""} ${n === 64 ? "end" : ""}"><b>${n}</b>${Boards.snakes.STARS.includes(n) ? "<em>★</em>" : ""}</span>`); }
  return `<div class="board sn"><div class="cells">${cells.join("")}</div><svg viewBox="0 0 8 8" aria-hidden="true">${snArt()}</svg><div class="pawns">${s.order.map((p) => pawn(p, x)).join("")}</div></div>`;
}
// Several pawns on one square fan out so nobody disappears.
function snPlace(root, pos, slow = true) {
  const at = {}; for (const [id, n] of Object.entries(pos)) (at[n] ||= []).push(id);
  for (const [n, ids] of Object.entries(at)) ids.forEach((id, i) => { const e = root.querySelector(`[data-pawn="${id}"]`); if (!e) return; const [x, y] = +n ? snXY(+n) : [-0.02 + 0.5, 7.5], o = ids.length > 1 ? [((i % 3) - 1) * 0.24, (Math.floor(i / 3) - 0.5) * 0.26] : [0, 0]; e.style.transitionDuration = slow ? "" : "0s"; e.style.left = ((x + o[0]) / 8) * 100 + "%"; e.style.top = ((y + o[1]) / 8) * 100 + "%"; e.style.opacity = +n ? 1 : 0.75; });
}

// ---------- Mtaa Money ----------
// Twenty squares round the edge of a 6 by 6 grid.
const tnXY = (i) => (i <= 5 ? [6, 6 - i] : i <= 10 ? [6 - (i - 5), 1] : i <= 15 ? [1, 1 + (i - 10)] : [1 + (i - 15), 6]); // [row, column]
const TNICO = { go: "🚩", luck: "🎁", jam: "🚕", tax: "💸", rest: "🌳" };
function tycoonHtml(s, x) {
  const { TOWN, rent } = Boards.tycoon;
  const cell = (t, i) => { const [r, c] = tnXY(i), o = s.own[i]; return `<div class="lot k-${t[0]} ${o ? "own" : ""}" data-lot="${i}" style="grid-area:${r}/${c};${t[0] === "shop" ? `--g:${SHOPC[t[2]]};` : ""}${o ? `--o:${COLORS[x.c(o.o) % COLORS.length]}` : ""}">${t[0] === "shop" ? `<u>${"🏠".repeat(o?.lv || 0)}</u>` : `<s>${TNICO[t[0]]}</s>`}<b>${t[1]}</b><small>${t[0] === "shop" ? (o ? "Rent " + rent(s, i) : t[3]) : t[0] === "go" ? "+150" : t[0] === "tax" ? "-100" : t[0] === "jam" ? "Miss a turn" : ""}</small></div>`; };
  return `<div class="board tn"><div class="lots">${TOWN.map(cell).join("")}<div class="midtown" id="mid"></div></div><div class="pawns">${s.order.filter((p) => !s.out[p]).map((p) => pawn(p, x)).join("")}</div></div>`;
}
function tnPlace(root, pos, slow = true) {
  const at = {}; for (const [id, n] of Object.entries(pos)) (at[n] ||= []).push(id);
  for (const [n, ids] of Object.entries(at)) ids.forEach((id, i) => { const e = root.querySelector(`[data-pawn="${id}"]`); if (!e) return; const [r, c] = tnXY(+n), o = ids.length > 1 ? [((i % 3) - 1) * 0.26, (Math.floor(i / 3) - 0.3) * 0.3] : [0, 0.12]; e.style.transitionDuration = slow ? "" : "0s"; e.style.left = ((c - 0.5 + o[0]) / 6) * 100 + "%"; e.style.top = ((r - 0.5 + o[1]) / 6) * 100 + "%"; });
}
const moneyHtml = (s, x) => `<div class="money">${s.order.map((p) => `<div class="pl ${s.out[p] ? "off" : ""} ${Boards.tycoon.turn(s) === p ? "ready" : ""}">${ava(x.name(p), x.c(p))}<b>${esc(x.name(p))}</b><em>${s.out[p] ? "out" : s.cash[p]}</em></div>`).join("")}</div>`;

// ---------- playing a move out on screen ----------
let bdBusy = 0, bdRun = 0;
const BD = {
  snakes: { html: snakesHtml, place: snPlace, step: (a, b) => Array.from({ length: b - a }, (_, i) => a + i + 1) },
  tycoon: { html: tycoonHtml, place: tnPlace, step: (a, b) => Array.from({ length: (b - a + 20) % 20 }, (_, i) => (a + i + 1) % 20) },
};
// before = where everyone stood. Rolls the die, hops square by square, then slides down the snake or up the ladder.
async function bdPlay(g, root, before, s, x, alive) {
  const l = s.last, me = ++bdRun, nap = (ms) => new Promise((r) => setTimeout(r, calm ? 0 : ms)), ok = () => me === bdRun && alive(); if (!l) return;
  const pos = { ...before }, box = root.querySelector("#dice"), say = (t) => { const e = root.querySelector("#bsay"); if (e) e.innerHTML = t; };
  bdBusy = me; BD[g].place(root, pos, false);
  if (g === "snakes" || l.k === "roll") {
    const ds = [].concat(l.d); say(`${esc(x.name(l.id))} rolls...`);
    for (let i = 0; i < 7; i++) { if (!ok()) return; if (box) box.innerHTML = ds.map(() => die(1 + Math.floor(Math.random() * 6))).join(""); Snd.tick(); await nap(80); }
    if (!ok()) return; if (box) box.innerHTML = ds.map(die).join(""); Snd.pop(); await nap(350);
    for (const n of BD[g].step(l.from, l.hit)) { if (!ok()) return; pos[l.id] = n; BD[g].place(root, pos); Snd.tap(); await nap(190); }
    if (l.to !== l.hit) { await nap(260); if (!ok()) return; const up = g === "tycoon" || l.to > l.hit; if (g === "snakes") say(up ? "Up the ladder!" : "Down the snake!"); up ? Snd.ding() : Snd.no(); pos[l.id] = l.to; BD[g].place(root, pos); await nap(650); }
  }
  if (!ok()) return;
  const n = esc(x.name(l.id)); say(g === "tycoon" ? `${n} ${esc(l.note)}` : l.to === 64 ? `${n} is home!` : l.again ? `${n} goes again!` : l.to > l.hit ? `${n} climbs to ${l.to}` : l.to < l.hit ? `${n} slides to ${l.to}` : `${n} moves to ${l.to}`);
  if (g === "tycoon" && ["buy", "grow", "take"].includes(l.k)) { l.k === "take" ? Snd.hit() : Snd.ding(); Pop.burst(l.k === "take" ? 90 : 40); }
  bdBusy = 0;
}
const offerHtml = (s, x) => { const f = s.offer, t = f && Boards.tycoon.TOWN[f.i]; return f ? `<p class="say">${f.k === "buy" ? `Buy the ${t[1]}?` : f.k === "grow" ? `Make your ${t[1]} bigger? Rent goes up.` : `Take over the ${t[1]} from ${esc(x.name(s.own[f.i].o))}?`}</p><div class="row wbtn">${x.btn("no", "No thanks")}${x.btn("yes", `Yes, ${f.cost}`, "primary")}</div>` : ""; };
// Everything under and around the board. Redrawn after each move has finished playing out.
function bdPanel(g, s, x) {
  const t = Boards[g].turn(s), mine = t && x.me === t, n = t ? esc(x.name(t)) : "";
  return `${t ? `<div class="turnp">${ava(x.name(t), x.c(t), "l")}<b>${x.solo ? n + ", your go" : mine ? "Your go!" : n + "'s go"}</b></div>` : ""}${g === "tycoon" && s.stage === "choose" ? (mine ? offerHtml(s, x) : '<p class="say">Thinking about it...</p>') : mine ? x.btn("roll", "Roll", "primary big wbtn") : ""}`;
}
const bdShell = (g, s, x) => `<div class="bwrap ${g}">${BD[g].html(s, x)}<div class="bside">${g === "tycoon" ? `<p class="lbl" style="text-align:center">Round ${s.rnd} of ${Boards.tycoon.ROUNDS}. Richest at the end wins.</p>${moneyHtml(s, x)}` : ""}<div class="dbox" id="dice">${s.last ? [].concat(s.last.d).map(die).join("") : die(6)}</div><p class="say" id="bsay" aria-live="polite">${s.last ? "" : "Here we go!"}</p><div id="bact"></div></div></div>`;

// ---------- phones and the big screen ----------
let bdSeen = null, bdPrev = null;
const bdCtx = () => ({ name: (id) => S.players.find((p) => p.id === id)?.name || "Someone", c: (id) => S.players.find((p) => p.id === id)?.c || 0, me: tv ? null : pid, btn: (a, l, c = "") => `<button class="btn ${c}" data-bd="${a}">${l}</button>` });
function boardView() {
  const g = S.game, s = S[g], x = bdCtx(), key = g + s.order.join() + s.n; if ($(".bwrap") && bdSeen === key) return;
  const fresh = !bdPrev || !$(".bwrap") || bdPrev.g !== g, before = fresh ? s.pos : bdPrev.pos;
  bdSeen = key; bdPrev = { g, pos: { ...s.pos } };
  app.innerHTML = `${bar()}<main>${bdShell(g, s, x)}</main>`; BD[g].place(app, before, false);
  const act = () => { const e = $("#bact"); if (e && bdSeen === key) { e.innerHTML = bdPanel(g, s, x); if (Boards[g].turn(s) === pid && !tv) buzz(60); } };
  if (fresh) return act();
  bdPlay(g, app, before, s, x, () => live && bdSeen === key && !!$(".bwrap")).then(act);
}
app.addEventListener("click", (e) => { const b = e.target.closest("[data-bd]"); if (!b || b.disabled || bdBusy) return; b.disabled = true; send({ t: "bd", a: b.dataset.bd, id: b.dataset.id, n: +b.dataset.n || 0 }); setTimeout(() => (b.disabled = false), 250); });
const snakesEnd = () => { bdSeen = bdPrev = null; ptsEnd(S.snakes.pos, "wins, snakes and all"); };
const tycoonEnd = () => { bdSeen = bdPrev = null; ptsEnd(Boards.tycoon.score(S.tycoon), "owns the whole street"); };

// ---------- the scoreboard ----------
const tallyRows = (s, x) => [...s.order].sort((a, b) => s.pts[b] - s.pts[a]).map((p, i) => `<div class="srow ${i ? "" : "lead"}" style="--c:${COLORS[x.c(p) % COLORS.length]}">${ava(x.name(p), x.c(p))}<b>${esc(x.name(p))}</b>${x.edit ? `<span class="sb">${[-1, 1, 5].map((n) => x.add(p, n)).join("")}</span>` : ""}<strong>${s.pts[p]}</strong></div>`).join("");
function tallyView() {
  const x = { ...bdCtx(), edit: !tv, add: (p, n) => `<button data-bd="add" data-id="${p}" data-n="${n}" aria-label="${n > 0 ? "Add" : "Take"} ${Math.abs(n)}">${n > 0 ? "+" : ""}${n}</button>` };
  app.innerHTML = `${bar()}<main><h2 class="q">Scoreboard</h2><div class="sheetb">${tallyRows(S.tally, x)}</div>${tv ? "" : `<button class="btn" data-bd="undo" data-id="${pid}">Undo the last one</button>`}${tv || S.host === pid ? '<button class="btn primary big" id="sdone">Finish and crown the winner</button>' : ""}</main>`;
}
const tallyEnd = () => ptsEnd(S.tally.pts, "wins it");
