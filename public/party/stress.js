// Under pressure: a clock, one simple rule, and everybody watching. Pass the Bomb is in arcade.js.

// Everyone still in. If only one is left because people stepped out, they win on the spot.
const stillIn = (k, v) => { const l = v ? here(folk(v.alive)) : k === "panic" ? seat() : mix(pls()); if (l.length > 1) return l; const w = l[0] || pls()[0]; finish(k, `${w.n} is the last one left!`, { [w.id]: 3 }); };
const lastOne = (k, w, second) => finish(k, `${w.n} is the last one left!`, { ...Object.fromEntries(second.map((p) => [p.id, 1])), [w.id]: 3 });

// ---------- Panic Button ----------
const WAYS = { l: ["SWIPE LEFT", "⬅️", "r"], r: ["SWIPE RIGHT", "➡️", "l"], u: ["SWIPE UP", "⬆️", "d"], d: ["SWIPE DOWN", "⬇️", "u"] };
const ORDERS = { tap: ["TAP", "👆"], two: ["TAP TWICE", "✌️"], hold: ["HOLD IT DOWN", "✊"], off: ["DON'T TOUCH", "🙅"], ...WAYS };
PG.panic = {
  name: "Panic Button", line: "Do what it says. Faster. FASTER.", min: 2,
  how: ["Take turns with the device. It shouts orders: <b>tap</b>, <b>swipe left</b>, <b>hold</b>, <b>don't touch</b>.", "Do each one before the bar runs out. One mistake and you are out.", "From round 3 it says <b>OPPOSITE</b>: swipe the other way. Every round is faster. Last one left wins."],
  play(v) {
    let alive = stillIn("panic", v), r = v?.r || 1; if (!alive) return;
    let q = v ? here(folk(v.q)) : [...alive], lost = v ? here(folk(v.lost)) : [];
    const turn = () => {
      keep("panic", { alive: ids(alive), q: ids(q), lost: ids(lost), r });
      if (!q.length) return tally();
      if (q[0].bot) return watch(q[0]);
      passTo("panic", q[0], r > 2 ? `Round ${r}. Watch out for OPPOSITE.` : `Round ${r}. Follow every order.`, () => count3("panic", run));
    };
    const safe = (p) => { q.shift(); keep("panic", { alive: ids(alive), q: ids(q), lost: ids(lost), r }); Snd.ding(); Pop.burst(40); stage("panic", `<div class="heroart">${ico("panic")}</div><div class="bigt">${esc(p.n)} survives!</div><button class="btn primary big wbtn" data-p="go">${q.length ? "Next up" : "See who is left"}</button>`, { go: turn }); if (PT.solo && q.length) after(1100, turn); };
    // The computer gets the same number of orders. They flash past so you are not left waiting.
    const watch = (p) => {
      const total = Math.min(10, 5 + r), f = Bots.crack(PT.lv, r, total); let n = 0;
      stage("panic", `${pface(p, "xl")}<div class="bigt">${esc(p.n)}'s turn</div><div class="huge" id="wo"></div><p class="say" id="wn"></p>`);
      const step = () => { if (n && n === f) return out(p, `Wrong move on order ${n} of ${total}.`); if (n >= total) return safe(p); n++; $("#wo").textContent = ORDERS[any(Object.keys(ORDERS))][1]; $("#wn").textContent = `${n} of ${total}`; Snd.tick(); after(330, step); };
      after(600, step);
    };
    const run = () => {
      const p = q[0], total = Math.min(10, 5 + r), win = Math.max(700, 2300 * 0.8 ** (r - 1)); let n = 0, was = "";
      const next = () => {
        if (n >= total) return safe(p);
        n++; let o; do o = any(Object.keys(ORDERS)); while (o === was); was = o;
        const flip = r > 2 && WAYS[o] && Math.random() < 0.45, want = flip ? WAYS[o][2] : o, ms = o === "off" ? Math.min(1300, win) : win + (o === "hold" ? 450 : o === "two" ? 200 : 0);
        stage("panic", `${TM}<div class="order ${o === "off" ? "off" : flip ? "flip" : ""}" id="od"><span class="bigemo">${flip ? "🔄" : ORDERS[o][1]}</span>${flip ? "<b>OPPOSITE OF</b>" : ""}<div class="huge">${ORDERS[o][0]}</div><small>${n} of ${total}</small></div>`, { hush: true }, { color: o === "off" ? "#3A3454" : any(["#B4232F", "#1A5FD0", "#7030BF", "#0F7049", "#AD4707"]) });
        Snd.tick(true);
        const el = $("#od"), bar = $("#tm i"), t0 = pnow(); let at = null, taps = 0, done = false;
        const good = () => { if (done) return; done = true; Snd.pop(); buzz(15); next(); }, bad = (why) => { if (done) return; done = true; out(p, why); };
        el.onpointerdown = (e) => { e.preventDefault(); if (want === "off") return bad("It said DON'T TOUCH."); try { el.setPointerCapture(e.pointerId); } catch {} at = { x: e.clientX, y: e.clientY, t: pnow() }; el.classList.add("dn"); };
        el.onpointercancel = () => { at = null; };
        el.onpointerup = (e) => {
          if (!at || done) return; const dx = e.clientX - at.x, dy = e.clientY - at.y; at = null; el.classList.remove("dn");
          const did = Math.max(Math.abs(dx), Math.abs(dy)) > 36 ? (Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? "l" : "r") : dy < 0 ? "u" : "d") : "tap";
          if (want === "hold") return bad(did === "tap" ? "You let go too soon." : "That was a swipe. It said HOLD.");
          if (want === "two" && did === "tap") { if (++taps === 2) good(); else Snd.tick(); return; }
          did === want ? good() : bad(flip ? `The opposite of ${WAYS[o][0].slice(6).toLowerCase()} is ${WAYS[want][0].slice(6).toLowerCase()}.` : `It said ${ORDERS[o][0]}.`);
        };
        every(30, () => { if (done) return; const left = 1 - (pnow() - t0) / ms; bar.style.width = Math.max(0, left) * 100 + "%"; if (want === "hold" && at && pnow() - at.t > 450) return good(); if (left <= 0) want === "off" ? good() : bad("Too slow!"); });
      };
      next();
    };
    const out = (p, why) => {
      q.shift(); lost.push(p); keep("panic", { alive: ids(alive), q: ids(q), lost: ids(lost), r });
      stage("panic", `<div class="bomb boom">${ico("boom")}</div><div class="huge">${esc(p.n)} cracked!</div><p class="say">${why}</p><button class="btn primary big wbtn" data-p="go">${q.length ? "Next up" : "See who is left"}</button>`, { go: turn }, { cls: "blast", color: "#8C1D08" });
      Snd.boom(); buzz(300); blast();
    };
    const tally = () => {
      const left = alive.filter((p) => !lost.includes(p));
      if (left.length === 1) return lastOne("panic", left[0], lost);
      const all = !left.length, safe = all ? alive : left, gone = lost;
      stage("panic", `<div class="bigt">${all ? "Everybody cracked!" : !gone.length ? "Nobody cracked!" : `${left.length} still in`}</div><p class="say">${all ? "So nobody is out. Go again, and it gets faster." : !gone.length ? "Fine. Faster, then." : `Out: ${esc(joinN(gone.map((p) => p.n)))}. The rest go faster.`}</p><div class="plist">${safe.map((p) => chipP(p)).join("")}</div><button class="btn primary big wbtn" data-p="go">Round ${r + 1}</button>`, { go() { alive = [...safe]; q = [...alive]; lost = []; r++; turn(); } });
      Snd.hit();
    };
    turn();
  },
};

