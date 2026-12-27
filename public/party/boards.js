// Board games on one device, plus Sling Puck and the scoreboard. The rules and pictures are in games/boards.js and games/boardui.js.
const soloCtx = (s, g) => ({ name: (id) => byId(id)?.n || "?", c: (id) => byId(id)?.c || 0, me: byId(Boards[g].turn(s))?.bot ? null : Boards[g].turn(s), solo: !byId(Boards[g].turn(s))?.bot, btn: (a, l, c = "") => `<button class="btn ${c}" data-p="mv" data-x="${a}">${l}</button>` });
function boardSolo(g, title, v) {
  const go = (ps) => {
    const s = v?.s || Boards[g].make(ps.map((p) => p.id)); let on = true, busy = false;
    const draw = (before) => {
      for (let k = 0; k < 40 && !Boards[g].over(s) && byId(Boards[g].turn(s))?.away; k++) Boards[g].pass(s);
      keep(g, { ps: ids(ps), s });
      const move = (a) => { if (busy) return; const was = { ...s.pos }; if (Boards[g].act(s, Boards[g].turn(s), { a })) { busy = true; draw(was); } };
      const x = soloCtx(s, g), act = () => { busy = false; if (Boards[g].over(s) || (PT.solo && s.out?.me)) { const sc = Boards[g].score(s); return after(900, () => finish(g, title(leaders(sc)), places(sc), [...ps].sort((a, b) => sc[b.id] - sc[a.id]).map((p) => [p, sc[p.id]]))); } const e = $("#bact"); if (e) e.innerHTML = bdPanel(g, s, x); if (byId(Boards[g].turn(s))?.bot) after(s.stage === "choose" ? 1100 : 650, () => move(g === "tycoon" ? Bots.deal(s, s.order[s.at], PT.lv) : "roll")); };
      stage(g, bdShell(g, s, x), { mv: (a) => { if (!byId(Boards[g].turn(s))?.bot) move(a); } }, { cls: "boardy" });
      on = true; const mine = $(".bwrap"); onStop(() => (on = false)); BD[g].place(app, before || s.pos, false);
      if (!before) return act(); bdPlay(g, app, before, s, x, () => mine.isConnected).then(() => { if (mine.isConnected) act(); });
    };
    draw();
  };
  if (v) return go(folk(v.ps));
  if (pls().length <= 8) return go(pls());
  let sel = []; const ask = () => stage(g, `<div class="bigt">Who is playing?</div><p class="say">Up to eight people. Everyone else can cheer.</p>${faces(pls(), "t", (p) => sel.includes(p.id))}<button class="btn primary big wbtn" data-p="go" ${sel.length < 2 ? "disabled" : ""}>Start</button>`, { t(id) { sel = sel.includes(id) ? sel.filter((v) => v !== id) : [...sel, id].slice(-8); ask(); }, go: () => go(sel.map(byId)) }); ask();
}
PG.snakes = { name: "Snakes and Ladders", line: "One roll from glory. Or a snake.", min: 2, how: ["Put the device in the middle. Tap Roll when it is your go.", "Ladders carry you up. Snakes slide you down.", "Roll a six or land on a star and you go again. First to square 64 wins."], play: (v) => boardSolo("snakes", (w) => `${joinN(w)} gets home first`, v) };
PG.tycoon = { name: "Mtaa Money", line: "Own the street. Charge your cousins.", min: 2, how: ["Roll, move and buy the shops you land on. Anyone who lands on yours pays you rent.", "Own both shops of a colour and the rent goes up. Land on your own shop to make it bigger.", "Land on somebody else's? Pay the rent, then <b>take it over</b> for double. Ten rounds. Richest wins."], play: (v) => boardSolo("tycoon", (w) => `${joinN(w)} ${w.length > 1 ? "own" : "owns"} the whole street`, v) };

