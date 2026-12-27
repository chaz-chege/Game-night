// Pick a Side screens: two big choices, split reveal, lone wolf leaderboard.
const nm = (id) => S.players.find((p) => p.id === id)?.name || "?";
function pickView() {
  const m = S.pick, r = m.res, rev = S.phase === "reveal";
  const side = (i) => {
    if (!rev) return `<button class="side ${m.mine === i ? "on" : ""}" data-s="${i}" ${m.mine !== null ? "disabled" : ""}>${esc(m.pair[i])}</button>`;
    const mine = i ? r.b : r.a, other = i ? r.a : r.b;
    return `<div class="side ${mine.length && mine.length < other.length ? "lone" : ""}"><b>${esc(m.pair[i])}</b><div class="plist">${mine.map((id) => `<div class="pl"><i style="background:${col(id)}">${initial(nm(id))}</i><b>${who(id)}</b></div>`).join("") || '<span class="hint">Nobody</span>'}</div></div>`;
  };
  app.innerHTML = `${bar()}<main><div class="hud"><div class="lvl">Round<b>${m.r + 1}</b><small>of ${m.n}</small></div><div class="hint">${m.voted} of ${S.players.length} picked</div></div>
  <h2 class="q">${m.head ? esc(m.head) + "?" : "Pick a side"}</h2><div class="sides">${side(0)}<div class="or">or</div>${side(1)}</div>
  <p class="hint">${rev ? (r.a.length === r.b.length ? "A perfect split." : "The smaller side stood alone.") : m.mine !== null ? "Locked in." : "No sitting on the fence."}</p></main>`;
}
function pickEnd() {
  const al = S.pick.alone, rows = S.players.map((p) => [p, al[p.id] || 0]).sort((a, b) => b[1] - a[1]), mx = Math.max(1, rows[0][1]);
  app.innerHTML = `${bar()}<main class="mid"><div class="trophy">${ico(S.game)}</div><h2>${rows[0][1] ? esc(rows[0][0].name) + " is the lone wolf" : "You all think alike"}</h2><p class="hint">Times standing alone over ${S.pick.n} rounds</p><div class="bars">${rows.map(([p, n], i) => `<div class="br" style="--i:${i}"><span>${esc(p.name)}</span><div><i style="width:${(n / mx) * 100}%;background:${COLORS[p.c]}"></i></div><b>${n}</b></div>`).join("")}</div><button class="btn primary big" id="ag">Play again</button></main>`;
}
