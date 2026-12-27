// The big screen: a tablet, laptop or TV that everybody can see. It joins the room without being a player, shows the
// board, the scores and the drama, and leaves the secrets and the controls to the phones.

// ---------- QR code, so nobody has to type anything ----------
// Byte mode, error level L, versions 1 to 5. That is room for 106 characters, plenty for a room link.
function qrCells(text) {
  const by = [...new TextEncoder().encode(text)], V = [[19, 7], [34, 10], [55, 15], [80, 20], [108, 26]], v = V.findIndex(([d]) => by.length + 2 <= d); if (v < 0) return null;
  const [dn, en] = V[v], n = 21 + 4 * v, bits = [], put = (x, l) => { for (let i = l - 1; i >= 0; i--) bits.push((x >> i) & 1); };
  put(4, 4); put(by.length, 8); by.forEach((b) => put(b, 8)); put(0, Math.min(4, dn * 8 - bits.length)); while (bits.length % 8) bits.push(0);
  const data = []; for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(""), 2)); for (let p = 0; data.length < dn; p++) data.push(p % 2 ? 17 : 236);
  const mul = (a, b) => { let r = 0; for (; b; b >>= 1) { if (b & 1) r ^= a; a = a & 128 ? (a << 1) ^ 285 : a << 1; } return r; };
  let gen = [1], root = 1; for (let i = 0; i < en; i++) { const g = [...gen, 0]; gen.forEach((c, j) => (g[j + 1] ^= mul(c, root))); gen = g; root = mul(root, 2); }
  const rem = [...data, ...Array(en).fill(0)]; for (let i = 0; i < dn; i++) { const f = rem[i]; if (f) gen.forEach((c, j) => (rem[i + j] ^= mul(c, f))); }
  const all = [...data, ...rem.slice(dn)].flatMap((b) => Array.from({ length: 8 }, (_, i) => (b >> (7 - i)) & 1));
  const m = Array.from({ length: n }, () => Array(n).fill(null)), box = (r, c, w, f) => { for (let i = 0; i < w; i++) for (let j = 0; j < w; j++) if (m[r + i]?.[c + j] !== undefined) m[r + i][c + j] = f(i, j); };
  for (const [r, c] of [[0, 0], [0, n - 7], [n - 7, 0]]) box(r - 1, c - 1, 9, (i, j) => { const d = Math.max(Math.abs(i - 4), Math.abs(j - 4)); return d === 4 || d === 2 ? 0 : 1; });
  if (v) box(n - 9, n - 9, 5, (i, j) => (Math.max(Math.abs(i - 2), Math.abs(j - 2)) === 1 ? 0 : 1));
  for (let i = 8; i < n - 8; i++) m[6][i] = m[i][6] = i % 2 ? 0 : 1;
  const fmt = [..."111011111000100"].map(Number), A = [[8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8], [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]];
  fmt.forEach((b, i) => { m[A[i][0]][A[i][1]] = b; if (i < 7) m[n - 1 - i][8] = b; else m[8][n - 15 + i] = b; }); m[n - 8][8] = 1;
  let k = 0, up = true;
  for (let c = n - 1; c > 0; c -= 2) { if (c === 6) c--; for (let i = 0; i < n; i++) { const r = up ? n - 1 - i : i; for (const q of [c, c - 1]) if (m[r][q] === null) m[r][q] = (all[k++] || 0) ^ ((r + q) % 2 ? 0 : 1); } up = !up; }
  return m;
}
const qrSvg = (text) => { const m = qrCells(text); if (!m) return ""; const n = m.length + 8; return `<svg class="qr" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" role="img" aria-label="Scan to join"><path fill="#fff" d="M0 0h${n}v${n}H0z"/><path fill="#221B45" d="${m.flatMap((r, y) => r.map((b, x) => (b ? `M${x + 4} ${y + 4}h1v1h-1z` : ""))).join("")}"/></svg>`; };