PG.tally = {
  name: "Scoreboard", line: "Keep score for any game you like.", min: 2, pick: [["", "By person"], ["team", "By team"]],
  how: ["Cards, football in the garden, charades, anything. Prop the device up where everyone can see it.", "Tap the buttons to add points. The leader jumps to the top.", "Finish the game to add it to the party scores."],
  play(v) {
    if (v && !v.byTeam) for (const p of pls()) if (!(p.id in v.s.pts)) { v.s.pts[p.id] = 0; v.s.order.push(p.id); }
    const byTeam = v ? v.byTeam : !!(PG.tally.opt === "team" && team(0).length && team(1).length), s = v?.s || Boards.tally.make(byTeam ? ["0", "1"] : pls().map((p) => p.id));
    const x = byTeam ? { name: (t) => tname(t), c: (t) => (+t ? 3 : 0) } : { name: (id) => byId(id)?.n || "?", c: (id) => byId(id)?.c || 0 }; Object.assign(x, { edit: true, add: (p, n) => `<button data-p="add" data-x="${p}:${n}" aria-label="${n > 0 ? "Add" : "Take"} ${Math.abs(n)}">${n > 0 ? "+" : ""}${n}</button>` });
    const draw = () => (keep("tally", { s, byTeam }), stage("tally", `<div class="sheetb">${tallyRows(s, x)}</div><div class="row wbtn"><button class="btn grow" data-p="undo">Undo</button><button class="btn primary grow" data-p="end">Finish</button></div>`, {
      add(v) { const [id, n] = v.split(":"); Boards.tally.act(s, id, { a: "add", id, n: +n }); +n > 0 ? Snd.ding() : Snd.no(); draw(); }, undo() { Boards.tally.act(s, "", { a: "undo", id: s.order[0] }); draw(); },
      end() { byTeam ? finishTeams("tally", [s.pts[0], s.pts[1]]) : finish("tally", leaders(s.pts).length ? `${joinN(leaders(s.pts))} ${leaders(s.pts).length > 1 ? "share it" : "wins it"}` : "Nobody scored", places(s.pts)); },
    }));
    draw();
  },
};