// ---------- Cut the Wire ----------
const WIRES = [["Red", "#F0444F"], ["Blue", "#4DB8FF"], ["Yellow", "#FFC83D"], ["Green", "#2BC47A"], ["White", "#FFFFFF"], ["Pink", "#FF85B8"], ["Orange", "#FF8A3D"], ["Purple", "#B79BFF"]];
PG.wires = {
  name: "Cut the Wire", line: "One wire blows up. Which one?", min: 2,
  how: ["One wire is live. Nobody knows which.", "On your turn you have <b>8 seconds</b> to cut one wire. Too slow, and the bomb picks for you.", "Safe? Pass it on. Boom? You are out, and there is a new bomb. Last one left wins."],
  play(v) {
    let alive = stillIn("wires", v); if (!alive) return;
    let b = v?.b; // { n wires, live, cut: [] }
    let p = v && !byId(v.p).away ? byId(v.p) : alive[0];
    const mem = () => keep("wires", { alive: ids(alive), p: p.id, b });
    // A whole number of turns each, so nobody is more likely to get the live one.
    const arm = () => { const n = alive.length > 8 ? 8 : alive.length * Math.floor(8 / alive.length); b = { live: Math.floor(Math.random() * n), n, cut: [] }; };
    const turn = () => { mem(); const left = b.n - b.cut.length; if (p.bot) return botCut(); passTo("wires", p, left === 1 ? "One wire left. Oh dear." : `${left} wires left. One is live.`, cutting, "Give me the cutters"); };
    const board = (pick = -1) => `<div class="wires">${WIRES.slice(0, b.n).map(([n, c], i) => `<button class="wire ${b.cut.includes(i) ? "cut" : ""} ${pick === i ? "pick" : ""}" style="--c:${c}" data-p="cut" data-x="${i}" aria-label="${n} wire${b.cut.includes(i) ? ", already cut" : ""}" ${b.cut.includes(i) || pick >= 0 ? "disabled" : ""}><i></i><i></i></button>`).join("")}</div>`;
    const botCut = () => { stage("wires", `<div class="turnp">${pface(p, "l")}<div class="bigt">${esc(p.n)} is choosing...</div></div>${board()}`, { hush: true, cut() {} }); after(900 + Math.random() * 1300, () => snip(any([...Array(b.n).keys()].filter((i) => !b.cut.includes(i))))); };
    const cutting = () => {
      stage("wires", `${TM}<div class="bigt">Cut one, ${esc(p.n)}!</div>${board()}<div class="tnum" id="tn">8</div>`, { cut: (i) => snip(+i), hush: true });
      clock(8, () => { toast("Too slow! The bomb picked for you"); snip(any([...Array(b.n).keys()].filter((i) => !b.cut.includes(i)))); }, { hot: 8 });
    };
    const snip = (i) => {
      stage("wires", `<div class="bigt">${WIRES[i][0]}...</div>${board(i)}<p class="say">Nobody breathe.</p>`, { hush: true }); Snd.roll(1.5); buzz([30, 60, 30, 60, 30]);
      after(1600, () => {
        if (i === b.live) return boom();
        b.cut.push(i); const was = p; p = alive[(alive.indexOf(p) + 1) % alive.length]; mem(); Snd.ding();
        stage("wires", `<div class="bigt">Safe!</div>${board()}<p class="say">${esc(was.n)} lives. ${b.n - b.cut.length === 1 ? "One wire left..." : ""}</p><button class="btn primary big wbtn" data-p="go">${PT.solo ? (p.bot ? "Next" : "My turn") : "Pass it to " + esc(p.n)}</button>`, { go: turn }); if (p.bot) after(1300, turn);
      });
    };
    const boom = () => {
      const was = p, i = alive.indexOf(p); alive = PT.solo && !was.bot ? [alive[(i + 1) % alive.length]] : alive.filter((x) => x !== p); Snd.boom(); buzz([400, 80, 300]); // alone, it is over once you are out
      if (alive.length > 1) { p = alive[i % alive.length]; arm(); mem(); }
      stage("wires", `<div class="bomb boom">${ico("boom")}</div><div class="huge">BOOM!</div><p class="say">${esc(was.n)} cut the live one.</p><button class="btn primary big wbtn" data-p="go">${alive.length > 1 ? "Bring a new bomb" : "Who is left?"}</button>`, { go: () => (alive.length > 1 ? turn() : lastOne("wires", alive[0], [was])), shelf: BASE.shelf }, { cls: "blast", color: "#8C1D08" }); blast();
      if (alive.length === 1) after(2600, () => lastOne("wires", alive[0], [was]));
    };
    if (!b) arm();
    turn();
  },
};

