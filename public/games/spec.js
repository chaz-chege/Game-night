// Spectrum screens: the giver sees the gold line, everyone else slides, then every guess lands on the dial.
let specRnd = -1;
const specName = (id) => S.players.find((p) => p.id === id)?.name || "?";
const track = (target, guesses) => {
  const lo = Math.max(0, target - 28), hi = Math.min(100, target + 28);
  return `<div class="track"><span class="band" style="left:${lo}%;width:${hi - lo}%"></span><span class="tgt" style="left:${target}%"></span>${Object.entries(guesses || {}).map(([id, v], i) => `<i class="dot" style="left:${v}%;background:${col(id)};--i:${i}">${initial(specName(id))}</i>`).join("")}</div>`;
};
function specView() {
  const m = S.spec, ph = S.phase, me = pid === m.giver, poles = `<div class="poles"><b>${esc(m.pole[0])}</b><b>${esc(m.pole[1])}</b></div>`;
  // Do not rebuild the screen while a guesser is moving the slider.
  if (ph === "play" && !me && m.mine === null && $("#dl") && specRnd === m.r) { $("#cnt").textContent = m.done + " locked in"; return; }
  if (ph === "play") specRnd = m.r;
  let body;
  if (ph === "play") body = me
    ? `<p class="hint">You are the clue giver</p>${poles}${track(m.target)}<p class="hint">Say a word or phrase that fits the gold line. No numbers.</p><p class="hint" id="cnt">${m.done} locked in</p>`
    : m.mine !== null ? `${poles}<p class="hint">Locked in. Waiting for the others.</p>`
    : `<p class="hint">${who(m.giver)} is giving a clue. Listen, then place your guess.</p>${poles}<input id="dl" type="range" min="0" max="100" value="50"><button class="btn primary big" id="dial">Lock in</button><p class="hint" id="cnt">${m.done} locked in</p>`;
  else { const r = m.res; body = `${poles}${track(r.target, m.guesses)}<h2 class="q">${r.gp ? who(m.giver) + " scores " + r.gp : "Nobody was close"}</h2><div class="plist">${Object.entries(r.got).map(([id, p]) => `<div class="pl"><i style="background:${col(id)}">+${p}</i><b>${who(id)}</b></div>`).join("")}</div>`; }
  app.innerHTML = `${bar()}<main><div class="hud"><div class="lvl">Round<b>${m.r + 1}</b><small>of ${m.n}</small></div><div class="hint">Clue giver: ${who(m.giver)}</div></div>${body}</main>`;
}
function specEnd() {
  const pts = S.spec.pts, rows = S.players.map((p) => [p, pts[p.id] || 0]).sort((a, b) => b[1] - a[1]), mx = Math.max(1, rows[0][1]);
  app.innerHTML = `${bar()}<main class="mid"><div class="trophy">${ico(S.game)}</div><h2>${esc(rows[0][0].name)} is on your wavelength</h2><p class="hint">Points over ${S.spec.n} rounds</p><div class="bars">${rows.map(([p, n], i) => `<div class="br" style="--i:${i}"><span>${esc(p.name)}</span><div><i style="width:${(n / mx) * 100}%;background:${COLORS[p.c]}"></i></div><b>${n}</b></div>`).join("")}</div><button class="btn primary big" id="ag">Play again</button></main>`;
}