// ---------- Sling Puck: pull back, let go, and get every disc through the gap ----------
const SPW = 600, SPH = 1000, SPR = 34, SPG = 62; // table size, disc radius, half the width of the gap
function spStep(d, dt) {
  for (const p of d) {
    if (p.held != null) continue; p.x += p.vx * dt; p.y += p.vy * dt; const f = Math.exp(-1.15 * dt); p.vx *= f; p.vy *= f; if (Math.hypot(p.vx, p.vy) < 9) p.vx = p.vy = 0;
    if (p.x < SPR) { p.x = SPR; p.vx = Math.abs(p.vx) * 0.85; } if (p.x > SPW - SPR) { p.x = SPW - SPR; p.vx = -Math.abs(p.vx) * 0.85; }
    if (p.y < SPR) { p.y = SPR; p.vy = Math.abs(p.vy) * 0.85; } if (p.y > SPH - SPR) { p.y = SPH - SPR; p.vy = -Math.abs(p.vy) * 0.85; }
    // The wall has round ends, so discs glance off the edges of the gap.
    const mid = SPH / 2, wall = 11, near = p.x < SPW / 2 - SPG ? p.x : p.x > SPW / 2 + SPG ? p.x : p.x < SPW / 2 ? SPW / 2 - SPG : SPW / 2 + SPG, dx = p.x - near, dy = p.y - mid, L = Math.hypot(dx, dy), min = SPR + wall;
    if (L < min) { const nx = L ? dx / L : 0, ny = L ? dy / L : p.home ? 1 : -1; p.x = near + nx * min; p.y = mid + ny * min; const v = p.vx * nx + p.vy * ny; if (v < 0) { p.vx -= 1.8 * v * nx; p.vy -= 1.8 * v * ny; } }
  }
  for (let i = 0; i < d.length; i++) for (let j = i + 1; j < d.length; j++) {
    const a = d[i], b = d[j], dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 0.01; if (L >= SPR * 2) continue; const nx = dx / L, ny = dy / L, o = SPR * 2 - L, fa = a.held != null ? 0 : b.held != null ? 1 : 0.5;
    a.x -= nx * o * fa; a.y -= ny * o * fa; b.x += nx * o * (1 - fa); b.y += ny * o * (1 - fa); const v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (v < 0) { a.vx += v * nx * 0.95; a.vy += v * ny * 0.95; b.vx -= v * nx * 0.95; b.vy -= v * ny * 0.95; }
  }
}
const CLICKY = matchMedia("(hover:hover) and (pointer:fine)").matches; // a mouse or touchpad
const spSide = (p) => (p.y > SPH / 2 ? 1 : 0); // 0 is the far end, 1 is the near end
PG.puck = {
  name: "Sling Puck", line: "Fling every disc to their side.", min: 2,
  how: ["Lay the device flat between two people, one at each end.", "Pull a disc back, let go, and shoot it through the gap in the wall. No taking turns!", "Clear every disc off your side to win. The winner stays on for the next challenger."],
  play(v) {
    const line = v ? folk(v.line) : PT.solo ? [...pls()].reverse() : mix(pls()), wins = v?.wins || Object.fromEntries(line.map((p) => [p.id, 0])), total = pls().length === 2 ? 3 : Math.min(8, pls().length - 1 + (pls().length < 4 ? 1 : 0)); let n = v?.n || 0, a = v ? byId(v.a) : line.shift(), b = v ? byId(v.b) : line.shift(), left = v?.d; // left = a table that was abandoned halfway
    if (v) { // the queue closes up around anyone who left, and newcomers join the back
      for (const p of pls()) if (![...line, a, b].includes(p)) { line.push(p); wins[p.id] ||= 0; }
      line.splice(0, 99, ...here(line)); if (a.away && line.length) { a = line.shift(); left = null; } if (b.away && line.length) { b = line.shift(); left = null; }
    }
    const mem = (d) => keep("puck", { line: ids(line), wins, n, a: a.id, b: b.id, d }), end = () => { const t = leaders(wins); finish("puck", `${joinN(t)} ${t.length > 1 ? "rule" : "rules"} the table`, places(wins)); };
    const intro = () => stage("puck", `<p class="say">Match ${n + 1} of ${total}</p><div class="vs"><div>${pface(a, "xl")}${esc(a.n)}</div><div class="huge">VS</div><div>${pface(b, "xl")}${esc(b.n)}</div></div><p class="say">${PT.solo ? "Your end is the bottom. First to two." : "Sit at opposite ends of the device."}</p>${CLICKY ? '<p class="say">Click a disc, point where it should go, click again to fire.</p>' : ""}<button class="btn primary big wbtn" data-p="go">Ready</button>`, { go: () => count3("puck", match) });
    const won = (w, l) => { wins[w.id]++; n++; if (PT.solo && wins[w.id] === 2) return end(); if (n < total && line.length) { line.push(l); a = w; b = line.shift(); } mem(); Snd.fanfare(); Pop.party(); const next = () => (n >= total ? end() : intro()); stage("puck", `<div class="trophy">${pface(w, "xl")}</div><div class="huge">${esc(w.n)}!</div><button class="btn primary big wbtn" data-p="go">${n >= total ? "Final result" : "Next match"}</button>`, { go: next }); };
    const match = () => {
      const d = left?.map((p) => ({ ...p, vx: 0, vy: 0, held: null })) || [0, 1].flatMap((h) => Array.from({ length: 5 }, (_, i) => ({ home: h, x: 100 + i * 100, y: h ? SPH - 130 - (i % 2) * 80 : 130 + (i % 2) * 80, vx: 0, vy: 0, held: null }))); let last = performance.now(), dead = false, clear = 0; left = null;
      stage("puck", `<div class="tablebox"><canvas class="table" width="${SPW}" height="${SPH}"></canvas></div>`, {}, { raw: true, cls: "pucky" }); every(1000, () => mem(d.map((p) => ({ home: p.home, x: Math.round(p.x), y: Math.round(p.y) })))); onStop(() => (dead = true));
      const c = $("canvas.table"), x = c.getContext("2d"), hands = {}, at = (e) => { const r = c.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * SPW, ((e.clientY - r.top) / r.height) * SPH]; };
      // With a mouse or touchpad, holding and dragging is hard work: click a disc, point at the target, click again. Dragging works too.
      const fling = (id) => { const h = hands[id]; delete hands[id]; h.p.held = null; if (Math.hypot(h.dx || 0, h.dy || 0) > 8) { h.p.vx = -h.dx * 13; h.p.vy = -h.dy * 13; Snd.pop(); buzz(12); } };
      const point = (h, px, py) => { const ux = px - h.p.x, uy = py - h.p.y, L = Math.hypot(ux, uy); if (L > SPR) { h.dx = (-ux / L) * 120; h.dy = (-uy / L) * 120; } else h.dx = h.dy = 0; };
      c.onpointerdown = (e) => { e.preventDefault(); const [px, py] = at(e), old = hands[e.pointerId];
        if (old?.aim) { point(old, px, py); const other = d.some((p) => p !== old.p && p.held == null && spSide(p) === spSide(old.p) && Math.hypot(p.x - px, p.y - py) < SPR); if (!other) return fling(e.pointerId); old.p.held = null; delete hands[e.pointerId]; } // clicking another disc picks that one instead
        if (PT.solo && py < SPH / 2) return; const near = d.filter((p) => p.held == null && spSide(p) === (py > SPH / 2 ? 1 : 0)).sort((p, q) => Math.hypot(p.x - px, p.y - py) - Math.hypot(q.x - px, q.y - py))[0]; if (!near || Math.hypot(near.x - px, near.y - py) > 80) return; c.setPointerCapture?.(e.pointerId); near.held = e.pointerId; near.vx = near.vy = 0; hands[e.pointerId] = { p: near, ox: near.x, oy: near.y, px, py }; };
      c.onpointermove = (e) => { const h = hands[e.pointerId]; if (!h) return; const [px, py] = at(e); if (h.aim) return point(h, px, py); let dx = px - h.px, dy = py - h.py; const L = Math.hypot(dx, dy), k = L > 130 ? 130 / L : 1, top = h.p.home0 ?? spSide({ y: h.oy }); h.p.x = Math.max(SPR, Math.min(SPW - SPR, h.ox + dx * k)); h.p.y = top ? Math.max(SPH / 2 + 60, Math.min(SPH - SPR, h.oy + dy * k)) : Math.min(SPH / 2 - 60, Math.max(SPR, h.oy + dy * k)); h.dx = dx * k; h.dy = dy * k; };
      c.onpointerup = c.onpointercancel = (e) => { const h = hands[e.pointerId]; if (!h || h.aim) return; if (e.type === "pointerup" && e.pointerType === "mouse" && Math.hypot(h.dx || 0, h.dy || 0) < 16) { h.aim = true; h.p.x = h.ox; h.p.y = h.oy; h.dx = h.dy = 0; return Snd.pop(); } fling(e.pointerId); };
      // The computer pulls a disc back where you can see it, then lets go.
      const shoot = () => {
        const k = Bots.sling(d, PT.lv, SPW, SPH, SPR); after(Bots.slingGap(PT.lv), shoot); if (!k || hands.cpu) return;
        const p = d[k.i], t0 = pnow(), h = (hands.cpu = { p, ox: p.x, oy: p.y, dx: 0, dy: 0 }); p.held = "cpu"; p.vx = p.vy = 0;
        const stop = every(16, () => { const t = Math.min(1, (pnow() - t0) / 260); h.dx = k.dx * t; h.dy = k.dy * t; p.x = Math.max(SPR, Math.min(SPW - SPR, h.ox + h.dx)); p.y = Math.min(SPH / 2 - 60, Math.max(SPR, h.oy + h.dy)); if (t < 1) return; stop(); delete hands.cpu; p.held = null; p.vx = -k.dx * 13; p.vy = -k.dy * 13; Snd.pop(); });
      };
      if (a.bot) after(Bots.slingGap(PT.lv) + 500, shoot);
      const loop = (now) => {
        if (dead) return; let dt = Math.min(0.05, (now - last) / 1000); last = now; for (; dt > 0; dt -= 0.004) spStep(d, Math.min(dt, 0.004));
        const wd = THEMES[theme].bits; x.fillStyle = "#E9B872"; x.fillRect(0, 0, SPW, SPH); x.fillStyle = "rgba(120,60,10,.12)"; for (let i = 0; i < 6; i++) x.fillRect(i * 100 + 46, 0, 6, SPH);
        x.fillStyle = COLORS[a.c] + "55"; x.fillRect(0, 0, SPW, SPH / 2); x.fillStyle = COLORS[b.c] + "55"; x.fillRect(0, SPH / 2, SPW, SPH / 2);
        x.strokeStyle = "#5B3416"; x.lineWidth = 22; x.lineCap = "round"; x.beginPath(); x.moveTo(0, SPH / 2); x.lineTo(SPW / 2 - SPG, SPH / 2); x.moveTo(SPW / 2 + SPG, SPH / 2); x.lineTo(SPW, SPH / 2); x.stroke();
        for (const h of Object.values(hands)) { x.strokeStyle = "rgba(255,255,255,.9)"; x.lineWidth = 7; x.setLineDash([4, 16]); x.beginPath(); x.moveTo(h.p.x, h.p.y); x.lineTo(h.p.x - (h.dx || 0) * 2, h.p.y - (h.dy || 0) * 2); x.stroke(); x.setLineDash([]); }
        for (const h of Object.values(hands)) if (h.aim) { x.fillStyle = "rgba(255,255,255,.55)"; x.beginPath(); x.arc(h.p.x, h.p.y, SPR + 12, 0, 7); x.fill(); }
        for (const p of d) { x.fillStyle = "rgba(60,30,0,.3)"; x.beginPath(); x.arc(p.x + 3, p.y + 6, SPR, 0, 7); x.fill(); x.fillStyle = p.home ? wd[0] : wd[1]; x.beginPath(); x.arc(p.x, p.y, SPR, 0, 7); x.fill(); x.strokeStyle = "#fff"; x.lineWidth = 5; x.beginPath(); x.arc(p.x, p.y, SPR - 10, 0, 7); x.stroke(); }
        const cnt = [0, 1].map((h) => d.filter((p) => spSide(p) === h).length); x.font = "400 60px 'Lilita One',sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "rgba(34,27,69,.35)"; x.fillText(cnt[1], SPW / 2, SPH - 300); x.save(); x.translate(SPW / 2, 300); x.rotate(Math.PI); x.fillText(cnt[0], 0, 0); x.restore();
        const e = cnt[0] === 0 ? a : cnt[1] === 0 ? b : null; clear = e && !Object.values(hands).some((h) => !h.aim) ? clear + 1 : 0; if (clear > 8) { dead = true; return won(e, e === a ? b : a); }
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    };
    mem(left); n >= total ? end() : intro();
  },
};
