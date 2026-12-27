// How the computer thinks when somebody plays alone. No screens in here, so the tests can run it in plain Node.
// lv is 0 easy, 1 normal, 2 hard. The computer never sees anything the player could not see, and never fixes the dice.
globalThis.Bots = (() => {
  const rnd = (a, b) => a + Math.random() * (b - a), one = (a) => a[Math.floor(Math.random() * a.length)];
  const bell = () => (Math.random() + Math.random() + Math.random() + Math.random() - 2) * 1.73; // roughly normal, spread 1

  // Tries every move, looking further ahead each time round. When the time is up it uses the last full look, so a slow phone never freezes.
  // Moves clearly worse than the best so far are dropped early. slack = the most luck that rate() can add.
  let endAt = 0; const LATE = {}, hurry = () => { if (performance.now() > endAt) throw LATE; };
  function deeper(max, list, slack, rate) {
    let at = list[0]; const t0 = performance.now();
    try {
      for (let d = max % 2; d <= max; d += 2) { endAt = d < 2 ? Infinity : t0 + 220; let best = -1e9, top = at; for (const m of [at, ...list.filter((x) => x !== at)]) { const v = rate(m, d, best - slack); if (v > best) { best = v; top = m; } } at = top; }
    } catch (e) { if (e !== LATE) throw e; }
    return at;
  }

  // ---------- Four in a Row: 7 wide, 6 tall. 0 empty, 1 and 2 are the players ----------
  const LINES = [];
  for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) { const l = [0, 1, 2, 3].map((k) => [r + dr * k, c + dc * k]); if (l.every(([y, x]) => y < 6 && x >= 0 && x < 7)) LINES.push(l.map(([y, x]) => y * 7 + x)); }
  const THRU = Array.from({ length: 42 }, (_, i) => LINES.filter((l) => l.includes(i)));
  const four = {
    make: () => Array(42).fill(0),
    drop(b, c) { for (let r = 5; r >= 0; r--) if (!b[r * 7 + c]) return r * 7 + c; return -1; }, // where a disc lands, or -1 when the column is full
    open: (b) => [3, 2, 4, 1, 5, 0, 6].filter((c) => !b[c]),
    won: (b, i) => THRU[i].find((l) => l.every((x) => b[x] === b[i])) || null, // did the disc at i finish a line?
    pick(now, me, lv) {
      const b = [...now], him = 3 - me, cols = four.open(b);
      const wins = (who) => cols.find((c) => { const i = four.drop(b, c); b[i] = who; const w = four.won(b, i); b[i] = 0; return w; });
      const w = wins(me); if (w !== undefined) return w;
      const stop = wins(him); if (stop !== undefined && (lv || Math.random() < 0.7)) return stop;
      if (!lv && Math.random() < 0.4) return one(cols);
      const value = () => { let n = 0; for (const l of LINES) { let a = 0, z = 0; for (const x of l) b[x] === me ? a++ : b[x] && z++; if (a && !z) n += a === 3 ? 12 : a * a; else if (z && !a) n -= z === 3 ? 12 : z * z; } return n; };
      const look = (d, who, lo, hi) => {
        hurry(); const cs = four.open(b); if (!cs.length) return 0; if (!d) return value();
        for (const c of cs) {
          const i = four.drop(b, c); b[i] = who; const v = four.won(b, i) ? (who === me ? 1000 + d : -1000 - d) : look(d - 1, 3 - who, lo, hi); b[i] = 0;
          if (who === me) { if (v > lo) lo = v; } else if (v < hi) hi = v; if (lo >= hi) break;
        }
        return who === me ? lo : hi;
      };
      return deeper([1, 3, 7][lv], cols, 6, (c, d, lo) => { const i = four.drop(b, c); b[i] = me; const v = look(d, him, lo, 1e9) + rnd(0, [6, 3, 0.9][lv]); b[i] = 0; return v; });
    },
  };

  // ---------- Draughts: 64 squares. Positive pieces go up the board, negative go down. 2 is a king ----------
  const draughts = {
    make: () => Array.from({ length: 64 }, (_, i) => { const r = i >> 3; return (r + (i & 7)) % 2 === 0 ? 0 : r < 3 ? -1 : r > 4 ? 1 : 0; }),
    // Every legal move for one side: { path: [from, ..., to], cap: [taken squares] }. If you can take, you have to.
    moves(b, side) {
      const steps = [], takes = [];
      for (let i = 0; i < 64; i++) {
        const v = b[i]; if (v * side <= 0) continue; const ds = Math.abs(v) === 2 ? [-1, 1] : [-side];
        const jump = (at, path, cap) => {
          let more = false; const r = at >> 3, c = at & 7;
          if (!(cap.length && Math.abs(v) === 1 && r === (side > 0 ? 0 : 7))) for (const dr of ds) for (const dc of [-1, 1]) { // a man that reaches the far side is crowned and stops
            const r2 = r + 2 * dr, c2 = c + 2 * dc, over = (r + dr) * 8 + c + dc, to = r2 * 8 + c2;
            if (r2 < 0 || r2 > 7 || c2 < 0 || c2 > 7 || b[over] * side >= 0 || cap.includes(over) || (b[to] && to !== i)) continue;
            more = true; jump(to, [...path, to], [...cap, over]);
          }
          if (!more && cap.length) takes.push({ path, cap });
        };
        jump(i, [i], []);
        if (!takes.length) for (const dr of ds) for (const dc of [-1, 1]) { const r = (i >> 3) + dr, c = (i & 7) + dc; if (r >= 0 && r < 8 && c >= 0 && c < 8 && !b[r * 8 + c]) steps.push({ path: [i, r * 8 + c], cap: [] }); }
      }
      return takes.length ? takes : steps;
    },
    play(b, m) { const n = [...b], to = m.path.at(-1), v = b[m.path[0]]; n[m.path[0]] = 0; for (const c of m.cap) n[c] = 0; n[to] = (v === 1 && to < 8) || (v === -1 && to > 55) ? v * 2 : v; return n; },
    pick(b, side, lv) {
      const ms = draughts.moves(b, side); if (ms.length < 2) return ms[0];
      if (!lv && Math.random() < 0.3) return one(ms);
      const value = (x) => { let n = 0; for (let i = 0; i < 64; i++) { const v = x[i]; if (!v) continue; const s = Math.sign(v), r = i >> 3, c = i & 7; n += s * side * (Math.abs(v) === 2 ? 165 - (Math.abs(r - 3.5) + Math.abs(c - 3.5)) * 2 : 100 + (s > 0 ? 7 - r : r) * 3 + (c > 1 && c < 6 ? 2 : 0) + (r === (s > 0 ? 7 : 0) ? 6 : 0)); } return n; };
      const look = (x, d, who, lo, hi) => {
        hurry(); const l = draughts.moves(x, who); if (!l.length) return who === side ? -9000 - d : 9000 + d;
        if (d <= 0 && (!l[0].cap.length || d < -6)) return value(x); // never stop to think in the middle of an exchange
        for (const m of l) { const v = look(draughts.play(x, m), d - 1, -who, lo, hi); if (who === side) { if (v > lo) lo = v; } else if (v < hi) hi = v; if (lo >= hi) break; }
        return who === side ? lo : hi;
      };
      return deeper([0, 2, 6][lv], ms, 40, (m, d, lo) => look(draughts.play(b, m), d, -side, lo, 1e9) + rnd(0, [40, 10, 3][lv]));
    },
  };

  // ---------- Pairs: it only knows cards that have been turned over, and it forgets some of those ----------
  const pairs = {
    see(know, i, e, lv) { if (Math.random() < [0.4, 0.68, 0.93][lv]) know[i] = e; },
    fade(know, lv) { for (const i in know) if (Math.random() < [0.16, 0.07, 0.015][lv]) delete know[i]; },
    first(know, down) { const k = down.filter((i) => know[i]), a = k.find((i) => k.some((j) => j !== i && know[j] === know[i])); if (a !== undefined) return a; const un = down.filter((i) => !know[i]); return one(un.length ? un : down); },
    second(know, down, i, e) { const m = down.find((j) => j !== i && know[j] === e); if (m !== undefined) return m; const rest = down.filter((j) => j !== i), un = rest.filter((j) => !know[j]); return one(un.length ? un : rest); },
  };

  // ---------- Mtaa Money: whether to buy, grow or take over. The dice decide most of it: no plan we tried beats Normal, so Hard is the same ----------
  function deal(s, id, lv) {
    const f = s.offer; if (!f) return "roll"; const left = s.cash[id] - f.cost, T = Boards.tycoon, late = s.rnd >= T.ROUNDS - 1;
    if (!lv) return f.k === "take" ? "no" : Math.random() < 0.6 ? "yes" : "no";
    const mate = T.TOWN.findIndex((t, i) => t[0] === "shop" && i !== +f.i && t[2] === T.TOWN[f.i][2]), whose = s.own[mate]?.o;
    if (f.k === "buy") return left >= 60 ? "yes" : "no"; // a shop is worth what it cost, so buying loses nothing
    if (f.k === "grow") return left >= 120 ? "yes" : "no";
    return !late && whose === id && left > 150 ? "yes" : "no"; // taking over costs double, so only to finish a colour while there is time to earn it back
  }

  // ---------- Sling Puck: which disc to pull, and how far. Returns { i, dx, dy }: how far the disc is pulled ----------
  function sling(d, lv, W, H, R) { // plays the far end, the top half
    const own = d.map((p, i) => ({ p, i })).filter(({ p }) => p.y <= H / 2 && p.held == null && Math.hypot(p.vx, p.vy) < 60); if (!own.length) return null;
    const plan = own.map(({ p, i }) => {
      const gx = W / 2 - p.x, gy = H / 2 - p.y, L = Math.hypot(gx, gy) || 1, ux = gx / L, uy = gy / L;
      const block = d.some((q, j) => { if (j === i) return false; const t = (q.x - p.x) * ux + (q.y - p.y) * uy; return t > 0 && t < L + 60 && Math.abs((q.x - p.x) * uy - (q.y - p.y) * ux) < R * 1.9; });
      return { p, i, ux, uy, v: uy - (block ? 0.7 : 0) - (p.y > H / 2 - 95 && Math.abs(gx) > 30 ? 1 : 0) + rnd(0, [0.6, 0.25, 0.1][lv]) };
    }).sort((a, b) => b.v - a.v)[0];
    const { p, i } = plan; let { ux, uy } = plan;
    if (uy < 0.35 || plan.v < -0.2) { ux = rnd(-0.5, 0.5); uy = -1; } // jammed against the wall, or boxed in: knock it back and try again
    const a = bell() * [0.16, 0.085, 0.045][lv], x = ux * Math.cos(a) - uy * Math.sin(a), y = ux * Math.sin(a) + uy * Math.cos(a), pull = uy < 0 ? 40 : rnd(85, 125);
    return { i, dx: -x * pull, dy: -y * pull };
  }

  return {
    four, draughts, pairs, deal, sling,
    slingGap: (lv) => rnd(...[[1300, 2300], [750, 1400], [380, 800]][lv]), // a breather between shots
    tapGap: (lv) => rnd(0.75, 1.25) * [225, 165, 128][lv], // the race: time between taps
    react: (lv) => Math.max(170, [340, 265, 215][lv] + bell() * [60, 35, 22][lv]), // the race: noticing the light
    // The snap: when it slaps, or 0 for sitting still. lead = the best score so far, because the pictures speed up.
    slap: (lv, real, lead) => (real ? Math.max(260, ([850, 640, 500][lv] + bell() * [130, 100, 70][lv]) * (1 - lead * 0.05)) : Math.random() < [0.06, 0.03, 0.01][lv] ? rnd(350, 600) : 0),
    midnight: (lv) => bell() * [0.85, 0.42, 0.2][lv], // seconds early or late
    // Panic Button: which order it cracks on, or 0 for surviving.
    crack(lv, r, total) { const p = [0.045 + r * 0.02, 0.018 + r * 0.012, 0.004 + r * 0.008][lv]; for (let i = 1; i <= total; i++) if (Math.random() < p) return i; return 0; },
    quiz: (lv) => ({ ok: Math.random() < [0.45, 0.68, 0.88][lv], ms: rnd(...[[5000, 9500], [3200, 7500], [2000, 4800]][lv]) }),
    blow: (lv) => rnd(...[[10, 15], [7, 10.5], [5, 7]][lv]), // seconds to put a cake out
    drop: (lv) => ({ gap: rnd(...[[1.5, 2.4], [1.3, 2.2], [0.6, 1.1]][lv]), off: bell() * [62, 44, 20][lv] }), // the sleigh: seconds between presents, and how badly it aims
  };
})();
