// Silent Cards screens: hand, pile, reveal overlay, end.
function game() {
  const shake = S.phase === "reveal" && P.phase !== "reveal", pop = S.top != null && S.top !== P.top, [h0, ...rest] = S.hand;
  app.innerHTML = `${bar()}<main class="${shake ? "shake" : ""}">
  <div class="hud"><div class="lvl">Level<b>${S.level}</b><small>of ${S.max}</small></div><div class="hearts" aria-label="${S.lives} lives left">${Array.from({ length: S.ml }, (_, i) => `<span class="h ${i < S.lives ? "" : "lost"} ${P.lives > S.lives && i === S.lives ? "brk" : ""}">♥</span>`).join("")}</div></div>
  <div class="strip">${S.players.map((p) => `<div class="pl2 ${p.on ? "" : "off"}"><i style="background:${COLORS[p.c]}">${initial(p.name)}</i><span>${esc(p.name)}</span><div class="dots">${"●".repeat(p.n)}</div></div>`).join("")}</div>
  <div class="pile">${S.top != null ? `<div class="card big ${pop ? "pop" : ""}">${S.top}</div>` : `<p class="hint">Stay quiet.<br>Play your lowest card<br>when it feels right.</p>`}
  <div class="log">${S.log.slice(-5).map((l) => `<b style="background:${col(l.pid)}">${l.card}</b>`).join("")}</div></div>
  <div class="hand">${h0 != null ? `<button class="card low" id="pl" ${S.phase === "play" ? "" : "disabled"}>${h0}<small>tap to play</small></button>${rest.length ? `<div class="rr">${rest.map((c) => `<div class="card rest">${c}</div>`).join("")}</div>` : ""}` : `<p class="hint">You are out of cards.<br>Stay calm and stay quiet.</p>`}</div></main>
  ${S.phase === "reveal" ? overlay() : ""}`;
}
function overlay() {
  const r = S.reveal;
  return `<div class="ov"><div class="panel"><h2>Too early</h2><p><b>${who(r.pid)}</b> played <b>${r.card}</b>, but still holding</p>
  <div class="flips">${r.burned.map((b, i) => `<div class="flip" style="--i:${i}"><div class="card mini">${b.card}</div><span style="color:${col(b.pid)}">${who(b.pid)}</span></div>`).join("")}</div>
  <p class="hint">${S.lives > 0 ? `${S.lives} ${S.lives === 1 ? "life" : "lives"} left` : "No lives left"}</p>
  <button class="btn primary" id="nx">${S.lives > 0 ? "Continue" : "See result"}</button><div class="drain"><i></i></div></div></div>`;
}
function end() {
  const won = S.over === "won";
  app.innerHTML = `${bar()}<main class="mid"><div class="trophy">${ico(S.game)}</div><h2>${won ? "You cleared every level" : "Out of lives"}</h2>
  <p class="hint">${won ? `All ${S.max} levels, together.` : `You reached level ${S.level} of ${S.max}.`}</p>
  <div class="plist">${S.players.map(pl).join("")}</div><button class="btn primary big" id="ag">Play again</button></main>`;
}
