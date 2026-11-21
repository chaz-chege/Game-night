// Liar's Dice screens: your dice, the standing bid, bid controls on your turn, and the all-dice reveal.
let diceQ = 1, diceF = 2, diceKey = "";
const die = (n, hit) => `<span class="die ${hit ? "hit" : ""}">${n}</span>`;
function diceAdj(a) { if (a === "q-") diceQ = Math.max(1, diceQ - 1); else if (a === "q+") diceQ++; else diceF = +a.slice(1); render(); }
function diceView() {
  const m = S.dice, ph = S.phase, me = m.turn === pid, b = m.bid, r = m.res;
  const key = ph + m.turn + (b ? b.q + "-" + b.f : "");
  if (key !== diceKey) { diceKey = key; diceQ = b ? (b.f < 6 ? b.q : b.q + 1) : 1; diceF = b ? (b.f < 6 ? b.f + 1 : 1) : 2; }
  const ok = (!b || diceQ > b.q || (diceQ === b.q && diceF > b.f)) && diceQ <= m.total;
  const row = `<div class="plist">${S.players.map((p) => `<div class="pl ${m.n[p.id] ? "" : "off"} ${m.turn === p.id && ph === "play" ? "turn" : ""}"><i style="background:${COLORS[p.c]}">${m.n[p.id]}</i><b>${esc(p.name)}</b></div>`).join("")}</div>`;
  let body;
  if (ph === "play") body = `${row}<div class="bid">${b ? b.q + " × " + b.f + "s" : "No bid yet"}</div><p class="hint">${b ? "Bid by " + who(b.by) : "Opening bid"}. ${m.total} dice on the table.</p>
    <div class="role"><small>Your dice</small>${m.mine.map((n) => die(n)).join("") || "You are out"}</div>
    ${me ? `<div class="stepper"><button class="btn" data-d="q-">−</button><span>${diceQ}</span><button class="btn" data-d="q+">+</button></div><div class="faces">${[1, 2, 3, 4, 5, 6].map((f) => `<button class="btn ${diceF === f ? "primary" : ""}" data-d="f${f}">${f}</button>`).join("")}</div><div class="row"><button class="btn primary" style="flex:1" id="dbid" ${ok ? "" : "disabled"}>Bid ${diceQ} × ${diceF}s</button>${b ? '<button class="btn" id="dliar">Liar!</button>' : ""}</div>` : `<p class="hint">Waiting for ${who(m.turn)}…</p>`}`;
  else body = `<h2 class="q">${who(r.caller)} called liar</h2><p class="hint">${who(r.bidder)} bid ${r.bid.q} × ${r.bid.f}s. There were ${r.count}. ${who(r.loser)} loses a die.</p>${Object.entries(r.hands).map(([id, h]) => `<div class="role"><small>${who(id)}</small>${h.map((n) => die(n, n === r.bid.f)).join("")}</div>`).join("")}`;
  app.innerHTML = `${bar()}<main>${body}</main>`;
}
function diceEnd() {
  app.innerHTML = `${bar()}<main class="mid"><div class="trophy">🎲</div><h2>${who(S.dice.winner)} is the last one standing</h2><p class="hint">Everyone else ran out of dice.</p><button class="btn primary big" id="ag">Play again</button></main>`;
}
