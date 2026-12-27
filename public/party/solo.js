// Just me: one person against the computer. It borrows the one-device games by swapping PT for a separate little
// party of one person and some robots, so family players, scores and paused games are never touched.
// The thinking is in games/bots.js. To add a game: put it in SOLO, and make its play() ask Bots what p.bot players do.
let SL = (() => { try { return JSON.parse(ls.get("solo")) || {}; } catch { return {}; } })();
SL = { lv: 1, many: 1, rec: {}, ...SL };
const famPT = PT, soSave = () => ls.set("solo", JSON.stringify(SL)), LEVELS = ["Easy", "Normal", "Hard"], BOTNAMES = ["Beep", "Bolt", "Gizmo"];
function soEnter(n = 1, lv = SL.lv) {
  ROBOTS.clear(); const me = (SL.name || name || "Player").slice(0, 14), names = BOTNAMES.map((b) => (b.toLowerCase() === me.toLowerCase() ? b + " Bot" : b)).slice(0, n);
  names.forEach((b) => ROBOTS.add(b));
  PT = { solo: true, lv, players: [{ id: "me", n: me, c: 1, t: 0, s: 0 }, ...names.map((b, i) => ({ id: "b" + i, n: b, c: [4, 6, 2][i], t: 1, s: 0, bot: true }))] };
}
function soLeave() { if (PT.solo) { PT = famPT; ROBOTS.clear(); ptNow = null; } }
// Which kind of game was going on last, when somebody opens the app again.
const soNewer = () => { const at = (k) => { try { const g = JSON.parse(ls.get(k)); return g && PG[g.k] && Date.now() - g.at < 12 * 3600e3 ? g.at : 0; } catch { return 0; } }; return at("sgame") > at("game"); };

// luck: what to say where being clever hardly helps, so the level makes little difference. many: up to three computers can play. how: rules that read differently when you are alone.
const SOLO = {
  four: {}, dama: {}, puck: { how: ["Your end is the bottom. Pull a disc back, let go, and shoot it through the gap in the wall.", "No taking turns. The computer is shooting at the same time.", "Clear every disc off your side to win a match. First to two matches."] }, pairs: {}, brain: {},
  get rush() { return { many: true, how: [`Tap the big pad as fast as you can to move your ${RACER[theme][1]}.`, "When the light goes red, stop! Every tap on red drags you back.", "First one home wins."] }; },
  get snap() { return { many: true, how: [`Pictures flash past. Slap the pad only when you see ${SNAPS[theme][1]} ${SNAPS[theme][0]}`, "First slap scores. Fall for a fake and you lose a point.", "First to 5 wins."] }; },
  panic: { how: ["It shouts orders: <b>tap</b>, <b>swipe left</b>, <b>hold</b>, <b>don't touch</b>. Do each one before the bar runs out.", "One mistake and you are out. Then the computer has to survive the same round.", "From round 3 it says <b>OPPOSITE</b>: swipe the other way. Every round is faster."] },
  snakes: { many: true, luck: "All luck. The level makes no difference.", how: ["Tap Roll when it is your go.", "Ladders carry you up. Snakes slide you down.", "Roll a six or land on a star and you go again. First to square 64 wins."] }, tycoon: { many: true, line: "Own the street. Charge the robots.", luck: "Mostly luck. Hard plays the same as Normal." },
  wires: { many: true, luck: "All luck. The level makes no difference.", how: ["One wire is live. Nobody knows which, not even the computer.", "On your turn you have <b>8 seconds</b> to cut one wire. Too slow, and the bomb picks for you.", "Hit the live one and you are out. Outlast everybody to win."] },
  chimney: { how: ["Tap anywhere to drop a present from your sleigh, the big one on top.", "Every chimney scores. A smoking one scores double. A miss costs you one.", "The little sleigh is the computer. Twenty seconds, most points wins."] },
  midnight: { many: true, how: ["The countdown starts, then vanishes. Keep counting in your head.", "Slap the pad exactly at midnight. Closest wins the round.", "Five rounds."] },
  candles: { how: ["Hold the device in front of your face and blow at the candles.", "The trick ones light themselves again. No microphone? Tap them instead.", "The computer has its own cake. Get yours dark first."] },
};
const SOSHELF = [["Head to head", ["four", "dama", "puck", "pairs", "brain"]], ["Race the computer", ["rush", "snap", "panic"]], ["Luck and nerve", ["tycoon", "snakes", "wires"]]];
const recOf = (k) => (SL.rec[k] ||= { w: 0, l: 0, d: 0, st: 0 });
const soTile = (k) => { const r = SL.rec[k], n = r ? r.w + r.l + r.d : 0; return `<button class="tile" style="--gc:${GC[k]}" data-p="open" data-x="${k}">${ico(k)}<span><b>${PG[k].name}</b><small>${n ? `Won ${r.w} of ${n}` : PG[k].line}</small></span></button>`; };

