// Rule tests for the room logic. Runs in plain Node, no Cloudflare needed.
import { register } from "node:module";
import assert from "node:assert/strict";
register("./loader.mjs", import.meta.url);
globalThis.WebSocketRequestResponsePair = class {};
const { Room } = await import("../src/worker.js");
const tick = () => new Promise((r) => setTimeout(r, 0));

async function room(n, game) {
  const store = new Map(), socks = [], alarms = [];
  const ctx = { storage: { get: async (k) => store.get(k), put: async (k, v) => { store.set(k, v); }, setAlarm: async (t) => { alarms.push(t); } },
    setWebSocketAutoResponse() {}, blockConcurrencyWhile: (f) => f(), acceptWebSocket: (w) => socks.push(w), getWebSockets: () => socks };
  const r = new Room(ctx, {}); await tick();
  const P = [];
  for (let i = 0; i < n; i++) {
    const ws = { sent: [], att: null, send(x) { this.sent.push(JSON.parse(x)); }, serializeAttachment(a) { this.att = a; }, deserializeAttachment() { return this.att; }, close() {} };
    socks.push(ws);
    P.push({ id: "p" + i, ws, st: () => ws.sent.filter((m) => m.t === "state").at(-1) });
    await r.webSocketMessage(ws, JSON.stringify({ t: "join", pid: "p" + i, name: "N" + i, create: i === 0 }));
  }
  const say = (p, o) => r.webSocketMessage(p.ws, JSON.stringify(o));
  await say(P[0], { t: "pick", game }); await say(P[0], { t: "start" });
  return { r, P, say, alarms };
}
const tests = {
  async "pamoja clears all levels when played in order"() {
    const { P, say } = await room(3, "mind"); let g = 0;
    while (P[0].st().phase === "play" && g++ < 500) {
      const p = P.filter((x) => x.st().hand.length).sort((a, b) => a.st().hand[0] - b.st().hand[0])[0];
      await say(p, { t: "play" });
    }
    assert.equal(P[0].st().over, "won"); assert.equal(P[0].st().level, 10);
  },
  async "pamoja never leaks other players' hands"() {
    const { P } = await room(4, "mind");
    for (const p of P) assert.equal(p.st().players.every((x) => x.hand === undefined), true);
  },
  async "pamoja playing too early costs a life and burns lower cards"() {
    const { P, say } = await room(3, "mind");
    const hi = P.slice().sort((a, b) => b.st().hand[0] - a.st().hand[0])[0], lives = hi.st().lives;
    await say(hi, { t: "play" });
    assert.equal(hi.st().phase, "reveal"); assert.equal(hi.st().lives, lives - 1);
  },
  async "pamoja drops an offline player's cards so the round continues"() {
    const { r, P } = await room(3, "mind");
    await r.webSocketClose(P[2].ws); r.s.sweepAt = 1; await r.alarm();
    const me = P[0].st();
    assert.equal(me.players.find((x) => x.id === "p2").n, 0);
    assert.match(me.note, /N2/); assert.equal(me.phase, "play"); assert.equal(me.lives, 3);
  },
  async "most likely to finishes all rounds"() {
    const { r, P, say } = await room(4, "mlt"); let g = 0;
    while (P[0].st().phase !== "over" && g++ < 40) {
      if (P[0].st().phase === "play") for (let i = 0; i < 4; i++) await say(P[i], { t: "vote", to: "p" + ((i + 1) % 4) });
      await r.alarm();
    }
    assert.equal(P[0].st().phase, "over");
  },
  async "mafia always finishes (15 random games, 5 to 8 players)"() {
    for (let k = 0; k < 15; k++) {
      const { r, P, say } = await room(5 + (k % 4), "mafia"); let g = 0;
      while (P[0].st().phase !== "over" && g++ < 120) {
        const ph = P[0].st().phase;
        for (const p of P) {
          const f = p.st().mf; if (!f.alive[p.id]) continue;
          const pool = Object.keys(f.alive).filter((id) => f.alive[id] && id !== p.id && !(f.role === "mafia" && f.allies.includes(id)));
          const pick = pool[Math.floor(Math.random() * pool.length)];
          if (ph === "night") await say(p, { t: "act", to: pick });
          if (ph === "day") await say(p, { t: "cast", to: Math.random() < 0.3 ? "skip" : pick });
        }
        await r.alarm();
      }
      assert.equal(P[0].st().phase, "over", "game " + k + " got stuck");
    }
  },
  async "mafia only shows roles to their owner until the game ends"() {
    const { P } = await room(5, "mafia");
    for (const p of P) assert.equal(p.st().mf.roles, null);
  },
};
Object.assign(tests, {
  async "imposter hides the word from the imposter and finishes"() {
    const { r, P, say } = await room(4, "imp"); let g = 0;
    const imp = P.find((p) => p.st().imp.imposter);
    assert.equal(imp.st().imp.word, null);
    for (const p of P.filter((x) => x !== imp)) assert.ok(p.st().imp.word);
    while (P[0].st().phase !== "over" && g++ < 60) {
      const ph = P[0].st().phase;
      if (ph === "play") await say(P[0], { t: "go" });
      else if (ph === "vote") for (let i = 0; i < 4; i++) await say(P[i], { t: "vote", to: "p" + ((i + 1) % 4) });
      else if (ph === "reveal") await r.alarm();
    }
    assert.equal(P[0].st().phase, "over");
  },
});
Object.assign(tests, {
  async "pick a side finishes and tracks who stood alone"() {
    const { r, P, say } = await room(3, "pick"); let g = 0;
    while (P[0].st().phase !== "over" && g++ < 40) {
      if (P[0].st().phase === "play") for (let i = 0; i < 3; i++) await say(P[i], { t: "vote", to: i === 2 ? 1 : 0 });
      await r.alarm();
    }
    assert.equal(P[0].st().phase, "over"); assert.equal(P[0].st().pick.alone.p2, 6); assert.equal(P[0].st().pick.alone.p0, 0);
  },
  async "who wrote it scores guesses, honours passes and deletes answers"() {
    const { r, P, say } = await room(4, "wwi"); let g = 0;
    await say(P[3], { t: "say", text: "" }); // passes: their answer is never shown
    for (let i = 0; i < 3; i++) await say(P[i], { t: "say", text: "answer " + i });
    const m = r.s.wwi;
    assert.equal(m.order.length, 3); assert.ok(!m.order.includes("p3"));
    while (P[0].st().phase !== "over" && g++ < 80) {
      const ph = P[0].st().phase, w = r.s.wwi;
      if (ph === "play") { for (const p of P) if (!(p.id in w.answers)) await say(p, { t: "say", text: "x" + p.id }); }
      else if (ph === "vote") { const a = w.order[w.k]; for (const p of P) if (p.id !== a) await say(p, { t: "vote", to: a }); }
      else if (ph === "reveal") await r.alarm();
    }
    assert.equal(P[0].st().phase, "over");
    assert.deepEqual(r.s.wwi.answers, {});
    assert.ok(Object.values(P[0].st().wwi.pts).some((x) => x > 0));
  },
  async "who wrote it never shows the author before the reveal"() {
    const { P, say } = await room(3, "wwi");
    for (let i = 0; i < 3; i++) await say(P[i], { t: "say", text: "a" + i });
    const v = P[0].st().wwi;
    assert.equal(P[0].st().phase, "vote"); assert.equal(v.res, null);
    assert.equal(JSON.stringify(P[0].st()).includes('"author"'), false);
  },
});
Object.assign(tests, {
  async "pamoja sweep survives a reveal replacing the alarm"() {
    const { r, P, say, alarms } = await room(3, "mind");
    await r.webSocketClose(P[2].ws); assert.ok(r.s.sweepAt);
    await say(P.slice(0, 2).sort((a, b) => b.st().hand[0] - a.st().hand[0])[0], { t: "play" });
    assert.equal(r.s.phase, "reveal");
    await r.alarm(); // the reveal ends and play resumes
    assert.equal(r.s.phase, "play"); assert.ok(r.s.sweepAt); assert.ok(alarms.at(-1) >= r.s.sweepAt);
    r.s.sweepAt = 1; await r.alarm();
    assert.equal(r.s.players.p2.hand.length, 0); assert.equal(r.s.players.p2.out, true);
  },
  async "pamoja does not deal cards to a swept player"() {
    const { r, P, say } = await room(3, "mind"); let g = 0;
    await r.webSocketClose(P[2].ws); r.s.sweepAt = 1; await r.alarm();
    while (r.s.level === 1 && r.s.phase === "play" && g++ < 20) {
      const p = P.slice(0, 2).filter((x) => x.st().hand.length).sort((a, b) => a.st().hand[0] - b.st().hand[0])[0];
      if (!p) break; await say(p, { t: "play" });
    }
    assert.equal(r.s.level, 2); assert.equal(r.s.players.p2.hand.length, 0);
  },
  async "pamoja arms the sweep when a player leaves on purpose"() {
    const { r, P, say } = await room(3, "mind");
    await say(P[2], { t: "leave" }); assert.ok(r.s.sweepAt);
    r.s.sweepAt = 1; await r.alarm();
    assert.equal(r.s.players.p2.hand.length, 0);
  },
  async "who wrote it still plays a round when one of three players passes"() {
    const { P, say } = await room(3, "wwi");
    await say(P[2], { t: "say", text: "" }); await say(P[0], { t: "say", text: "a" }); await say(P[1], { t: "say", text: "b" });
    assert.equal(P[0].st().phase, "vote"); assert.equal(P[0].st().wwi.of, 2);
  },
  async "spectrum hides the target from guessers and finishes"() {
    const { r, P, say } = await room(4, "spec"); let g = 0;
    const giver = P.find((p) => p.id === r.s.spec.giver);
    assert.notEqual(giver.st().spec.target, null);
    for (const p of P.filter((x) => x !== giver)) assert.equal(p.st().spec.target, null);
    while (P[0].st().phase !== "over" && g++ < 40) {
      const ph = P[0].st().phase, m = r.s.spec;
      if (ph === "play") for (const p of P) if (p.id !== m.giver) await say(p, { t: "dial", v: m.target });
      else if (ph === "reveal") await r.alarm();
      if (P[0].st().phase === "reveal") await r.alarm();
    }
    assert.equal(P[0].st().phase, "over");
    assert.equal(P[0].st().spec.pts[r.s.spec.queue[0]] > 0, true);
  },
  async "secret santa gives everyone one other person and then forgets"() {
    const { r, P, say } = await room(5, "santa");
    for (const p of P) assert.equal(p.st().santa.target, null);
    await say(P[1], { t: "done" }); assert.equal(P[0].st().phase, "play"); // not the host, and nobody has looked
    for (const p of P) await say(p, { t: "seen" });
    const got = P.map((p) => p.st().santa.target);
    assert.equal(new Set(got).size, 5);
    P.forEach((p, i) => assert.notEqual(got[i], p.id));
    await say(P[1], { t: "done" }); assert.equal(P[0].st().phase, "play"); // still not the host
    await say(P[0], { t: "done" });
    assert.equal(P[0].st().phase, "over"); assert.deepEqual(r.s.santa.to, {});
  },
});
Object.assign(tests, {
  async "secret santa redraw drops offline players and resets the draw"() {
    const { r, P, say } = await room(4, "santa");
    const before = r.s.santa.id;
    for (const p of P) await say(p, { t: "seen" });
    await r.webSocketClose(P[3].ws);
    await say(P[1], { t: "redraw" }); assert.equal(Object.keys(r.s.players).length, 4); // not the host
    await say(P[0], { t: "redraw" });
    assert.equal(Object.keys(r.s.players).length, 3); assert.equal(r.s.players.p3, undefined);
    assert.equal(P[0].st().santa.seen, 0); assert.equal(P[0].st().santa.target, null); assert.ok(P[0].st().santa.id >= before);
  },
  async "pair up gives everyone the same board, hides it in the right phase and ranks finishers"() {
    const { r, P, say } = await room(3, "mem"); let g = 0;
    while (P[0].st().phase !== "over" && g++ < 40) {
      const ph = P[0].st().phase, m = r.s.mem, k = m.board.length / 2;
      if (ph === "play") { assert.equal(JSON.stringify(P[0].st().mem.board), JSON.stringify(P[1].st().mem.board)); await r.alarm(); }
      else if (ph === "vote") {
        for (const p of P) { await say(p, { t: "found", n: k }); await say(p, { t: "fin", flips: k + 2 }); }
      } else if (ph === "reveal") assert.equal(P[0].st().mem.board, null), await r.alarm();
    }
    assert.equal(P[0].st().phase, "over");
    const pts = Object.values(P[0].st().mem.pts).reduce((a, b) => a + b, 0);
    assert.equal(pts, 3 * (6 + 8 + 10) + 3 * (3 + 2 + 1)); // pairs for all three players plus finish bonuses
  },
  async "pair up ignores a finish claim without the pairs"() {
    const { r, P, say } = await room(3, "mem");
    await r.alarm(); await say(P[0], { t: "fin", flips: 1 });
    assert.deepEqual(P[0].st().mem.finished, []);
  },
  async "bomb pass never passes straight back and always ends"() {
    const { r, P, say } = await room(4, "bomb"); let g = 0;
    const holder = () => P.find((p) => p.id === P[0].st().bomb.holder);
    const h1 = holder(), prevId = h1.id;
    const to = P.find((p) => p.id !== prevId);
    await say(h1, { t: "vote", to: to.id }); assert.equal(P[0].st().bomb.holder, to.id);
    await say(holder(), { t: "vote", to: prevId }); assert.equal(P[0].st().bomb.holder, to.id); // straight back is refused
    while (P[0].st().phase !== "over" && g++ < 40) await r.alarm();
    assert.equal(P[0].st().phase, "over");
    assert.equal(Object.values(P[0].st().bomb.hits).reduce((a, b) => a + b, 0), 5);
  },
  async "stop the clock ranks by distance and gives 3, 2, 1"() {
    const { r, P, say } = await room(3, "clock");
    const t = r.s.clock.targets[0] * 1000;
    await say(P[0], { t: "stop", ms: t + 900 }); await say(P[1], { t: "stop", ms: t - 50 }); await say(P[2], { t: "stop", ms: t + 300 });
    const pts = P[0].st().clock.pts;
    assert.deepEqual([pts.p1, pts.p2, pts.p0], [3, 2, 1]);
    let g = 0; while (P[0].st().phase !== "over" && g++ < 20) { if (P[0].st().phase === "play") for (const p of P) await say(p, { t: "stop", ms: 5000 }); else await r.alarm(); }
    assert.equal(P[0].st().phase, "over");
  },
  async "liar's dice finishes, hides other hands and enforces rising bids"() {
    const { r, P, say } = await room(4, "dice"); let g = 0;
    const turn = () => P.find((p) => p.id === P[0].st().dice.turn);
    await say(turn(), { t: "bid", q: 2, f: 3 });
    const before = JSON.stringify(r.s.dice.bid);
    await say(turn(), { t: "bid", q: 2, f: 2 }); assert.equal(JSON.stringify(r.s.dice.bid), before); // lower bid ignored
    assert.equal(P[0].st().dice.mine.length, 5); assert.equal(P[0].st().dice.res, null);
    while (P[0].st().phase !== "over" && g++ < 600) {
      const ph = P[0].st().phase, d = P[0].st().dice;
      if (ph === "play") {
        const p = turn(), b = d.bid;
        if (b && (Math.random() < 0.4 || b.q >= d.total)) await say(p, { t: "liar" });
        else await say(p, { t: "bid", q: !b ? 1 : b.f < 6 ? b.q : b.q + 1, f: !b ? 1 : b.f < 6 ? b.f + 1 : 1 });
      } else if (ph === "reveal") await r.alarm();
    }
    assert.equal(P[0].st().phase, "over"); assert.ok(P[0].st().dice.winner);
  },
});
Object.assign(tests, {
  async "tonight points carry across games"() {
    const { r, P, say } = await room(3, "clock"); let g = 0;
    while (P[0].st().phase !== "over" && g++ < 20) {
      if (P[0].st().phase === "play") { const tt = r.s.clock.targets[r.s.clock.r] * 1000; await say(P[0], { t: "stop", ms: tt + 900 }); await say(P[1], { t: "stop", ms: tt }); await say(P[2], { t: "stop", ms: tt + 300 }); }
      else await r.alarm();
    }
    const first = { ...P[0].st().night };
    assert.deepEqual([first.p1, first.p2, first.p0], [3, 2, 1]); assert.deepEqual(P[0].st().gain, first);
    await say(P[0], { t: "again" }); assert.equal(P[0].st().phase, "lobby"); assert.deepEqual(P[0].st().night, first);
    await say(P[0], { t: "pick", game: "bomb" }); await say(P[0], { t: "start" }); g = 0;
    while (P[0].st().phase !== "over" && g++ < 40) await r.alarm();
    const sum = (o) => Object.values(o).reduce((a, b) => a + b, 0);
    assert.ok(sum(P[0].st().night) > sum(first));
  },
  async "hot takes appear in pick a side"() {
    const { r } = await room(3, "pick");
    const heads = r.s.pick.pairs.filter((p) => p.h);
    assert.equal(heads.length, 3); assert.ok(heads.every((p) => p.a === "Overrated" && p.b === "Underrated"));
  },
});
let bad = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { await fn(); console.log("ok   ", name); } catch (e) { bad++; console.log("FAIL ", name, "\n     ", e.message); }
}
process.exit(bad ? 1 : 0);
