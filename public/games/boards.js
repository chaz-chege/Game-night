// Board game rules, with no screens in them. The browser uses this file for one-device games and the server uses the very
// same file for phones and the big screen, so a rule only ever lives in one place. State is plain data.
// Each game: make(ids) -> state, act(state, id, move) -> true if it counted, auto(state) -> a move for somebody who is away.
globalThis.Boards = (() => {
  const d6 = () => 1 + Math.floor(Math.random() * 6);
  const mixed = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // ---------- Snakes and Ladders: 64 squares, so a game takes minutes and not an afternoon ----------
  const JUMP = { 3: 21, 8: 26, 17: 35, 28: 46, 39: 55, 24: 5, 33: 12, 44: 22, 52: 30, 58: 40, 62: 36 }, STARS = [6, 14, 31, 42, 50, 57];
  const snakes = {
    JUMP, STARS, SIZE: 64,
    make: (ids) => ({ order: mixed(ids), at: 0, n: 0, pos: Object.fromEntries(ids.map((i) => [i, 0])), last: null, win: null }),
    turn: (s) => (s.win ? null : s.order[s.at]),
    act(s, id, m) {
      if (s.win || id !== s.order[s.at] || m.a !== "roll") return false;
      const from = s.pos[id], d = d6(), hit = Math.min(64, from + d), to = JUMP[hit] || hit, again = to !== 64 && (d === 6 || (hit === to && STARS.includes(hit)));
      s.pos[id] = to; s.last = { id, d, from, hit, to, again }; s.n++;
      if (to === 64) s.win = id; else if (!again) s.at = (s.at + 1) % s.order.length;
      return true;
    },
    auto: () => ({ a: "roll" }), pass: (s) => { s.at = (s.at + 1) % s.order.length; }, // whoever is up has stepped out
    over: (s) => !!s.win,
    score: (s) => ({ ...s.pos }),
  };

  // ---------- Mtaa Money: our own street, our own rules, and a fixed number of rounds ----------
  // Kinds: go, shop [name, group, price], luck, jam (miss a turn), tax, rest.
  const TOWN = [["go", "Start"], ["shop", "Snack Stand", 0, 100], ["shop", "Barber", 0, 120], ["luck", "Surprise"], ["shop", "Bike Shop", 1, 140], ["jam", "Traffic Jam"], ["shop", "Toy Shop", 1, 160], ["shop", "Bakery", 2, 180], ["luck", "Surprise"], ["shop", "Ice Cream Bar", 2, 200],
    ["rest", "Park Bench"], ["shop", "Football Pitch", 3, 220], ["shop", "Cinema", 3, 240], ["luck", "Surprise"], ["shop", "Music Hall", 4, 260], ["tax", "Party Tax"], ["shop", "Water Park", 4, 280], ["shop", "Beach Hotel", 5, 320], ["luck", "Surprise"], ["shop", "Sky Tower", 5, 360]];
  const LUCK = [["Your goat wins best in show", 120], ["You find cash in an old coat", 80], ["Your song goes viral", 150], ["You sell your old bicycle", 60], ["Lost phone. Again.", -80], ["You paid for everyone's lunch", -100], ["The roof leaks", -70], ["Birthday! Everyone gives you 30", "all"], ["Free ride back to Start", "go"], ["Shortcut! Move on three squares", "hop"]];
  const ROUNDS = 10, PAY = 150, MAXLV = 3;
  const worth = (s, i) => TOWN[i][3] + s.own[i].lv * Math.round(TOWN[i][3] / 2);
  const pair = (s, i) => TOWN.every((t, j) => t[0] !== "shop" || t[2] !== TOWN[i][2] || s.own[j]?.o === s.own[i]?.o);
  const rent = (s, i) => Math.round((TOWN[i][3] * [0.25, 0.6, 1.1, 1.7][s.own[i].lv] * (pair(s, i) ? 1.5 : 1)) / 5) * 5;
  const wealth = (s, id) => s.cash[id] + Object.keys(s.own).filter((i) => s.own[i].o === id).reduce((n, i) => n + worth(s, i), 0);
  const tycoon = {
    TOWN, ROUNDS, MAXLV, worth, rent, wealth, pair,
    make: (ids) => ({ order: mixed(ids), at: 0, rnd: 1, stage: "roll", pos: Object.fromEntries(ids.map((i) => [i, 0])), cash: Object.fromEntries(ids.map((i) => [i, 700])), own: {}, jam: {}, out: {}, last: null, n: 0, note: "", offer: null, done: false }),
    turn: (s) => (s.done ? null : s.order[s.at]),
    // Paying more than you have sells your shops at half price, cheapest first. Still short? You are out.
    pay(s, id, n, to) {
      const mine = () => Object.keys(s.own).filter((i) => s.own[i].o === id).sort((a, b) => worth(s, a) - worth(s, b));
      let sold = 0; while (s.cash[id] < n && mine().length) { const i = mine()[0]; s.cash[id] += Math.round(worth(s, i) / 2); delete s.own[i]; sold++; }
      const got = Math.min(n, s.cash[id]); s.cash[id] -= got; if (to) s.cash[to] += got;
      if (got < n) { s.out[id] = true; return " and is out of money!"; }
      return sold ? `, selling ${sold} ${sold > 1 ? "shops" : "shop"} to pay` : "";
    },
    land(s, id) {
      const i = s.pos[id], t = TOWN[i], o = s.own[i]; s.offer = null;
      if (t[0] === "shop") {
        if (!o) { s.note = `lands on ${t[1]}`; if (s.cash[id] >= t[3]) s.offer = { k: "buy", i, cost: t[3] }; else s.note += " but cannot afford it"; }
        else if (o.o === id) { const c = Math.round(t[3] / 2); s.note = `visits their own ${t[1]}`; if (o.lv < MAXLV && s.cash[id] >= c) s.offer = { k: "grow", i, cost: c }; }
        else { const r = rent(s, i), c = worth(s, i) * 2, w = o.o; s.note = `pays ${r} at ${t[1]}`; s.paid = { to: w, n: r }; s.note += tycoon.pay(s, id, r, w); if (!s.out[id] && s.own[i]?.o === w && s.cash[id] >= c) s.offer = { k: "take", i, cost: c }; }
      } else if (t[0] === "luck") {
        const [w, v] = LUCK[Math.floor(Math.random() * LUCK.length)]; s.note = `gets a surprise. ${w}`;
        if (v === "all") for (const p of s.order) { if (p !== id && !s.out[p]) { const n = Math.min(30, s.cash[p]); s.cash[p] -= n; s.cash[id] += n; } }
        else if (v === "go") { s.pos[id] = 0; s.cash[id] += PAY; }
        else if (v === "hop") { s.pos[id] = (i + 3) % 20; if (s.pos[id] < i) s.cash[id] += PAY; const said = s.note; tycoon.land(s, id); s.note = said + ", then " + s.note; }
        else if (v > 0) s.cash[id] += v; else s.note += tycoon.pay(s, id, -v);
      } else if (t[0] === "jam") { s.jam[id] = true; s.note = "is stuck in traffic and misses a turn"; }
      else if (t[0] === "tax") s.note = "pays 100 party tax" + tycoon.pay(s, id, 100);
      else s.note = t[0] === "go" ? "lands right on Start" : "has a nice sit down";
    },
    next(s) {
      const alive = s.order.filter((p) => !s.out[p]); s.stage = "roll"; s.offer = null;
      if (alive.length < 2) { s.done = true; return; }
      for (let k = 0; k < s.order.length * 2; k++) {
        if (++s.at >= s.order.length) { s.at = 0; if (++s.rnd > ROUNDS) { s.rnd = ROUNDS; s.done = true; return; } }
        const p = s.order[s.at]; if (s.out[p]) continue; if (s.jam[p]) { delete s.jam[p]; s.skip = p; continue; } return;
      }
    },
    act(s, id, m) {
      if (s.done || id !== s.order[s.at]) return false;
      if (s.stage === "roll" && m.a === "roll") {
        const a = d6(), b = d6(), from = s.pos[id]; s.skip = null; s.paid = null; s.pos[id] = (from + a + b) % 20;
        const passed = from + a + b >= 20; if (passed) s.cash[id] += PAY;
        const hit = s.pos[id]; tycoon.land(s, id); if (passed) s.note += ` (+${PAY} for passing Start)`;
        s.n++; s.last = { id, d: [a, b], from, hit, to: s.pos[id], note: s.note, k: "roll" };
        if (s.offer) s.stage = "choose"; else tycoon.next(s);
        return true;
      }
      if (s.stage === "choose" && (m.a === "yes" || m.a === "no")) {
        const f = s.offer;
        if (m.a === "yes") {
          s.cash[id] -= f.cost; const nm = TOWN[f.i][1];
          if (f.k === "buy") { s.own[f.i] = { o: id, lv: 0 }; s.note = `buys the ${nm} for ${f.cost}`; }
          else if (f.k === "grow") { s.own[f.i].lv++; s.note = `makes the ${nm} bigger`; }
          else { s.cash[s.own[f.i].o] += f.cost; s.own[f.i].o = id; s.note = `takes over the ${nm} for ${f.cost}!`; }
        } else s.note = "walks away";
        s.n++; s.last = { id, d: s.last.d, from: s.pos[id], hit: s.pos[id], to: s.pos[id], note: s.note, k: m.a === "yes" ? f.k : "no" };
        tycoon.next(s); return true;
      }
      return false;
    },
    auto: (s) => ({ a: s.stage === "roll" ? "roll" : "no" }), pass: (s) => tycoon.next(s),
    over: (s) => s.done,
    score: (s) => Object.fromEntries(s.order.map((p) => [p, s.out[p] ? 0 : wealth(s, p)])),
  };

  // ---------- Scoreboard: for any game at all, from cards to football in the garden ----------
  const tally = {
    make: (ids) => ({ order: [...ids], pts: Object.fromEntries(ids.map((i) => [i, 0])), log: [], done: false }),
    turn: () => null,
    act(s, id, m) {
      if (s.done || !(m.id in s.pts)) return false;
      if (m.a === "undo") { const l = s.log.pop(); if (l) s.pts[l[0]] -= l[1]; return !!l; }
      if (m.a !== "add" || ![1, 5, 10, -1].includes(m.n)) return false;
      s.pts[m.id] += m.n; s.log.push([m.id, m.n]); if (s.log.length > 30) s.log.shift(); return true;
    },
    auto: () => null, over: (s) => s.done, score: (s) => ({ ...s.pts }),
  };
  return { snakes, tycoon, tally };
})();