function soHome() {
  Ear.shut(); onK = queued = null; soEnter(); ptNow = soHome;
  const g = ptSaved(), all = Object.values(SL.rec), w = all.reduce((n, r) => n + r.w, 0), l = all.reduce((n, r) => n + r.l, 0), own = Object.keys(SOLO).filter(special);
  paint("wide", `<header><span class="brand">Just me</span>${iconBtns(["out", "Home"])}</header><main>
  ${g ? `<button class="btn primary big" data-p="resume">Carry on with ${esc(PG[g.k].name)}</button>` : ""}
  <div class="sobar"><div class="vs3">${ava(PT.players[0].n, 1, "l")}<b>${w}</b><span>vs</span><b>${l}</b>${ava(PT.players[1].n, 4, "l")}</div><input id="sn" maxlength="14" value="${esc(SL.name || name)}" placeholder="Your name" aria-label="Your name" autocomplete="off" enterkeyhint="done"></div>
  <div><p class="lbl">How good is the computer?</p><div class="themes" role="group" aria-label="How good is the computer?">${LEVELS.map((t, i) => `<button class="chip ${SL.lv === i ? "on" : ""}" aria-pressed="${SL.lv === i}" data-p="lv" data-x="${i}">${t}</button>`).join("")}</div></div>
  ${[...(own.length ? [[theme === "bday" ? "Only at birthdays" : "Only at " + THEMES[theme].name, own]] : []), ...SOSHELF].map(([t, ks]) => `<h2 class="sec">${t}</h2><div class="shelf">${ks.map(soTile).join("")}</div>`).join("")}</main>`, {
    lv(i) { SL.lv = +i; for (const r of all) r.st = 0; soSave(); soEnter(); document.querySelectorAll('[data-p="lv"]').forEach((b) => { b.classList.toggle("on", b.dataset.x === i); b.setAttribute("aria-pressed", b.dataset.x === i); }); },
    resume() { const s = ptSaved(); if (!s) return soHome(); soEnter(s.bots, s.lv); if (s.th !== theme) setTheme(s.th); carryOn(); },
  });
  $("#sn").onchange = (e) => { SL.name = e.target.value.trim(); soSave(); soEnter(); $(".vs3 .av").outerHTML = ava(PT.players[0].n, 1, "l"); };
}
function soIntro(k) {
  const g = PG[k], o = SOLO[k]; onK = k; soEnter(o.many ? SL.many : 1);
  stage(k, `<div class="heroart wob">${ico(k)}</div><div class="bigt">${o.line || g.line}</div><ol class="steps">${(o.how || g.how).map((x) => `<li>${x}</li>`).join("")}</ol>
  ${o.many ? `<div class="plist">${[1, 2, 3].map((n) => `<button class="chip ${SL.many === n ? "on" : ""}" data-p="many" data-x="${n}">${n} ${n > 1 ? "computers" : "computer"}</button>`).join("")}</div>` : ""}
  <button class="btn primary big wbtn" data-p="go">Let's play</button><p class="say">${o.luck || "Computer: " + LEVELS[SL.lv]}</p><button class="btn ghost" data-p="shelf">Pick something else</button>`, {
    go: () => g.play(), shelf: soHome, quit: soHome, // a game that was paused earlier stays paused until a new one starts
    many(n) { SL.many = +n; soSave(); soEnter(+n); document.querySelectorAll('[data-p="many"]').forEach((b) => b.classList.toggle("on", b.dataset.x === n)); },
  }, { bare: true });
}
function soPause() {
  const g = ptSaved(); if (!g) return soHome(); ptNow = soPause;
  paint("wide", `<header><span class="brand">Paused</span>${iconBtns(["resume", "Back to the game"])}</header><main><button class="btn primary big" data-p="resume">Back to ${esc(PG[g.k].name)}</button>
  <div class="howto"><h3>${ico(g.k)} How to play</h3><ol>${(SOLO[g.k].how || PG[g.k].how).map((x) => `<li>${x}</li>`).join("")}</ol></div><button class="btn" data-p="later">Save it and pick another game</button></main>`, { resume: carryOn, later: soHome });
}
// Every game ends up here through finish(). Whoever has the most points won it.
function soEnd(k, pts, rows) {
  const mine = pts.me || 0, top = Math.max(0, ...PT.players.filter((p) => p.bot).map((p) => pts[p.id] || 0)), how = mine > top ? 1 : mine === top ? 0 : -1, r = recOf(k), lv = PT.lv;
  r[how > 0 ? "w" : how ? "l" : "d"]++; r.st = how ? (Math.sign(r.st) === how ? r.st + how : how) : 0; soSave(); drop(); onK = null;
  const w = how > 0 ? PT.players[0] : PT.players.find((p) => p.bot && (pts[p.id] || 0) === top), to = SOLO[k].luck ? -1 : r.st >= 3 && lv < 2 ? lv + 1 : r.st <= -3 && lv > 0 ? lv - 1 : -1;
  stage(k, `<div class="${how > 0 ? "trophy" : "wob"}">${how ? pface(w, "xl") : ico("cup")}</div><div class="huge">${how > 0 ? "You win!" : how ? `${esc(w.n)} wins` : "A draw!"}</div>
  ${rows ? `<div class="plist">${rows.map(([p, t]) => chipP(p, `<em>${t}</em>`)).join("")}</div>` : ""}
  <p class="say">${r.st > 1 ? `${r.st} in a row! ` : ""}${r.w} won, ${r.l} lost${r.d ? `, ${r.d} drawn` : ""}.</p>
  <button class="btn primary big wbtn" data-p="again">${how < 0 ? "Rematch" : "Play again"}</button>${to >= 0 ? `<button class="btn wbtn" data-p="step">Try it on ${LEVELS[to]}</button>` : ""}<button class="btn ghost" data-p="shelf">Another game</button>`, {
    again: () => PG[k].play(), step() { SL.lv = to; r.st = 0; soSave(); soEnter(PT.players.length - 1); PG[k].play(); },
  }, { bare: true });
  if (how > 0) { Snd.fanfare(); Pop.party(); after(1500, () => Pop.party()); } else how ? Snd.no() : Snd.ding();
}
const seats = (now, a, b) => `<div class="seats">${[0, 1].map((i) => { const p = PT.players[i]; return `<div class="seat ${now === i ? "now" : ""}">${pface(p)}<b>${esc(p.n)}</b><em>${[a, b][i] ?? ""}</em></div>`; }).join("")}</div>`;
const starts = (k) => { const r = recOf(k); return (r.w + r.l + r.d) % 2; }; // take turns at going first: 0 is you, 1 is the computer
const won2 = (k, i) => finish(k, "", i < 0 ? { me: 1, b0: 1 } : { [i ? "b0" : "me"]: 3 });

