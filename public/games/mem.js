// Pair Up screens: peek at the board, then uncover pairs on your own copy while the others' progress ticks along.
let pRnd = -1, pOpen = [], pMatched = new Set(), pFlips = 0, pLock = false;
const pCols = (n) => (n <= 12 ? 3 : 4);
const memGrid = (m, peek) => `<div class="pgrid" id="${peek ? "plook" : "pgrid"}" style="--c:${pCols(m.board.length)}">${m.board.map((e, i) => { const up = peek || pMatched.has(i) || pOpen.includes(i); return `<button class="pc ${up ? "up" : ""} ${pMatched.has(i) ? "ok" : ""}" data-m="${i}" ${up ? "disabled" : ""}>${up ? e : ""}</button>`; }).join("")}</div>`;
const memProg = (m) => `<div class="plist">${S.players.map((p) => `<div class="pl"><i style="background:${COLORS[p.c]}">${m.finished.includes(p.id) ? "✓" : m.found[p.id] || 0}</i><b>${esc(p.name)}</b></div>`).join("")}</div>`;
const memMsg = (m) => (pMatched.size === m.board.length ? `Done in ${pFlips} flips. Waiting for the others.` : `${m.board.length / 2 - pMatched.size / 2} pairs to go. Flips: ${pFlips}`);
const memKey = (m) => code + m.r + m.board.join("");
function memBoard() { const m = S.mem, g = $("#pgrid"); if (g && m && m.board) { g.outerHTML = memGrid(m, false); $("#mmsg").textContent = memMsg(m); } }
function memTap(i) {
  const m = S.mem;
  if (S.phase !== "vote" || pLock || pMatched.has(i) || pOpen.includes(i)) return;
  pOpen.push(i);
  if (pOpen.length === 2) {
    pFlips++;
    const [a, b] = pOpen;
    if (m.board[a] === m.board[b]) {
      pMatched.add(a); pMatched.add(b); pOpen = []; buzz(20);
      ls.set("memat", JSON.stringify([memKey(m), [...pMatched], pFlips])); send({ t: "found", n: pMatched.size / 2 });
      if (pMatched.size === m.board.length) send({ t: "fin", flips: pFlips });
    } else { pLock = true; setTimeout(() => { pOpen = []; pLock = false; memBoard(); }, 700); }
  }
  memBoard();
}
function memView() {
  const m = S.mem, ph = S.phase;
  if ((ph === "play" || ph === "vote") && pRnd !== m.r) { pRnd = m.r; pOpen = []; pMatched = new Set(); pFlips = 0; pLock = false; try { const o = JSON.parse(ls.get("memat")); if (m.board && o[0] === memKey(m)) { pMatched = new Set(o[1]); pFlips = o[2]; } } catch {} } // pairs found before a reload still count
  if (ph === "vote" && $("#pgrid")) { $("#mprog").innerHTML = memProg(m); return; } // keep the board exactly as the player left it
  let body;
  if (ph === "play") body = `<h2 class="q">Memorise the pairs</h2>${memGrid(m, true)}<div class="drain"><i style="animation-duration:${m.look}ms"></i></div>`;
  else if (ph === "vote") { const pct = Math.round((m.left / m.dur) * 100); body = `<div class="drain"><i style="width:${pct}%;--w:${pct}%;animation:drainv ${m.left}ms linear forwards"></i></div>${memGrid(m, false)}<p class="hint" id="mmsg">${memMsg(m)}</p><div id="mprog">${memProg(m)}</div>`; }
  else body = `<h2 class="q">Round results</h2><div class="plist">${m.res.rows.map((r) => `<div class="pl"><i style="background:${col(r.id)}">+${r.pts}</i><b>${who(r.id)}</b><em>${r.ms === null ? r.found + "/" + m.res.k + " pairs" : (r.ms / 1000).toFixed(1) + "s, " + r.flips + " flips"}</em></div>`).join("")}</div><p class="hint">A point per pair, plus 3, 2, 1 for the first three to finish.</p>`;
  app.innerHTML = `${bar()}<main><div class="hud"><div class="lvl">Board<b>${m.r + 1}</b><small>of ${m.n}</small></div><div class="hint">${m.k} pairs</div></div>${body}</main>`;
}
function memEnd() {
  const pts = S.mem.pts, rows = S.players.map((p) => [p, pts[p.id] || 0]).sort((a, b) => b[1] - a[1]), mx = Math.max(1, rows[0][1]);
  app.innerHTML = `${bar()}<main class="mid"><div class="trophy">${ico(S.game)}</div><h2>${esc(rows[0][0].name)} has the sharpest memory</h2><p class="hint">Points over ${S.mem.n} boards</p><div class="bars">${rows.map(([p, n], i) => `<div class="br" style="--i:${i}"><span>${esc(p.name)}</span><div><i style="width:${(n / mx) * 100}%;background:${COLORS[p.c]}"></i></div><b>${n}</b></div>`).join("")}</div><button class="btn primary big" id="ag">Play again</button></main>`;
}
