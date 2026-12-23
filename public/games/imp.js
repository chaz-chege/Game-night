// Imposter screens: secret word, hint order, vote, reveal, scores.
function impView() {
  const m = S.imp, ph = S.phase, r = m.res;
  let body = "";
  if (ph === "play") body = `<div class="role"><small>Category: ${esc(m.cat)}</small><b>${m.imposter ? "You are the imposter" : esc(m.word)}</b><p>${m.imposter ? "Blend in. Listen to the hints and bluff." : "Give one hint that is not too obvious."}</p></div>
    <div class="plist">${m.order.map((id, i) => `<div class="pl"><i style="background:${col(id)}">${i + 1}</i><b>${who(id)}</b></div>`).join("")}</div>
    <p class="hint">Go around in this order, one hint each. Then talk it through.</p>
    ${S.host === pid ? `<button class="btn primary big" id="go2">Start voting</button>` : `<p class="wait">The host starts the vote when you are ready.</p>`}`;
  else if (ph === "vote") body = `<h2 class="q">Who is the imposter?</h2><div class="targets">${S.players.filter((p) => p.id !== pid).map((p) => `<button class="tg ${m.mine === p.id ? "on" : ""}" data-v="${p.id}" ${m.mine ? "disabled" : ""}><i style="background:${COLORS[p.c]}">${initial(p.name)}</i>${esc(p.name)}</button>`).join("")}</div><p class="hint">${m.mine ? "Locked in. Waiting for the others." : "Pick one. You cannot vote for yourself."}</p>`;
  else if (ph === "reveal") body = `<h2 class="q">${who(m.who)} was the imposter</h2><div class="role"><small>The word was</small><b>${esc(m.word)}</b></div>
    <p class="hint">${r.caught ? "Caught. Everyone else scores 1." : "Not caught. The imposter scores 2."}</p>
    <div class="plist">${S.players.map((p) => `<div class="pl"><i style="background:${COLORS[p.c]}">${r.t[p.id] || 0}</i><b>${esc(p.name)}</b></div>`).join("")}</div><p class="hint">Numbers show votes received.</p>`;
  app.innerHTML = `${bar()}<main><div class="hud"><div class="lvl">Round<b>${m.r + 1}</b><small>of ${m.n}</small></div><div class="hint">${ph === "vote" ? m.voted.length + " of " + S.players.length + " voted" : esc(m.cat)}</div></div>${body}</main>`;
}
function impEnd() {
  const pts = S.imp.pts, rows = S.players.map((p) => [p, pts[p.id] || 0]).sort((a, b) => b[1] - a[1]), mx = Math.max(1, rows[0][1]);
  app.innerHTML = `${bar()}<main class="mid"><div class="trophy">${ico(S.game)}</div><h2>${esc(rows[0][0].name)} wins</h2><p class="hint">Points over ${S.imp.n} rounds</p><div class="bars">${rows.map(([p, n], i) => `<div class="br" style="--i:${i}"><span>${esc(p.name)}</span><div><i style="width:${(n / mx) * 100}%;background:${COLORS[p.c]}"></i></div><b>${n}</b></div>`).join("")}</div><button class="btn primary big" id="ag">Play again</button></main>`;
}
