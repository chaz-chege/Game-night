// Bomb Pass screens: the bomb, who has it, tap someone to pass it, and the blast.
let bombHeld = false;
function bombView() {
  const m = S.bomb, ph = S.phase, me = m.holder === pid;
  if (ph === "play" && me && !bombHeld) buzz([120, 60, 120]);
  bombHeld = ph === "play" && me;
  let body;
  if (ph === "play") body = `<div class="bomb ${me ? "hot" : ""}">${ico("bomb")}</div><h2 class="q">${me ? "You have the bomb" : who(m.holder) + " has the bomb"}</h2>${me ? `<div class="targets">${S.players.filter((p) => p.id !== pid && p.id !== m.prev && p.on).map((p) => `<button class="tg" data-v="${p.id}"><i style="background:${COLORS[p.c]}">${initial(p.name)}</i>${esc(p.name)}</button>`).join("")}</div><p class="hint">Pass it fast. You cannot pass it straight back.</p>` : '<p class="hint">Look away and hope it does not come to you.</p>'}`;
  else body = `<div class="bomb boom">${ico("boom")}</div><h2 class="q">${who(m.boom)} takes the hit</h2><div class="plist">${S.players.map((p) => `<div class="pl"><i style="background:${COLORS[p.c]}">${m.hits[p.id] || 0}</i><b>${esc(p.name)}</b></div>`).join("")}</div><p class="hint">Numbers show hits taken.</p>`;
  app.innerHTML = `${bar()}<main><div class="hud"><div class="lvl">Round<b>${m.r + 1}</b><small>of ${m.n}</small></div></div>${body}</main>`;
}
function bombEnd() {
  const h = S.bomb.hits, rows = S.players.map((p) => [p, h[p.id] || 0]).sort((a, b) => a[1] - b[1]), mx = Math.max(1, ...rows.map((r) => r[1]));
  app.innerHTML = `${bar()}<main class="mid"><div class="trophy">${ico(S.game)}</div><h2>${esc(rows[0][0].name)} kept cool</h2><p class="hint">Hits taken. Fewest wins.</p><div class="bars">${rows.map(([p, n], i) => `<div class="br" style="--i:${i}"><span>${esc(p.name)}</span><div><i style="width:${(n / mx) * 100}%;background:${COLORS[p.c]}"></i></div><b>${n}</b></div>`).join("")}</div><button class="btn primary big" id="ag">Play again</button></main>`;
}
