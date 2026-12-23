// Act It Out screens: the actor sees the word and taps who guessed it; everyone else shouts.
let actPick = false, actSeen = "";
function actView() {
  const m = S.act, ph = S.phase, me = m.actor === pid;
  if (m.word !== actSeen) { actSeen = m.word; actPick = false; }
  let body;
  if (ph === "play") {
    const pct = Math.round((m.left / m.dur) * 100), bar = `<div class="drain"><i style="width:${pct}%;--w:${pct}%;animation:drainv ${m.left}ms linear forwards"></i></div>`;
    body = bar + (me
      ? (actPick ? `<h2 class="q">Who got it?</h2><div class="targets">${S.players.filter((p) => p.id !== pid).map((p) => `<button class="tg" data-v="${p.id}"><i style="background:${COLORS[p.c]}">${initial(p.name)}</i>${esc(p.name)}</button>`).join("")}</div><button class="btn" id="acancel">Back</button>`
        : `<div class="role"><small>Act this out. No talking or sounds.</small><b>${esc(m.word)}</b></div><div class="row"><button class="btn primary" style="flex:1" id="agot">Got it</button><button class="btn" id="askip">Skip</button></div>`)
      : `<div class="bomb">${ico("act")}</div><h2 class="q">${who(m.actor)} is acting</h2><p class="hint">Shout your guesses out loud.</p>`) + `<p class="hint">${m.got} guessed so far</p>`;
  } else body = `<div class="bomb">${ico("act")}</div><h2 class="q">${who(m.actor)} got ${m.got}</h2><div class="plist">${S.players.map((p) => `<div class="pl"><i style="background:${COLORS[p.c]}">${m.pts[p.id] || 0}</i><b>${esc(p.name)}</b></div>`).join("")}</div><p class="hint">Numbers show total points.</p>`;
  app.innerHTML = `${bar()}<main><div class="hud"><div class="lvl">Turn<b>${m.r + 1}</b><small>of ${m.n}</small></div></div>${body}</main>`;
}
function actEnd() {
  const pts = S.act.pts, rows = S.players.map((p) => [p, pts[p.id] || 0]).sort((a, b) => b[1] - a[1]), mx = Math.max(1, rows[0][1]);
  app.innerHTML = `${bar()}<main class="mid"><div class="trophy">${ico(S.game)}</div><h2>${esc(rows[0][0].name)} steals the show</h2><div class="bars">${rows.map(([p, n], i) => `<div class="br" style="--i:${i}"><span>${esc(p.name)}</span><div><i style="width:${(n / mx) * 100}%;background:${COLORS[p.c]}"></i></div><b>${n}</b></div>`).join("")}</div><button class="btn primary big" id="ag">Play again</button></main>`;
}