// ---------- Four in a Row ----------
PG.four = {
  alone: true, name: "Four in a Row", line: "Drop, block, gloat.", min: 2,
  how: ["Tap a column to drop your disc. It falls to the lowest empty space.", "Get four in a line: across, up and down, or diagonal.", "Watch what the computer is building. You take turns at going first."],
  play(v) {
    const b = v?.b || Bots.four.make(); let t = v ? v.t : starts("four"), busy = false;
    const draw = (last = -1, line = []) => stage("four", `${seats(line.length ? -1 : t)}<div class="four">${[0, 1, 2, 3, 4, 5, 6].map((c) => `<button data-p="c" data-x="${c}" aria-label="Column ${c + 1}">${[0, 1, 2, 3, 4, 5].map((r) => { const i = r * 7 + c, who = b[i]; return `<span>${who ? `<i class="${i === last ? "fall" : ""} ${line.includes(i) ? "win" : ""}" style="--c:${COLORS[PT.players[who - 1].c]};--r:${r + 1}"></i>` : ""}</span>`; }).join("")}</button>`).join("")}</div>`, { hush: true, c: (c) => { if (!busy && t === 0 && !b[c]) put(+c); } });
    const put = (c) => {
      const i = Bots.four.drop(b, c); b[i] = t + 1; busy = true; const was = t, line = Bots.four.won(b, i), full = !b.includes(0); t = 1 - t; if (!line && !full) keep("four", { b, t });
      draw(i, line || []); after(260, () => Snd.pop()); buzz(15);
      if (line || full) return after(1500, () => won2("four", line ? was : -1));
      next();
    };
    const next = () => { busy = t === 1; if (busy) after(700, () => put(Bots.four.pick([...b], 2, PT.lv))); };
    keep("four", { b, t }); draw(); next();
  },
};