// ---------- Letter Lock ----------
const ABC = [..."ABCDEFGHIJKLMNOPRSTW"], fitsABC = (t) => !/^(Words|Five|Names)|names$|^Reasons|^Ways|^Things (teachers|parents|grandparents|people|you (say|shout|should)|a (mechanic|robot|pirate))|^Noises|^Months/.test(t);
PG.letters = {
  name: "Letter Lock", line: "Answer, slap the letter, breathe.", min: 2,
  how: ["Put the device in the middle. Everyone answers the same topic, one after another.", "Say an answer, then <b>tap its first letter</b>. Fish? Tap F. That letter is now locked for everybody.", "You have 10 seconds, and it gets shorter. Run out of time and you are out. Last one left wins."],
  play(v) {
    let alive = stillIn("letters", v); if (!alive) return;
    let p = v && !byId(v.p).away ? byId(v.p) : alive[0], topic = v?.topic || nextOf("cat", CATS, fitsABC), last = v?.last ? byId(v.last) : null;
    const mem = () => keep("letters", { alive: ids(alive), p: p.id, topic, last: last?.id });
    const start = () => {
      mem(); stage("letters", `<p class="say">${alive.length === 2 ? "Final two" : alive.length + " still in"}. The topic is</p><div class="bigt pop">${esc(topic)}</div><p class="say">${esc(p.n)} goes first, then ${esc(alive[(alive.indexOf(p) + 1) % alive.length].n)}. Device in the middle!</p><div class="plist">${[...alive.slice(alive.indexOf(p)), ...alive.slice(0, alive.indexOf(p))].map((x) => chipP(x)).join("")}</div><button class="btn primary big wbtn" data-p="go">Start the clock</button><button class="btn ghost" data-p="swap">Too hard. New topic</button>`,
        { go: () => count3("letters", round), swap() { topic = nextOf("cat", CATS, fitsABC); start(); } });
    };
    const round = () => {
      const used = []; let sec = 10;
      const go = (t = sec) => {
        stage("letters", `${TM}<p class="say">${esc(topic)}</p><div class="turnp">${pface(p, "l")}<div class="bigt">${esc(p.n)}!</div></div><div class="abc">${ABC.map((c) => `<button data-p="l" data-x="${c}" ${used.includes(c) ? 'disabled aria-label="' + c + ', locked"' : ""}>${c}</button>`).join("")}</div>${used.length ? '<button class="btn ghost" data-p="nope">That answer doesn\'t count!</button>' : ""}`, {
          hush: true,
          l(c) {
            used.push(c); Snd.ding(); buzz(20); p = alive[(alive.indexOf(p) + 1) % alive.length]; mem(); sec = Math.max(4, 10 - used.length * 0.4);
            if (used.length === ABC.length) { topic = nextOf("cat", CATS, fitsABC); toast("Every letter is locked! New topic"); return start(); }
            go();
          },
          nope() { used.pop(); Snd.no(); p = alive[(alive.indexOf(p) - 1 + alive.length) % alive.length]; mem(); toast(`${p.n}, try again. 5 seconds!`); go(5); },
        });
        clock(t, dead, { hot: 4, loud: true });
      };
      go();
    };
    const dead = () => {
      const was = p, i = alive.indexOf(p); alive = alive.filter((x) => x !== p); last = was;
      if (alive.length > 1) { p = alive[i % alive.length]; topic = nextOf("cat", CATS, fitsABC); mem(); }
      const go = () => (alive.length > 1 ? start() : lastOne("letters", alive[0], [was]));
      stage("letters", `<div class="bomb boom">${ico("boom")}</div><div class="huge">TIME!</div><p class="say">${esc(was.n)} is locked out.</p><button class="btn primary big wbtn" data-p="go">${alive.length > 1 ? "Next topic" : "Who is left?"}</button>`, { go }, { cls: "blast", color: "#8C1D08" });
      Snd.boom(); buzz(400); blast();
    };
    start();
  },
};

