// Big Fat Fib and Punchline share these screens: write something, pick one, see who wrote what.
let wrKey = "", wrOops = 0;
const doneRow = (ids) => `<div class="plist">${S.players.map((p) => `<div class="pl ${ids.includes(p.id) ? "ready" : "off"}"><i style="background:${COLORS[p.c]}">${initial(p.name)}</i><b>${esc(p.name)}</b></div>`).join("")}</div>`;
const drainBar = (left, dur) => `<div class="drain"><i style="--w:${Math.min(100, (left / dur) * 100)}%;animation:drainv ${left}ms linear forwards"></i></div>`;
function writeView(g, o) {
  const m = S[g], ph = S.phase, key = g + ph + m.r + (m.mine ? "w" : "") + (m.vote ?? ""), here = $("#wr")?.dataset.k === key;
  if (m.oops > wrOops) { toast("Ha! That is the real answer. Make something up instead."); Snd.no(); if ($("#ans")) $("#ans").value = ""; }
  wrOops = m.oops || 0;
  if (here) { const c = $("#cnt"); if (c) c.innerHTML = tv ? doneRow(m.done) : `${m.done.length} of ${S.players.length} done`; return; } // never rebuild while somebody is typing
  wrKey = key;
  const names = (ids) => ids.map(who).join(" and "), q = `<h2 class="q">${o.q(m.q)}</h2>`, wait = `<${tv ? "div" : "p"} class="hint" id="cnt">${tv ? doneRow(m.done) : `${m.done.length} of ${S.players.length} done`}</${tv ? "div" : "p"}>`;
  let body;
  if (ph === "play") body = drainBar(m.left, 60000) + q + (tv ? `<p class="say">${o.tvAsk}</p>` : m.mine ? `<div class="role"><small>You wrote</small><b>${esc(m.mine)}</b></div>` : `<textarea id="ans" maxlength="${o.max}" rows="2" placeholder="${o.ask}"></textarea><button class="btn primary big" id="sub">Lock it in</button>`) + wait;
  else if (ph === "vote") body = drainBar(m.left, o.vote) + q + `<p class="hint">${o.choose}</p><div class="answers">${m.opts.map((x, i) => `<button class="side ${m.vote === i ? "on" : ""}" style="--i:${i}" data-s="${i}" ${x.own || m.vote !== null ? "disabled" : ""}>${esc(x.t)}${x.own ? "<small>Yours</small>" : ""}</button>`).join("")}</div>` + wait;
  else body = q + `<div class="answers">${[...m.opts].sort((a, b) => a.who.length - b.who.length + (a.real ? 99 : 0) - (b.real ? 99 : 0)).map((x, i) => `<div class="side ${o.good(x, m) ? "on" : ""}" style="--i:${i * 2}">${esc(x.t)}<small>${o.by(x, names)}</small>${x.who.length ? `<div class="minis">${x.who.map((id) => ava(S.players.find((p) => p.id === id)?.name || "?", S.players.find((p) => p.id === id)?.c || 0)).join("")}</div>` : ""}</div>`).join("")}</div>`;
  app.innerHTML = `${bar()}<main id="wr" data-k="${key}"><div class="hud"><div class="lvl">Round<b>${m.r + 1}</b><small>of ${m.n}</small></div>${tv ? "" : `<div class="lvl">${m.pts[pid] || 0} pts</div>`}</div>${body}</main>`;
}
const fibView = () => writeView("fib", { q: (q) => esc(q).replace("___", '<span class="blank">?</span>'), max: 40, vote: 30000, ask: "Invent a convincing lie", tvAsk: "Fill the gap with a lie people will believe. Write it on your phone.", choose: "One of these is true. Which one?", good: (x) => x.real, by: (x, names) => (x.real ? "The truth!" : `${names(x.by)} made it up`) });
const fibEnd = () => ptsEnd(S.fib.pts, "is the smoothest liar in the family");
const clashView = () => writeView("clash", { q: esc, max: 70, vote: 35000, ask: "Make them laugh", tvAsk: "Write the funniest answer you can on your phone.", choose: "Which one is the funniest?", good: (x, m) => x.who.length && x.who.length === Math.max(...m.opts.map((y) => y.who.length)), by: (x, names) => `${names([x.by])}${x.who.length ? `, ${x.who.length} ${x.who.length > 1 ? "votes" : "vote"}` : ""}` });
const clashEnd = () => ptsEnd(S.clash.pts, "is the funniest person here");