// ---------- Draughts ----------
PG.dama = {
  alone: true, name: "Draughts", line: "Jump them before they jump you.", min: 2,
  how: ["You play from the bottom. Tap a piece, then tap where it goes: one step diagonally, forwards.", "Jump over a piece to take it, and keep jumping if you can. If you can take, you <b>have to</b>.", "Reach the far side for a king, which also moves backwards. Take everything, or leave them no move, to win."],
  play(v) {
    let b = v?.b || Bots.draughts.make(), t = v ? v.t : starts("dama"), quiet = v?.quiet || 0, sel = [], ms = [], busy = false;
    const xy = (i) => `left:${(i & 7) * 12.5}%;top:${(i >> 3) * 12.5}%`, el = (i) => $(`.men [data-m="${i}"]`), left = (s) => b.filter((x) => x * s > 0).length;
    const mem = () => keep("dama", { b, t, quiet });
    const draw = () => {
      stage("dama", `${seats(t, left(1), left(-1))}<div class="dama">${b.map((_, i) => `<button class="${((i >> 3) + (i & 7)) % 2 ? "dk" : ""}" data-p="sq" data-x="${i}" aria-label="Row ${(i >> 3) + 1}, column ${(i & 7) + 1}${b[i] ? (b[i] > 0 ? ", your " : ", their ") + (Math.abs(b[i]) === 2 ? "king" : "piece") : ""}"></button>`).join("")}<div class="men">${b.map((x, i) => (x ? `<i data-m="${i}" class="${Math.abs(x) === 2 ? "king" : ""}" style="--c:${COLORS[PT.players[x > 0 ? 0 : 1].c]};${xy(i)}"></i>` : "")).join("")}</div></div><p class="say" id="dsay" aria-live="polite"></p>`, { hush: true, sq: (i) => tap(+i) });
    };
    const marks = () => {
      const fit = ms.filter((m) => sel.every((s, n) => m.path[n] === s)), go = sel.length ? fit.map((m) => m.path[sel.length]) : [], can = ms.map((m) => m.path[0]);
      document.querySelectorAll(".dama button").forEach((e, i) => { e.classList.toggle("can", !busy && can.includes(i) && sel.length < 2); e.classList.toggle("on", sel[0] === i); e.classList.toggle("to", !busy && go.includes(i)); });
      return fit;
    };
    // Moves the piece one hop at a time, taking pieces as it goes.
    const hop = (from, to, cap, then) => { const e = el(from); if (e) { e.style.cssText += ";" + xy(to); e.dataset.m = to; e.classList.add("up"); } Snd.tap(); after(270, () => { e?.classList.remove("up"); if (cap != null) { el(cap)?.remove(); Snd.hit(); buzz(25); } then(); }); };
    const settle = (m) => {
      const man = Math.abs(b[m.path[0]]) === 1, n = Bots.draughts.play(b, m), crowned = man && Math.abs(n[m.path.at(-1)]) === 2; quiet = man || m.cap.length ? 0 : quiet + 1; b = n; t = 1 - t; sel = []; mem(); if (crowned) Snd.ding(); turn();
    };
    const tap = (i) => {
      if (busy || t) return;
      if (sel.length < 2 && ms.some((m) => m.path[0] === i)) { sel = [i]; Snd.pop(); return marks(); }
      if (!sel.length) { if (b[i] > 0) { Snd.no(); if (ms[0]?.cap.length) toast("You can take a piece, so you have to"); } return; }
      const fit = ms.filter((m) => sel.every((s, n) => m.path[n] === s) && m.path[sel.length] === i); if (!fit.length) return;
      const from = sel.at(-1), cap = fit[0].cap[sel.length - 1]; sel.push(i); busy = true; marks();
      hop(from, i, cap, () => { busy = false; const done = fit.find((m) => m.path.length === sel.length); done ? settle(done) : marks(); });
    };
    const turn = () => {
      draw(); ms = Bots.draughts.moves(b, t ? -1 : 1); busy = !!t;
      if (!ms.length) return after(900, () => won2("dama", 1 - t)); if (quiet >= 40) { toast("Twenty moves each and nothing taken"); return after(900, () => won2("dama", -1)); }
      marks(); const say = $("#dsay"); say.textContent = t ? `${PT.players[1].n} is thinking...` : ms[0].cap.length ? "You have to take!" : "Your go";
      if (t) after(550, () => { const m = Bots.draughts.pick(b, -1, PT.lv); let n = 0; const go = () => (n + 1 < m.path.length ? hop(m.path[n], m.path[++n], m.cap[n - 1], go) : settle(m)); go(); });
    };
    mem(); turn();
  },
};

