// Rule tests for the room logic. Runs in plain Node, no Cloudflare needed.
import { fresh, recall } from "../src/games/util.js";
import { register } from "node:module";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import "../public/games/bots.js";
register("./loader.mjs", import.meta.url);
globalThis.WebSocketRequestResponsePair = class {};
const { Room, default: worker } = await import("../src/worker.js");
const { COUNTED, cleanCounts } = await import("../src/games/count.js");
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
    assert.equal(pts, 3 * (6 + 8 + 10 + 12) + 4 * (3 + 2 + 1)); // pairs for all three players plus finish bonuses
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
Object.assign(tests, {
  async "sleigh rush ignores taps before green, slides back on red and always finishes"() {
    const { r, P, say } = await room(3, "rush"); let g = 0;
    await say(P[0], { t: "tap", n: 8, bad: 0 }); assert.equal(r.s.rush.pos.p0, 0); // still counting down
    await r.alarm(); assert.equal(P[0].st().rush.green, true);
    await say(P[0], { t: "tap", n: 500, bad: 0 }); assert.equal(r.s.rush.pos.p0, 8); // batches are capped
    await say(P[0], { t: "tap", n: 0, bad: 1 }); assert.equal(r.s.rush.pos.p0, 4);
    while (P[0].st().phase !== "over" && g++ < 300) {
      if (P[0].st().phase === "reveal" || r.s.rush.wait) await r.alarm();
      else for (let i = 0; i < 3; i++) await say(P[i], { t: "tap", n: 8 - i, bad: 0 });
    }
    const pts = P[0].st().rush.pts; assert.equal(P[0].st().phase, "over"); assert.deepEqual([pts.p0, pts.p1, pts.p2], [12, 8, 4]);
  },
  async "quick quiz never leaks the answer and rewards speed"() {
    const { r, P, say } = await room(3, "quiz"); let g = 0;
    assert.equal(P[0].st().quiz.res, null); assert.equal(JSON.stringify(P[0].st().quiz).includes('"a":'), false);
    while (P[0].st().phase !== "over" && g++ < 60) {
      const m = r.s.quiz, a = m.qs[m.r]?.a;
      if (P[0].st().phase === "play") { await say(P[0], { t: "vote", to: a }); m.t0 -= 6000; await say(P[1], { t: "vote", to: a }); await say(P[2], { t: "vote", to: (a + 1) % 4 }); assert.equal(P[0].st().phase, "reveal"); }
      else await r.alarm();
    }
    const pts = P[0].st().quiz.pts; assert.ok(pts.p0 > pts.p1 && pts.p1 > 0); assert.equal(pts.p2, 0);
  },
  async "reactions reach everyone and are rate limited"() {
    const { P, say } = await room(3, "mlt");
    const seen = () => P[2].ws.sent.filter((m) => m.t === "react").length;
    await say(P[0], { t: "react", e: 1 }); await say(P[0], { t: "react", e: 1 }); await say(P[1], { t: "react", e: 99 });
    assert.equal(seen(), 1);
  },
  async "act it out hides the word from guessers and scores both players"() {
    const { r, P, say } = await room(3, "act"); let g = 0;
    const actor = P.find((p) => p.id === r.s.act.actor), other = P.find((p) => p !== actor);
    assert.ok(actor.st().act.word); for (const p of P.filter((x) => x !== actor)) assert.equal(p.st().act.word, null);
    const w1 = actor.st().act.word;
    await say(actor, { t: "vote", to: actor.id }); assert.equal(actor.st().act.got, 0); // cannot credit yourself
    await say(other, { t: "vote", to: actor.id }); assert.equal(actor.st().act.got, 0); // only the actor can
    await say(actor, { t: "vote", to: other.id });
    assert.equal(actor.st().act.got, 1); assert.equal(actor.st().act.pts[other.id], 1); assert.notEqual(actor.st().act.word, w1);
    await say(actor, { t: "skip" });
    while (P[0].st().phase !== "over" && g++ < 40) await r.alarm();
    assert.equal(P[0].st().phase, "over");
  },
});
const screenOn = async (r) => { const ws = { sent: [], att: null, send(x) { this.sent.push(JSON.parse(x)); }, serializeAttachment(a) { this.att = a; }, deserializeAttachment() { return this.att; }, close() {} }; r.ctx.getWebSockets().push(ws); await r.webSocketMessage(ws, JSON.stringify({ t: "screen" })); return { ws, st: () => ws.sent.filter((m) => m.t === "state").at(-1), say: (o) => r.webSocketMessage(ws, JSON.stringify(o)) }; };
Object.assign(tests, {
  async "big screen never sees mafia roles, the secret word, the spectrum target, charades or santa"() {
    const show = async (n, g) => { const x = await room(n, g); return (await screenOn(x.r)).st(); };
    const mf = (await show(6, "mafia")).mf; assert.equal(mf.roles, null); assert.equal(mf.role, undefined); assert.deepEqual(mf.allies, []); assert.equal(mf.inv, null);
    const im = (await show(4, "imp")).imp; assert.equal(im.word, null); assert.equal(im.who, null);
    assert.equal((await show(4, "spec")).spec.target, null); assert.equal((await show(4, "act")).act.word, null); assert.equal((await show(4, "santa")).santa.target, null);
    assert.deepEqual((await show(3, "mind")).hand, []); assert.equal((await show(4, "doodle")).doodle.task, null);
  },
  async "big screen can open a room, change the occasion, start and stop games but not play"() {
    const { r, P } = await room(3, "mlt"), T = await screenOn(r);
    await T.say({ t: "vote", to: "p1" }); assert.equal(P[0].st().mlt.voted.length, 0);
    await T.say({ t: "leave" }); assert.equal(P[0].st().players.length, 3);
    await T.say({ t: "stop!" }); assert.equal(P[0].st().phase, "lobby");
    await T.say({ t: "theme", v: "bday" }); assert.equal(P[0].st().theme, "bday"); await T.say({ t: "pick", game: "quiz" }); await T.say({ t: "start" });
    assert.equal(P[0].st().game, "quiz"); assert.equal(P[0].st().phase, "play"); assert.equal(P[0].st().screen, true);
    await r.webSocketClose(T.ws); assert.equal(P[0].st().screen, false);
  },
  async "brawl needs a screen, relays joysticks to it only, and trusts only its result"() {
    const { r, P, say } = await room(3, "brawl"); assert.equal(P[0].st().phase, "lobby");
    const T = await screenOn(r); await T.say({ t: "start" }); assert.equal(P[0].st().phase, "play");
    await say(P[1], { t: "joy", x: 9, y: -0.5, f: 1 }); assert.deepEqual(T.ws.sent.at(-1), { t: "joy", from: "p1", x: 1, y: -0.5, f: 1 }); assert.ok(!P[0].ws.sent.some((m) => m.t === "joy"));
    await say(P[1], { t: "result", order: ["p1"] }); assert.equal(P[0].st().phase, "play");
    let g = 0; while (P[0].st().phase !== "over" && g++ < 20) { if (P[0].st().phase === "play") await T.say({ t: "result", order: ["p2", "p0", "p1", "zz"] }); else await r.alarm(); }
    assert.deepEqual(P[0].st().brawl.pts, { p0: 8, p1: 4, p2: 12 });
  },
  async "fib refuses the truth, hides it, and scores finders and fibbers"() {
    const { r, P, say } = await room(3, "fib"), m = r.s.fib, truth = m.qs[0][1];
    await say(P[0], { t: "say", text: "The " + truth.toUpperCase() }); assert.equal(P[0].st().fib.oops, 1); assert.equal(P[0].st().fib.mine, null);
    for (const p of P) await say(p, { t: "say", text: "lie " + p.id }); assert.equal(P[0].st().phase, "vote"); assert.ok(!JSON.stringify(P[0].st().fib).includes('"real"'));
    const at = (t) => m.opts.findIndex((o) => o.t === t);
    await say(P[0], { t: "vote", to: at("lie p0") }); assert.equal(P[0].st().fib.vote, null);
    await say(P[0], { t: "vote", to: at(truth) }); await say(P[1], { t: "vote", to: at("lie p2") }); await say(P[2], { t: "vote", to: at(truth) });
    assert.deepEqual(P[0].st().fib.pts, { p0: 2, p1: 0, p2: 3 }); let g = 0; while (P[0].st().phase !== "over" && g++ < 30) await r.alarm(); assert.equal(P[0].st().phase, "over");
  },
  async "punchline counts votes, never for yourself, and finishes even if nobody writes"() {
    const { r, P, say } = await room(3, "clash"), m = r.s.clash;
    for (const p of P) await say(p, { t: "say", text: "joke " + p.id }); assert.equal(P[0].st().clash.opts[0].by, undefined);
    await say(P[0], { t: "vote", to: m.order.indexOf("p0") }); assert.equal(P[0].st().clash.vote, null);
    await say(P[0], { t: "vote", to: m.order.indexOf("p1") }); await say(P[1], { t: "vote", to: m.order.indexOf("p2") }); await say(P[2], { t: "vote", to: m.order.indexOf("p1") });
    assert.deepEqual(P[0].st().clash.pts, { p0: 0, p1: 2, p2: 1 }); let g = 0; while (P[0].st().phase !== "over" && g++ < 30) await r.alarm(); assert.equal(P[0].st().phase, "over");
  },
  async "doodle chain passes every chain on, cleans drawings and survives sleepers"() {
    const { r, P, say } = await room(5, "doodle"), m = r.s.doodle; assert.equal(m.steps, 4);
    for (let k = 0; k < 4; k++) { for (const p of P) { if (k === 2 && p.id === "p4") continue; await say(p, k % 2 ? { t: "say", k, text: "guess" } : { t: "ink", k, ink: [[9, 5, 5, 900, -4], "junk", [1]] }); } if (k === 2) { assert.equal(P[0].st().phase, "play"); await r.alarm(); } }
    assert.equal(P[0].st().phase, "reveal"); assert.deepEqual(m.chains[0].e[0].v, [[3, 5, 5, 200, 0]]);
    for (const c of m.chains) { assert.equal(c.e.length, 4); assert.equal(new Set(c.e.map((e) => e.by)).size, 4); }
    const by = m.chains[0].e.find((e) => e.by !== "p0").by; await say(P[0], { t: "vote", to: by }); await say(P[0], { t: "vote", to: by }); assert.equal(m.pts[by], 1);
    let g = 0; while (P[0].st().phase !== "over" && g++ < 20) await say(P[0], { t: "nextc" }); assert.equal(P[0].st().phase, "over");
  },
});
Object.assign(tests, {
  async "snakes and ladders: only the player whose go it is can roll, and somebody always gets home"() {
    const { r, P, say } = await room(4, "snakes"), m = r.s.snakes, other = P.find((p) => p.id !== m.order[0]);
    await say(other, { t: "bd", a: "roll" }); assert.equal(m.n, 0);
    let g = 0; while (P[0].st().phase === "play" && g++ < 2000) { if (g % 5) await say(P.find((p) => p.id === m.order[m.at]), { t: "bd", a: "roll" }); else await r.alarm(); }
    assert.equal(P[0].st().phase, "over"); assert.equal(m.pos[m.win], 64);
  },
  async "mtaa money: cash never goes negative or appears from nowhere, and it ends"() {
    for (let k = 0; k < 60; k++) {
      const { r, P, say } = await room(2 + (k % 5), "tycoon"), m = r.s.tycoon, T = Boards.tycoon; let g = 0;
      while (P[0].st().phase === "play" && g++ < 900) {
        const p = P.find((q) => q.id === m.order[m.at]), was = T.wealth(m, p.id), st = m.stage, f = m.offer && { ...m.offer };
        await say(p, { t: "bd", a: m.stage === "roll" ? "roll" : Math.random() < 0.75 ? "yes" : "no" });
        if (st === "choose" && f.k !== "take") assert.equal(T.wealth(m, p.id), was);
        for (const id of m.order) assert.ok(m.cash[id] >= 0 && Number.isFinite(m.cash[id])); for (const o of Object.values(m.own)) assert.ok(!m.out[o.o]);
      }
      assert.equal(P[0].st().phase, "over"); assert.ok(m.rnd <= T.ROUNDS);
    }
  },
  async "scoreboard adds, undoes, refuses odd numbers and only the host finishes"() {
    const { P, say } = await room(3, "tally"); const s = () => P[0].st().tally.pts;
    await say(P[1], { t: "bd", a: "add", id: "p2", n: 5 }); await say(P[1], { t: "bd", a: "add", id: "p0", n: 1 }); await say(P[1], { t: "bd", a: "add", id: "p0", n: 500 }); assert.deepEqual(s(), { p0: 1, p1: 0, p2: 5 });
    await say(P[2], { t: "bd", a: "undo", id: "p2" }); assert.equal(s().p0, 0); await say(P[1], { t: "done" }); assert.equal(P[0].st().phase, "play"); await say(P[0], { t: "done" }); assert.equal(P[0].st().phase, "over"); assert.equal(P[0].st().night.p2, 3);
  },
});
// ---------- leaving and coming back ----------
const phone = async (r, pid, name) => {
  const ws = { sent: [], att: null, send(x) { this.sent.push(JSON.parse(x)); }, serializeAttachment(a) { this.att = a; }, deserializeAttachment() { return this.att; }, close() {} };
  r.ctx.getWebSockets().push(ws); await r.webSocketMessage(ws, JSON.stringify({ t: "join", pid, name }));
  return { id: pid, ws, st: () => ws.sent.filter((m) => m.t === "state").at(-1), last: () => ws.sent.at(-1) };
};
const hangUp = async (r, p) => { const l = r.ctx.getWebSockets(); l.splice(l.indexOf(p.ws), 1); await r.webSocketClose(p.ws); };
Object.assign(tests, {
  async "a player who reloads mid-game gets the same seat, score and turn"() {
    const { r, P, say } = await room(3, "tycoon"); r.s.night = { p1: 5 }; r.s.tycoon.cash.p1 = 432;
    await hangUp(r, P[1]); assert.equal(P[0].st().players.find((p) => p.id === "p1").on, false);
    const b = await phone(r, "p1", "N1"), st = b.st(); assert.equal(st.phase, "play"); assert.equal(st.tycoon.cash.p1, 432); assert.equal(st.night.p1, 5); assert.equal(st.players.length, 3);
  },
  async "somebody whose phone locks as the host taps play is still in the game"() {
    const { r, P, say } = await room(4, "quiz"); await say(P[0], { t: "stop!" });
    await hangUp(r, P[2]); await say(P[0], { t: "start" }); assert.equal(P[0].st().players.length, 4);
    const b = await phone(r, "p2", "N2"); assert.equal(b.st().phase, "play"); assert.equal(b.st().players.length, 4);
  },
  async "somebody gone for ages sits out, waits, then returns with their points"() {
    const { r, P, say } = await room(4, "quiz"); await say(P[0], { t: "stop!" }); r.s.night = { p2: 7 };
    await hangUp(r, P[2]); r.s.players.p2.off -= 120000; await say(P[0], { t: "start" }); assert.equal(P[0].st().players.length, 3);
    const b = await phone(r, "p2", "N2"); assert.equal(b.last().t, "wait"); assert.equal(b.st(), undefined); // and sees nothing of the game
    await say(P[0], { t: "stop!" }); assert.equal(b.st().players.length, 4); assert.equal(b.st().night.p2, 7);
  },
  async "the same name in another browser takes the old seat, but never one in use"() {
    const { r, P } = await room(3, "quiz"); r.s.night = { p1: 4 }; r.s.quiz.pts.p1 = 9;
    const copy = await phone(r, "x9", "N1"); assert.equal(copy.last().t, "wait"); await hangUp(r, copy); const early = await phone(r, "x8", "N2"); assert.equal(early.last().t, "wait"); await hangUp(r, P[2]); assert.equal(early.st().you, "p2"); // came back before the old connection had closed
    await hangUp(r, P[1]); const b = await phone(r, "x1", " n1 "); assert.equal(b.ws.sent[0].t, "seat"); assert.equal(b.ws.sent[0].pid, "p1"); assert.equal(b.st().you, "p1"); assert.equal(b.st().quiz.pts.p1, 9); assert.equal(b.st().players.length, 3);
  },
  async "the host gets the room back after a reload, but not after choosing Leave"() {
    const { r, P, say } = await room(3, "quiz"); await hangUp(r, P[0]); assert.equal(P[1].st().host, "p1");
    const b = await phone(r, "p0", "N0"); assert.equal(b.st().host, "p0");
    await say(b, { t: "leave" }); await phone(r, "p0", "N0"); assert.equal(P[1].st().host, "p1");
  },
  async "a game pauses when everybody has gone, gives no points, and carries on later"() {
    const { r, P } = await room(3, "quiz"); const at = r.s.quiz.r; for (const p of P) await hangUp(r, p);
    for (let i = 0; i < 40; i++) await r.alarm(); assert.equal(r.s.phase, "play"); assert.equal(r.s.quiz.r, at); assert.deepEqual(r.s.night || {}, {});
    const b = await phone(r, "p1", "N1"); assert.equal(b.st().phase, "play"); await r.alarm(); assert.equal(b.st().phase, "reveal");
  },
  async "an abandoned game does not trap a newcomer"() {
    const { r, P } = await room(3, "quiz"); for (const p of P) await hangUp(r, p); for (const p of Object.values(r.s.players)) p.off -= 120000;
    const b = await phone(r, "z", "Zed"); assert.equal(b.st().phase, "lobby");
  },
  async "a quick look at another app does not lose your turn on the board"() {
    const { r, P, alarms } = await room(3, "snakes"); const id = r.s.snakes.order[1], p = P.find((x) => x.id === id), first = P.find((x) => x.id === r.s.snakes.order[0]);
    await hangUp(r, p); while (r.s.snakes.at === 0) { r.s.snakes.pos[first.id] = 0; await r.webSocketMessage(first.ws, JSON.stringify({ t: "bd", a: "roll" })); }
    assert.ok(alarms.at(-1) - Date.now() > 20000); await phone(r, id, p.st().players.find((x) => x.id === id).name); assert.ok(alarms.at(-1) - Date.now() > 35000);
  },
  async "the host finishes the night: podium for all, then zero, and it can be undone"() {
    const { r, P, say } = await room(3, "quiz"); await say(P[0], { t: "stop!" }); r.s.night = { p0: 2, p1: 7, p2: 7 };
    await say(P[1], { t: "crown" }); assert.equal(P[1].st().crown, null); // only the host
    await say(P[0], { t: "crown" }); assert.deepEqual(P[2].st().crown.map((x) => x.s), [7, 7, 2]);
    await say(P[0], { t: "uncrown" }); assert.equal(P[2].st().crown, null); assert.equal(P[2].st().night.p1, 7);
    await say(P[0], { t: "crown" }); await say(P[0], { t: "fresh" }); const st = P[2].st(); assert.equal(st.crown, null); assert.deepEqual(st.night, {}); assert.deepEqual(st.last, { win: ["N1", "N2"], s: 7 });
    await say(P[0], { t: "oldnight" }); assert.equal(P[2].st().night.p1, 7); assert.equal(P[2].st().last, null);
  },
  async "yesterday's scores are put away, but a long evening is left alone"() {
    const { r, P } = await room(3, "quiz"); r.toLobby(); r.s.night = { p1: 5 }; r.s.nightAt = Date.now() - 5 * 3600e3;
    await hangUp(r, P[1]); let b = await phone(r, "p1", "N1"); assert.equal(b.st().night.p1, 5);
    r.s.nightAt = Date.now() - 9 * 3600e3; await hangUp(r, b); b = await phone(r, "p1", "N1"); assert.deepEqual(b.st().night, {}); assert.deepEqual(b.st().last, { win: ["N1"], s: 5 });
  },
  async "leaving the lobby and coming back keeps your points on the podium"() {
    const { r, P, say } = await room(3, "quiz"); await say(P[0], { t: "stop!" }); r.s.night = { p2: 6 };
    await say(P[2], { t: "leave" }); await say(P[0], { t: "crown" }); assert.equal(P[0].st().crown[0].name, "N2"); await say(P[0], { t: "uncrown" });
    const b = await phone(r, "other", "N2"); assert.equal(b.st().you, "p2"); assert.equal(b.st().night.p2, 6);
  },
  "questions do not come back until the list has run out"() {
    const s = {}, list = Array.from({ length: 20 }, (_, i) => "q" + i), got = []; for (let i = 0; i < 5; i++) got.push(...fresh(s, "k", list, 4));
    assert.equal(new Set(got).size, 20); const more = fresh(s, "k", list, 8); assert.equal(new Set(more).size, 8); assert.ok(!more.some((x) => got.slice(-5).includes(x))); assert.equal(fresh({}, "k", ["a", "b"], 5).length, 2);
  },
  async "a new room does not ask what the last one asked, whoever opens it"() {
    const a = await room(3, "quiz"), first = new Set(), memo = () => a.P[2].ws.sent.filter((m) => m.t === "seen");
    for (let g = 0; g < 4; g++) {
      if (g) { await a.say(a.P[0], { t: "again" }); await a.say(a.P[0], { t: "start" }); }
      a.r.s.quiz.qs.forEach((q) => first.add(q.q)); assert.equal(memo().length, g); // nothing is given away while a game is on
      for (let i = 0; i < 60 && a.r.s.phase !== "over"; i++) await a.r.alarm();
      assert.equal(a.r.s.phase, "over"); assert.equal(memo().length, g + 1);
    }
    assert.equal(first.size, 32);
    const b = await room(1, "quiz"); assert.equal(b.r.s.phase, "lobby");
    const ws = { sent: [], att: null, send(x) { this.sent.push(JSON.parse(x)); }, serializeAttachment(v) { this.att = v; }, deserializeAttachment() { return this.att; }, close() {} }; b.r.ctx.acceptWebSocket(ws);
    await b.r.webSocketMessage(ws, JSON.stringify({ t: "join", pid: "z", name: "Zed", seen: memo().at(-1).seen })); await b.say(b.P[0], { t: "start" });
    assert.equal(b.r.s.phase, "play"); assert.ok(!b.r.s.quiz.qs.some((q) => first.has(q.q)));
  },
  "a room ignores a broken memory from a phone"() {
    for (const x of [null, 5, "a", [], { quiz: 7 }, { __x__: ["a"] }, JSON.parse('{"__proto__":["a"],"constructor":["<b>",3,"ok1"]}')]) { const s = {}; recall(s, x); assert.ok(fresh(s, "quiz", ["a", "b", "c"], 2).length === 2); }
    const s = {}; recall(s, Object.fromEntries(Array.from({ length: 200 }, (_, i) => ["k" + i, Array.from({ length: 900 }, (_, j) => "m" + j)]))); assert.ok(Object.values(s.seen).flat().length <= 4000);
    const t = {}; fresh(t, "k", ["a", "b"], 1); recall(t, { k: ["zz"] }); assert.ok(!t.seen.k.includes("zz")); // too late, questions have started
  },
  "the computer plays by the rules at every level"() {
    const { four, draughts, pairs, sling, deal } = globalThis.Bots;
    for (const lv of [0, 1, 2]) {
      const b = four.make(); let p = 1; for (let n = 0; n < 42; n++) { const c = four.pick(b, p, lv), i = four.drop(b, c); assert.ok(i >= 0 && !b[i]); b[i] = p; if (four.won(b, i)) break; p = 3 - p; }
      let d = draughts.make(), side = 1; for (let n = 0; n < 30; n++) { const m = draughts.pick(d, side, lv); if (!m) break; assert.ok(draughts.moves(d, side).some((x) => x.path.join() === m.path.join())); d = draughts.play(d, m); side = -side; }
      const down = [0, 1, 2, 3], one = pairs.first({}, down), two = pairs.second({}, down, one, "x"); assert.ok(down.includes(one) && down.includes(two) && one !== two);
      const k = sling([{ x: 100, y: 130, vx: 0, vy: 0, held: null }, { x: 300, y: 900, vx: 0, vy: 0, held: null }], lv, 600, 1000, 34); assert.equal(k.i, 0); assert.ok(Math.hypot(k.dx, k.dy) <= 130);
      const s = Boards.tycoon.make(["a", "b"]); for (let n = 0; n < 200 && !s.done; n++) assert.ok(Boards.tycoon.act(s, s.order[s.at], { a: deal(s, s.order[s.at], lv) })); assert.ok(s.done);
    }
    assert.equal(sling([{ x: 300, y: 900, vx: 0, vy: 0, held: null }], 2, 600, 1000, 34), null);
  },
  "the computer takes a win and blocks a loss"() {
    const { four } = globalThis.Bots;
    for (const lv of [1, 2]) { const b = four.make(); b[35] = b[36] = b[37] = 2; assert.equal(four.pick(b, 2, lv), 3); assert.equal(four.pick(b, 1, lv), 3); b[31] = b[32] = 1; assert.equal(four.pick(b, 2, lv), 3); }
  },
  "draughts: taking is compulsory, chains count, and a new king stops"() {
    const { draughts } = globalThis.Bots, at = (o) => { const b = Array(64).fill(0); for (const [i, v] of Object.entries(o)) b[i] = v; return b; };
    assert.equal(draughts.make().filter((x) => x === 1).length, 12); assert.equal(draughts.moves(draughts.make(), 1).length, 7);
    let m = draughts.moves(at({ 42: 1, 33: -1, 17: -1, 62: 1 }), 1); assert.equal(m.length, 1); assert.deepEqual(m[0].path, [42, 24, 10]); assert.equal(draughts.play(at({ 42: 1, 33: -1, 17: -1 }), m[0]).filter((x) => x < 0).length, 0);
    m = draughts.moves(at({ 19: 1, 10: -1, 12: -1 }), 1); assert.ok(m.every((x) => x.cap.length === 1)); assert.equal(draughts.play(at({ 19: 1, 10: -1 }), m.find((x) => x.path[1] === 1))[1], 2);
    assert.equal(draughts.moves(at({ 28: 2 }), 1).length, 4); assert.equal(draughts.moves(at({ 28: 1 }), 1).length, 2); assert.equal(draughts.moves(at({ 28: 1 }), -1).length, 0);
  },
  "every bank entry is usable"() {
    const B = globalThis.BANK, all = (o) => Object.values(o).flat();
    for (const o of [B.words, B.cats, B.threes, B.points, B.dares, B.songs, B.grill]) for (const [k, l] of Object.entries(o)) { assert.equal(new Set(l).size, l.length, k); assert.ok(l.every((x) => x && x === x.trim()), k); }
    for (const d of all(B.duels)) assert.ok(d.length === 3 && +d[2] > 5, d[0]); for (const f of [...B.facts, ...B.xfacts]) assert.ok(f.length === 2 && f[0].endsWith("?") && f[1], f[0]);
    // At a fast pace each of these must last well over 20 minutes before anything comes round again.
    for (const [k, l, n] of [["moves", B.moves, 170], ["grill", B.grill.all, 220], ["songs", B.songs.all, 180], ["facts", B.facts, 200], ["quick", B.quick.filter((q) => !q[5]), 180], ["threes", B.threes.all, 160], ["points", B.points.all, 160], ["duels", B.duels.all, 60], ...["animals", "kenya", "screen", "doing", "things"].map((k) => [k, B.words[k], 200])]) assert.ok(l.length >= n, `${k} has only ${l.length}`);
    for (const l of [B.moves, B.facts.map((f) => f[0]), B.quick.map((q) => q[0]), B.duels.all.map((d) => d[0])]) assert.equal(new Set(l.map((x) => x.toLowerCase())).size, l.length);
    for (const q of B.quick) { assert.ok(q.length === 5 || ["xmas", "ny", "bday"].includes(q[5]), q[0]); assert.equal(new Set(q.slice(1, 5)).size, 4, q[0]); }
  },
  async "a game in a room is counted once, however many phones there are"() {
    const { r, P, say } = await room(4, "imp"), rows = [];
    r.env.DB = { prepare: () => ({ bind: (...x) => x }), batch: async (l) => { rows.push(...l.map((x) => x.slice(1).join(" "))); } };
    r.ctx.waitUntil = (p) => p;
    await say(P[0], { t: "stop!" }); assert.equal(rows.length, 0);
    await say(P[0], { t: "start" }); for (const p of P) await say(p, { t: "vote", to: "p0" });
    await say(P[0], { t: "go" }); for (const p of P) await say(p, { t: "vote", to: p.id === "p0" ? "p1" : "p0" });
    assert.deepEqual(rows, ["play room:imp 1", "people room 4"]);
  },
  "only known labels are counted, and never more than one of each"() {
    assert.deepEqual(cleanCounts([["visit", "new"], ["visit", "back"], ["from", "<b>"], ["name", "Amina"], ["constructor", "x"], ["people", "one", 9999]]), [["visit", "new", 1], ["people", "one", 20]]);
    for (const x of [null, "visit", {}, [null, 3, "a"]]) assert.deepEqual(cleanCounts(x), []);
  },
  async "the counter only takes posts from its own pages, and a broken database costs nobody a game"() {
    const hit = async (method, origin, body) => { const kept = []; const res = await worker.fetch(new Request("https://x.test/api/count", { method, headers: origin ? { Origin: origin } : {}, body }), { DB: { prepare: () => ({ bind: (...x) => x }), batch: async (l) => { kept.push(...l); throw new Error("down"); } } }, { waitUntil: (p) => p }); return [res.status, kept.length]; };
    const log = console.error; console.error = () => {};
    try { assert.deepEqual(await hit("POST", "https://x.test", '[["visit","new"]]'), [204, 1]); assert.deepEqual(await hit("POST", "https://evil.test", '[["visit","new"]]'), [403, 0]); assert.deepEqual(await hit("POST", "https://x.test", "{nope"), [204, 0]); assert.equal((await hit("GET", "https://x.test"))[0], 403); } finally { console.error = log; }
  },
  "every game that can be started is on the counting list"() {
    const src = readdirSync("public/party").map((f) => readFileSync("public/party/" + f, "utf8")).join("\n"), all = [...src.matchAll(/^PG\.(\w+) = \{(\s*alone: true)?/gm)];
    const solo = Object.keys(new Function("return " + src.match(/^const SOLO = (\{[\s\S]*?^\});/m)[1])()), on = (m) => COUNTED.play.filter((x) => x.startsWith(m)).map((x) => x.slice(m.length)).sort();
    assert.deepEqual(on("one:"), all.filter((m) => !m[2]).map((m) => m[1]).sort()); assert.deepEqual(on("solo:"), solo.sort());
  },
  "Google Analytics runs on the real address only, and never hears a room code"() {
    const src = readFileSync("public/ga.js", "utf8"), run = (hostname, off) => {
      const w = {}, tags = []; w.parent = w;
      const d = { createElement: () => ({}), head: { append: (s) => tags.push(s) } };
      new Function("window", "parent", "location", "document", "localStorage", src + "\ngaPlay('imp', 'room');")(w, w, { hostname, origin: "https://" + hostname, pathname: "/", search: "?play=imp", hash: "#AB12", href: "https://" + hostname + "/?play=imp#AB12" }, d, { getItem: () => off });
      return { sent: w.dataLayer.map((x) => [...x]), tags };
    };
    const { sent, tags } = run("naninext.neatkitapp.com", null); assert.equal(tags.length, 1); assert.ok(!JSON.stringify(sent).includes("AB12"));
    assert.equal(sent.find((x) => x[0] === "config")[2].page_location, "https://naninext.neatkitapp.com/?play=imp"); assert.deepEqual(sent.at(-1), ["event", "game_start", { game: "imp", mode: "room" }]);
    for (const x of sent.filter((x) => x[0] === "consent")) assert.equal(x[2].ad_storage, "denied");
    for (const [h, off] of [["localhost", null], ["pamoja.chazcxtine.workers.dev", null], ["naninext.neatkitapp.com", "1"]]) { const r = run(h, off); assert.equal(r.tags.length + r.sent.length, 0, h); }
  },
  "the game pages link to games that exist"() {
    const party = readdirSync("public/party").map((f) => readFileSync("public/party/" + f, "utf8")).join("\n");
    const app = readFileSync("public/app.js", "utf8"), map = readFileSync("public/sitemap.xml", "utf8");
    for (const g of ["imposter", "mafia", "charades"]) {
      const page = readFileSync(`public/${g}.html`, "utf8"), keys = (q) => [...page.matchAll(new RegExp(`\\?${q}=(\\w+)`, "g"))].map((m) => m[1]);
      assert.ok(keys("play").length > 1 && keys("room").length > 0, g);
      for (const k of keys("play")) assert.ok(party.includes(`PG.${k} = `), k);
      for (const k of keys("room")) assert.ok(new RegExp(`const GAMES = .*\\b${k}: \\[`).test(app), k);
      for (const [, to] of page.matchAll(/href="\/([a-z]+)"/g)) assert.ok(existsSync(`public/${to}.html`), to);
      assert.ok(COUNTED.page.includes(g) && page.includes(`countVisit("${g}")`) && map.includes(`/${g}<`) && existsSync(`public/og-${g}.jpg`), g + " is not set up everywhere");
    }
  },
});
let bad = 0;
for (const [name, fn] of Object.entries(tests)) {
  try { await fn(); console.log("ok   ", name); } catch (e) { bad++; console.log("FAIL ", name, "\n     ", e.message); }
}
process.exit(bad ? 1 : 0);