// ---------- the narrator ----------
const tell = (t, then) => {
  let over = false; const end = () => { if (!over) { over = true; then?.(); } }, sy = window.speechSynthesis;
  if (Snd.quiet || !sy || !window.SpeechSynthesisUtterance) return setTimeout(end, 900 + t.length * 55);
  sy.cancel(); const u = new SpeechSynthesisUtterance(t); u.rate = 0.92; u.pitch = 0.75; u.lang = "en-GB"; u.onend = () => setTimeout(end, 250); u.onerror = () => setTimeout(end, 700); sy.speak(u);
  return setTimeout(end, 3500 + t.length * 110); // some browsers never say they have finished
};
function tvTell(o, n) {
  if (!tv || o.phase === n.phase || n.game !== "mafia") return;
  const f = n.mf, nameOf = (id) => n.players.find((p) => p.id === id)?.name || "Somebody";
  if (n.phase === "night") tell("Night falls. Heads down, and look only at your own phone.");
  else if (n.phase === "dawn") tell(f.dawn?.dead ? `Good morning. Sadly, ${nameOf(f.dawn.dead)} did not make it through the night.` : f.dawn?.saved ? "Good morning. Somebody was attacked, but the doctor got there in time." : "Good morning. Everybody survived the night.");
  else if (n.phase === "day") tell("Now talk. Who do you trust? Vote on your phones.");
  else if (n.phase === "verdict") tell(f.out?.id ? `${nameOf(f.out.id)} is out. They were ${f.out.role === "mafia" ? "in the mafia" : "the " + f.out.role}.`.replace("the villager", "an innocent villager") : "Nobody goes home today.");
  else if (n.phase === "over") tell(n.over === "town" ? "The town wins." : "The mafia wins.");
}