// ---------- Pairs ----------
const PAIRS = { xmas: [..."🎅🎄⛄🦌🎁🔔⭐🍪🧦🕯️🧣🤶".matchAll(/\p{Extended_Pictographic}\uFE0F?/gu)].map(String), ny: [..."🎆🎇🥳🎉🎊🕛🪩🎈🌙📅🥂🎺".matchAll(/\p{Extended_Pictographic}\uFE0F?/gu)].map(String), bday: [..."🎂🧁🎈🎁🍭🍦🎉🍩🤡🍿🎵👑".matchAll(/\p{Extended_Pictographic}\uFE0F?/gu)].map(String), any: [..."🦁🐘🦒🦓🐊🦩🐒🦏🐢🦋🐝🐍".matchAll(/\p{Extended_Pictographic}\uFE0F?/gu)].map(String) };
PG.pairs = {
  alone: true, name: "Total Recall", line: "Two the same. Where was it?", min: 2,
  how: ["Turn over two cards. If they match you keep them, and go again.", "If not, they turn back and it is the computer's go. Remember what you both saw!", "Most pairs out of ten wins."],
  play(v) {
    const b = v?.b || mix([...mix(PAIRS[theme]).slice(0, 10)].flatMap((e) => [e, e])), got = v?.got || Array(20).fill(0), know = v?.know || {}; let t = v ? v.t : starts("pairs"), up = [], busy = false; // got: 1 yours, 2 theirs
    const n = (w) => got.filter((x) => x === w).length / 2, down = () => got.flatMap((x, i) => (x ? [] : [i]));
    const draw = () => stage("pairs", `${seats(t, n(1), n(2))}<div class="pgrid recall">${b.map((e, i) => `<button class="pc ${got[i] || up.includes(i) ? "up" : ""}" ${got[i] ? `style="background:${COLORS[PT.players[got[i] - 1].c]}"` : ""} data-p="f" data-x="${i}" ${got[i] ? "disabled" : ""} aria-label="Card ${i + 1}${got[i] || up.includes(i) ? ", " + e : ""}">${got[i] || up.includes(i) ? e : ""}</button>`).join("")}</div>`, { hush: true, f: (i) => { if (!busy && !t && !up.includes(+i)) flip(+i); } });
    const flip = (i) => {
      up.push(i); Bots.pairs.see(know, i, b[i], PT.lv); Snd.pop(); draw(); if (up.length < 2) return; busy = true;
      const same = b[up[0]] === b[up[1]]; if (same) for (const k of up) { got[k] = t + 1; delete know[k]; } else { Bots.pairs.fade(know, PT.lv); }
      const pair = up; up = []; const nt = same ? t : 1 - t; if (down().length) keep("pairs", { b, got, know, t: nt }); up = pair;
      after(same ? 500 : 1100, () => { if (same) { Snd.ding(); Pop.burst(30); } up = []; t = nt; if (!down().length) return end(); turn(); });
    };
    const end = () => { draw(); after(700, () => finish("pairs", "", { me: n(1), b0: n(2) }, [[PT.players[0], n(1) + " pairs"], [PT.players[1], n(2) + " pairs"]])); };
    const turn = () => { draw(); busy = !!t; if (t) after(800, () => { const i = Bots.pairs.first(know, down()); flip(i); after(850, () => flip(Bots.pairs.second(know, down(), i, b[i]))); }); };
    keep("pairs", { b, got, know, t }); turn();
  },
};

