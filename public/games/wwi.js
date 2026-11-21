// Who Wrote It screens: mode chips, writing box, guess the author, reveal, scores.
let wwiRound = -1;
const MODES = { fun: ["Silly", "Nothing personal"], family: ["Family", "Personal, but family friendly"], spicy: ["Spicy", "Cheeky and for adults only"] };
const modeChips = () => `<div class="plist">${Object.entries(MODES).map(([k, v]) => `<button class="chip ${S.mode === k ? "on" : ""}" data-o="${k}" ${S.host === pid ? "" : "disabled"}>${v[0]}</button>`).join("")}</div><p class="hint">${MODES[S.mode][1]}.${S.mode === "spicy" ? " Everyone in the room should be comfortable with that." : ""}</p>`;
function wwiView() {
  const m = S.wwi, ph = S.phase, r = m.res;
  // Do not rebuild the screen while someone is typing, or the keyboard would close.
  if (ph === "play" && $("#ans") && !m.mine && wwiRound === m.r) { $("#cnt").textContent = m.got + " of " + S.players.length + " done"; return; }
  if (ph === "play") wwiRound = m.r;
  let body;
  if (ph === "play") body = `<h2 class="q">${esc(m.q)}</h2>${m.mine ? `<p class="hint">${m.mineText ? "Locked in." : "You passed."} Waiting for the others.</p>` : `<textarea id="ans" maxlength="80" rows="3" placeholder="Keep it short"></textarea><div class="row"><button class="btn primary" id="sub" style="flex:1">Submit</button>${m.mode !== "fun" ? '<button class="btn" id="pass">Pass</button>' : ""}</div>`}<p class="hint" id="cnt">${m.got} of ${S.players.length} done</p>`;
  else if (ph === "vote") body = `<h2 class="q">${esc(m.q)}</h2><div class="role"><small>Answer ${m.k + 1} of ${m.of}</small><b>${esc(m.text)}</b></div>${m.mineIs ? '<p class="hint">This one is yours. Keep a straight face.</p>' : `<div class="targets">${S.players.filter((p) => p.id !== pid).map((p) => `<button class="tg ${m.guess === p.id ? "on" : ""}" data-v="${p.id}" ${m.guess ? "disabled" : ""}><i style="background:${COLORS[p.c]}">${initial(p.name)}</i>${esc(p.name)}</button>`).join("")}</div><p class="hint">Who wrote it?</p>`}`;
  else body = `<div class="role"><small>${esc(m.q)}</small><b>${esc(m.text)}</b></div><h2 class="q">${who(r.author)} wrote it</h2><p class="hint">${r.right.length ? "Got it: " + r.right.map(who).join(", ") : "Nobody got it."}</p>${r.wrong.length ? `<p class="hint">Fooled: ${r.wrong.map(who).join(", ")}</p>` : ""}`;
  app.innerHTML = `${bar()}<main><div class="hud"><div class="lvl">Round<b>${m.r + 1}</b><small>of ${m.n}</small></div><div class="hint">${ph === "vote" ? m.voted.length + " guessed" : MODES[m.mode][0]}</div></div>${body}</main>`;
}
function wwiEnd() {
  const pts = S.wwi.pts, rows = S.players.map((p) => [p, pts[p.id] || 0]).sort((a, b) => b[1] - a[1]), mx = Math.max(1, rows[0][1]);
  app.innerHTML = `${bar()}<main class="mid"><div class="trophy">✍️</div><h2>${esc(rows[0][0].name)} knows everyone best</h2><p class="hint">Points for good guesses and for fooling people</p><div class="bars">${rows.map(([p, n], i) => `<div class="br" style="--i:${i}"><span>${esc(p.name)}</span><div><i style="width:${(n / mx) * 100}%;background:${COLORS[p.c]}"></i></div><b>${n}</b></div>`).join("")}</div><button class="btn primary big" id="ag">Play again</button></main>`;
}