// ---------- views ----------
const tvUrl = () => location.origin + "/#" + code;
const isLocal = () => /^(localhost|127\.|\[::1\])/.test(location.hostname);
function tvLobby() {
  const g = GAMES[S.game], few = S.players.length < g[2];
  app.innerHTML = `${bar()}<main class="tvl"><section class="joinp"><p class="bigt">Grab your phones</p>${qrSvg(tvUrl())}<p class="say">Scan it, or go to <b>${esc(location.host)}</b> and type</p><div class="code">${[...code].map((c, i) => `<span style="--i:${i}">${c}</span>`).join("")}</div>${isLocal() ? '<p class="warnb">This address only works on this computer. To let phones join, open Nani Next here with this computer\'s network address, or put it online.</p>' : ""}</section>
  <section class="pickp"><div class="plist">${S.players.length ? S.players.map(pl).join("") : '<p class="say">Nobody here yet. The first phone in gets to help choose.</p>'}</div>
  <button class="btn primary big" id="st" ${few ? "disabled" : ""}>${few ? `${esc(g[0])} needs ${g[2]} players` : "Play " + esc(g[0])}</button>${S.game === "wwi" ? modeChips() : ""}
  <p class="hint">${esc(RULES[S.game].tag)}</p>${themeChips()}${gamePicker(true)}</section></main>`;
}
const tvBody = (hud, body) => (app.innerHTML = `${bar()}<main class="mid"><div class="hud"><div class="lvl">${hud}</div></div>${body}</main>`);
const roundOf = (w, m) => `${w}<b>${m.r + 1}</b><small>of ${m.n}</small>`;
const countOf = (n, w) => `<p class="say">${n} of ${S.players.length} ${w}</p>`;
const TVV = { // only the moments where the phone version would show buttons or secrets
  mlt() { const m = S.mlt; if (S.phase === "reveal") return mltView(); tvBody(roundOf("Round", m), `<h2 class="q">Who is ${m.rev ? "LEAST" : "most"} likely to ${esc(m.q)}?</h2>${doneRow(m.voted)}`); },
  mafia() {
    const f = S.mf, ph = S.phase, al = S.players.filter((p) => f.alive[p.id]), d = f.dawn, o = f.out, folk = `<div class="plist">${S.players.map((p) => `<div class="pl ${f.alive[p.id] ? "" : "off"}"><i style="background:${COLORS[p.c]}">${initial(p.name)}</i><b>${esc(p.name)}</b></div>`).join("")}</div>`;
    const morning = d ? (d.dead ? `${who(d.dead)} did not make it` : d.saved ? "The doctor saved somebody!" : "Everybody survived") : "";
    tvBody(`${ph === "night" || ph === "dawn" ? "Night" : "Day"}<b>${f.rnd}</b>`, ph === "night" ? `<div class="heroart wob">${ico("mafia")}</div><h2 class="q">Night falls...</h2><p class="say">Heads down. Look only at your own phone.</p>${folk}<p class="say">${f.done} of ${al.length} ready</p>`
      : ph === "dawn" ? `<div class="heroart">${ico("boom")}</div><h2 class="q">${morning}</h2>${folk}` : ph === "day" ? `<h2 class="q">Who is the mafia?</h2><p class="say">${morning}. Talk it out, then vote on your phone.</p>${folk}<p class="say">${f.done} of ${al.length} voted</p>`
      : `<h2 class="q">${o?.id ? who(o.id) + " is out" : "Nobody is out"}</h2>${o?.id ? `<div class="card big">${EM[o.role]}</div><p class="bigt">${ROLE[o.role][0]}</p>` : ""}${folk}`);
  },
  imp() { const m = S.imp; if (S.phase === "reveal") return impView(); tvBody(roundOf("Round", m), S.phase === "vote" ? `<h2 class="q">Who is the imposter?</h2>${doneRow(m.voted)}` : `<p class="say">The topic is</p><h2 class="q">${esc(m.cat)}</h2><p class="say">One hint each, in this order</p><div class="plist">${m.order.map((id, i) => `<div class="pl"><i style="background:${col(id)}">${i + 1}</i><b>${who(id)}</b></div>`).join("")}</div><button class="btn primary big wbtn" id="go2">Start voting</button>`); },
  pick() { const m = S.pick; if (S.phase === "reveal") return pickView(); tvBody(roundOf("Round", m), `<h2 class="q">${m.head ? esc(m.head) + "?" : "Pick a side"}</h2><div class="sides"><div class="side">${esc(m.pair[0])}</div><div class="or">or</div><div class="side">${esc(m.pair[1])}</div></div>${countOf(m.voted, "picked")}`); },
  wwi() { const m = S.wwi; if (S.phase === "reveal") return wwiView(); tvBody(roundOf("Round", m), S.phase === "vote" ? `<p class="say">${esc(m.q)}</p><div class="role"><b>${esc(m.text)}</b></div><h2 class="q">Who wrote it?</h2>${doneRow(m.voted)}` : `<h2 class="q">${esc(m.q)}</h2><p class="say">Answer on your phone. Nobody will know it was you. Yet.</p>${countOf(m.got, "done")}`); },
  spec() { const m = S.spec; if (S.phase === "reveal") return specView(); tvBody(roundOf("Round", m), `<h2 class="q">${who(m.giver)} has a clue</h2><p class="say">Say it out loud. Everyone else, slide to where it belongs.</p><div class="poles"><b>${esc(m.pole[0])}</b><b>${esc(m.pole[1])}</b></div><div class="track"></div><p class="say">${m.done} locked in</p>`); },
  santa() { tvBody("", `<div class="heroart wob">${ico("santa")}</div><h2 class="q">Look at your own phone</h2><p class="say">Do not let anyone see the name.</p>${countOf(S.santa.seen, "have looked")}<button class="btn primary big wbtn" id="sdone" ${S.santa.seen < S.players.length ? "disabled" : ""}>Finish the draw</button>`); },
  mem() { const m = S.mem; if (S.phase !== "vote") return memView(); tvBody(roundOf("Board", m), `<h2 class="q">Find the pairs!</h2><div class="bars">${S.players.map((p) => `<div class="br"><span>${esc(p.name)}</span><div><i style="animation:none;width:${((m.found[p.id] || 0) / m.k) * 100}%;background:${COLORS[p.c]}"></i></div><b>${m.finished.includes(p.id) ? "✓" : m.found[p.id] || 0}</b></div>`).join("")}</div>`); },
  bomb() { const m = S.bomb; if (S.phase === "reveal") return bombView(); tvBody(roundOf("Round", m), `<div class="bomb hot">${ico("bomb")}</div><div class="turnp">${ava(who(m.holder), S.players.find((p) => p.id === m.holder)?.c || 0, "l")}<b>${who(m.holder)} has the bomb!</b></div>`); },
  clock() { clockView(); $("#cstop")?.remove(); },
  rush() { rushView(); $(".mash")?.remove(); },
};
function tvRender() { if (S.phase === "lobby") return tvLobby(); if (S.phase !== "over" && TVV[S.game]) return TVV[S.game](); return playView(); }
