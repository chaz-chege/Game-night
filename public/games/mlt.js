// Most Likely To screens: voting, bar reveal, leaderboard.
const bars = (m) => { const t = m.res.t, w = m.res.w, mx = Math.max(1, ...Object.values(t)); return `<div class="bars">${S.players.map((p) => [p, t[p.id] || 0]).sort((a, b) => b[1] - a[1]).map(([p, n], i) => `<div class="br ${w.includes(p.id) ? "win" : ""}" style="--i:${i}"><span>${esc(p.name)}</span><div><i style="width:${(n / mx) * 100}%;background:${COLORS[p.c]}"></i></div><b>${n}</b></div>`).join("")}</div><p class="hint">${w.length ? w.map(who).join(" and ") + (w.length > 1 ? " tie this round" : " wins this round") : "Nobody voted"}</p>`; };
function mltView() {
  const m = S.mlt, rev = S.phase === "reveal";
  app.innerHTML = `${bar()}<main><div class="hud"><div class="lvl">Round<b>${m.r + 1}</b><small>of ${m.n}</small></div><div class="hint">${m.voted.length} of ${S.players.length} voted</div></div>
  <h2 class="q">Who is ${m.rev ? "LEAST" : "most"} likely to ${esc(m.q)}?</h2>
  ${rev ? bars(m) : `<div class="targets">${S.players.filter((p) => p.id !== pid).map((p) => `<button class="tg ${m.mine === p.id ? "on" : ""}" data-v="${p.id}" ${m.mine ? "disabled" : ""}><i style="background:${COLORS[p.c]}">${initial(p.name)}</i>${esc(p.name)}</button>`).join("")}</div><p class="hint">${m.mine ? "Locked in. Waiting for the others." : "Pick one. You cannot vote for yourself."}</p>`}</main>`;
}
function mltEnd() {
  const tot = S.mlt.tot, rows = S.players.map((p) => [p, tot[p.id] || 0]).sort((a, b) => b[1] - a[1]), mx = Math.max(1, rows[0][1]);
  app.innerHTML = `${bar()}<main class="mid"><div class="trophy">${ico(S.game)}</div><h2>${esc(rows[0][0].name)} takes the crown</h2><p class="hint">Most votes over ${S.mlt.n} rounds</p><div class="bars">${rows.map(([p, n], i) => `<div class="br" style="--i:${i}"><span>${esc(p.name)}</span><div><i style="width:${(n / mx) * 100}%;background:${COLORS[p.c]}"></i></div><b>${n}</b></div>`).join("")}</div><button class="btn primary big" id="ag">Play again</button></main>`;
}