// ---------- Brain Duel ----------
const QUICKS = (() => { const o = { all: [] }; for (const q of BANK.quick) (o[q[5] || "all"] ||= []).push(q); return o; })();
PG.brain = {
  alone: true, name: "Brain Duel", line: "Know it. Before the robot does.", min: 2,
  how: ["Ten questions, four answers each, 12 seconds.", "The computer is answering at the same time. You can see when it locks in, but not what it chose.", "Right answer: 2 points. Right and first: 3 points."],
  play(v) {
    const s = v?.s || [0, 0]; let n = v?.n || 0;
    const ask = () => {
      if (n >= 10) return finish("brain", "", { me: s[0], b0: s[1] }, [0, 1].map((i) => [PT.players[i], s[i] + " points"]));
      keep("brain", { s, n }); const q = nextOf("qk", QUICKS), opts = mix(q.slice(1, 5)), bot = Bots.quiz(PT.lv), his = bot.ok ? q[1] : any(q.slice(2, 5)), t0 = pnow(); let mine = null, at = 0, locked = false, shown = false;
      stage("brain", `${TM}${seats(-1, s[0], s[1])}<p class="say">Question ${n + 1} of 10</p><div class="bigt">${esc(q[0])}</div><div class="four4">${opts.map((o, i) => `<button class="btn" data-p="a" data-x="${i}">${esc(o)}</button>`).join("")}</div><p class="say" id="bk2">${esc(PT.players[1].n)} is thinking...</p>`, { hush: true, a(i) { if (mine !== null || shown) return; mine = opts[i]; at = pnow() - t0; Snd.pop(); buzz(15); $(`[data-p="a"][data-x="${i}"]`).classList.add("pickd"); if (locked) show(); else after(Math.min(700, bot.ms - at), show); } });
      after(bot.ms, () => { locked = true; if (shown) return; Snd.tick(); $("#bk2").textContent = `${PT.players[1].n} has locked in!`; });
      clock(12, () => show(), { hot: 4 });
      const show = () => {
        if (shown) return; shown = true; const okM = mine === q[1], okB = his === q[1], first = mine !== null && at < bot.ms;
        if (okM) s[0] += first || !okB ? 3 : 2; if (okB) s[1] += !first || !okM ? 3 : 2; n++; keep("brain", { s, n });
        document.querySelectorAll('[data-p="a"]').forEach((b) => { const o = opts[b.dataset.x]; b.classList.add(o === q[1] ? "good" : o === mine ? "bad" : "dimd"); if (o === his) b.insertAdjacentHTML("beforeend", pface(PT.players[1])); if (o === mine) b.insertAdjacentHTML("beforeend", pface(PT.players[0])); });
        $(".seats").outerHTML = seats(-1, s[0], s[1]); $("#bk2").textContent = okM ? (first || !okB ? "Right, and first! +3" : "Right! +2") : mine === null ? "Out of time" : "Not this time"; okM ? (Snd.ding(), Pop.burst(40)) : Snd.no();
        $("#tm").style.visibility = "hidden"; after(okM ? 1700 : 2400, ask);
      };
    };
    ask();
  },
};
Object.assign(ART, {
  robot: `<path d="M32 4v10" stroke="${W}" stroke-width="4"/><circle cx="32" cy="6" r="5" fill="${R}"/><rect x="2" y="28" width="8" height="16" rx="3" fill="${Y}"/><rect x="54" y="28" width="8" height="16" rx="3" fill="${Y}"/><rect x="9" y="14" width="46" height="42" rx="11" fill="${W}"/><rect x="15" y="21" width="34" height="19" rx="8" fill="${K}"/><circle cx="24" cy="30" r="4.5" fill="#6FE0A6"/><circle cx="40" cy="30" r="4.5" fill="#6FE0A6"/><path d="M22 48h20" stroke="${R}" stroke-width="5" stroke-linecap="round" stroke-dasharray="3 6"/>`,
  four: `<rect x="4" y="8" width="56" height="50" rx="8" fill="${B}"/>${[0, 1, 2].flatMap((r) => [0, 1, 2, 3].map((c) => `<circle cx="${12.5 + c * 13}" cy="${18 + r * 15}" r="5.300" fill="${{ 8: Y, 5: Y, 2: Y, 9: R, 10: R, 6: R, 11: Y }[r * 4 + c] || K}"/>`)).join("")}`,
  dama: `<rect x="4" y="4" width="56" height="56" rx="6" fill="${W}"/><path d="M18 4h14v14H18zM46 4h14v14H46zM4 18h14v14H4zM32 18h14v14H32zM18 32h14v14H18zM46 32h14v14H46zM4 46h14v14H4zM32 46h14v14H32z" fill="#7A3E12"/><circle cx="25" cy="39" r="10" fill="${Y}"/><circle cx="25" cy="39" r="5.500" fill="none" stroke="${K}" stroke-width="2"/><circle cx="39" cy="25" r="10" fill="${R}"/><circle cx="39" cy="25" r="5.500" fill="none" stroke="${W}" stroke-width="2"/>`,
  pairs: `<rect x="5" y="10" width="26" height="36" rx="5" fill="${Y}" transform="rotate(-9 18 28)"/><rect x="33" y="16" width="26" height="36" rx="5" fill="${Y}" transform="rotate(9 46 34)"/><path d="M18 20l2.500 5.500 6 .7-4.400 4 1.200 6-5.300-3-5.300 3 1.200-6-4.400-4 6-.7zM46 26l2.500 5.500 6 .7-4.400 4 1.200 6-5.300-3-5.300 3 1.200-6-4.400-4 6-.7z" fill="${R}"/>`,
  brain: `<path d="M31 10q-7-7-13 0-10 0-9 10-7 6-1 14-1 11 9 12 6 9 14 3z" fill="#FF85B8"/><path d="M33 10q7-7 13 0 10 0 9 10 7 6 1 14 1 11-9 12-6 9-14 3z" fill="${B}"/><path d="M24 18q-6 1-5 7M17 34q6-2 8 4M40 18q6 1 5 7M47 34q-6-2-8 4" stroke="${K}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M35 14l-9 18h7l-4 17 12-22h-7l5-13z" fill="${Y}"/>`,
});