// ---------- Hot Seat ----------
PG.hot = {
  name: "Hot Seat", line: "Never say yes. Never say no.", min: 2,
  how: ["One person sits in the hot seat. Everybody else holds the device and fires questions, fast.", "Hot seat: you must answer every question, but you can't say <b>yes</b> or <b>no</b>. No nodding, no shaking your head, no silence.", "Caught? Hit the big button. You get a point for every second you lasted, up to 40. Everyone has one turn, and the longest wins."],
  play(v) {
    const ps = v ? join1(v) : mix(pls()), s = v?.s || {}; let n = v?.n || 0;
    const turn = () => {
      lastUp(ps, n); keep("hot", { ps: ids(ps), s, n });
      if (n >= ps.length || ps[n].away) { const l = leaders(s); return finish("hot", l.length ? `${joinN(l)} kept ${l.length > 1 ? "their" : "a"} cool head${l.length > 1 ? "s" : ""}` : "Everybody cracked at once", places(s), ps.filter((p) => p.id in s).sort((a, b) => s[b.id] - s[a.id]).map((p) => [p, s[p.id] + (s[p.id] === 1 ? " second" : " seconds")])); }
      const p = ps[n];
      stage("hot", `<p class="say">In the hot seat</p><div class="wob">${pface(p, "xl")}</div><div class="huge">${esc(p.n)}</div><p class="say">Everyone else: take the device and don't let ${esc(p.n)} see it. Read the questions out loud, as fast as you can.</p><button class="btn primary big wbtn" data-p="go">Start the grilling</button>`, { go: () => count3("hot", ask) });
    };
    const ask = () => {
      const p = ps[n], t0 = pnow(), q = () => nextOf("grill", GRILL);
      stage("hot", `${TM}<div class="tnum" id="tn">40</div><div class="bigt" id="qq">${esc(q())}</div><button class="btn big wbtn" data-p="nx">Next question</button><button class="caught" data-p="got">CAUGHT!<small>They said yes or no, nodded, or froze</small></button>`, {
        hush: true, nx() { const e = $("#qq"); e.textContent = q(); e.classList.remove("pop"); void e.offsetWidth; e.classList.add("pop"); Snd.pop(); },
        got() { done(Math.min(39, Math.floor((pnow() - t0) / 1000))); },
      });
      clock(40, () => done(40), { hot: 10, loud: true });
      const done = (sec) => {
        s[p.id] = sec; n++; keep("hot", { ps: ids(ps), s, n }); const full = sec === 40;
        stage("hot", `<div class="${full ? "trophy" : "bomb boom"}">${ico(full ? "cup" : "boom")}</div><div class="huge">${full ? "All 40!" : sec + (sec === 1 ? " second" : " seconds")}</div><p class="say">${full ? `${esc(p.n)} is made of ice.` : `${esc(p.n)} cracked.`}</p><button class="btn primary big wbtn" data-p="go">${n < ps.length ? "Next victim" : "See the results"}</button>`, { go: turn }, full ? {} : { cls: "blast", color: "#8C1D08" });
        if (full) { Snd.fanfare(); Pop.party(); } else { Snd.boom(); buzz(300); blast(); }
      };
    };
    turn();
  },
};
