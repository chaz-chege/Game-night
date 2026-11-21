import { DurableObject } from "cloudflare:workers";
import { Mind } from "./games/mind.js";
import { MostLikelyTo } from "./games/mlt.js";
import { Mafia } from "./games/mafia.js";
import { Imposter } from "./games/imp.js";
import { PickASide } from "./games/pick.js";
import { WhoWroteIt } from "./games/wwi.js";
import { Spectrum } from "./games/spec.js";
import { Santa } from "./games/santa.js";
import { Memory } from "./games/mem.js";
import { LiarsDice } from "./games/dice.js";
import { Bomb } from "./games/bomb.js";
import { StopClock } from "./games/clock.js";
import { Night } from "./games/night.js";

const MAX = 8;
const MIN = { mind: 2, mlt: 3, mafia: 5, imp: 3, pick: 3, wwi: 3, spec: 3, santa: 3, mem: 2, dice: 3, bomb: 3, clock: 2 };
const clean = (s, n) => String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, n);

export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (u.pathname !== "/ws") return env.ASSETS.fetch(req);
    const code = clean(u.searchParams.get("room"), 6);
    if (!code || req.headers.get("Upgrade") !== "websocket") return new Response("Expected WebSocket", { status: 426 });
    return env.ROOM.get(env.ROOM.idFromName(code)).fetch(req);
  },
};

// One Durable Object per room. State is persisted, so a phone that sleeps or
// reloads rejoins with the same player id and gets its hand back instantly.
export class Room extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.alarmNeeded = false;
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair("ping", "pong"));
    ctx.blockConcurrencyWhile(async () => {
      this.s = (await ctx.storage.get("s")) || null;
      if (this.s && !this.s.game) this.s.game = "mind";
    });
  }

  async fetch() {
    const [client, server] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(server);
    return new Response(null, { status: 101, webSocket: client });
  }

  ids() { return Object.keys(this.s.players); }
  empty() { return Object.values(this.s.players).every((p) => !p.hand.length); }
  err(ws, kind, msg) { try { ws.send(JSON.stringify({ t: "err", kind, msg })); } catch {} }

  view(pid) {
    const s = this.s;
    return {
      t: "state", you: pid, phase: s.phase, host: s.host, level: s.level, max: s.max,
      lives: s.lives, ml: s.ml, top: s.top, log: s.log, reveal: s.reveal, over: s.over,
      players: Object.entries(s.players).map(([id, p]) => ({ id, name: p.name, c: p.c, on: p.on, n: p.hand.length })),
      note: s.note || null,
      mode: s.mode || "family",
      night: s.night || {}, gain: s.phase === "over" ? s.gain || {} : {},
      ...this.gview(pid),
      hand: s.players[pid].hand, // only your own hand is ever sent to you
    };
  }

  async commit() {
    const s = this.s;
    if (s) {
      const h = s.players[s.host];
      if (!h || !h.on) {
        const next = Object.entries(s.players).find(([, p]) => p.on);
        if (next) s.host = next[0];
      }
      if (s.phase !== "over") s.awarded = false;
      else if (!s.awarded) { s.awarded = true; this.award(); }
      if (s.game === "mind") this.armSweep();
      await this.ctx.storage.put("s", s);
      // Re-assert the sweep alarm on every commit, because a reveal alarm may have replaced it.
      if (s.game === "mind" && s.phase === "play" && s.sweepAt) await this.ctx.storage.setAlarm(Math.max(s.sweepAt, Date.now() + 250));
    }
    for (const ws of this.ctx.getWebSockets()) {
      const a = ws.deserializeAttachment();
      if (a && s?.players[a.pid]) try { ws.send(JSON.stringify(this.view(a.pid))); } catch {}
    }
  }

  async join(ws, m) {
    const pid = String(m.pid || "").slice(0, 40);
    const name = String(m.name || "").trim().slice(0, 14) || "Player";
    if (!pid) return;
    let s = this.s;
    if (!s) {
      if (!m.create) return this.err(ws, "none", "No room with that code");
      s = this.s = { game: "mind", phase: "lobby", players: {}, host: pid, level: 1, max: 10, lives: 3, ml: 3, top: null, log: [], reveal: null, over: null };
    } else if (m.create && !s.players[pid] && this.ids().length) {
      return this.err(ws, "taken", "Code already in use");
    }
    const ps = s.players;
    if (!ps[pid]) {
      if (s.phase !== "lobby") return this.err(ws, "started", "That game has already started");
      if (this.ids().length >= MAX) return this.err(ws, "full", "That room is full");
      const used = new Set(Object.values(ps).map((p) => p.c));
      let c = 0;
      while (used.has(c)) c++;
      ps[pid] = { name, c, hand: [], on: true };
    }
    ps[pid].on = true; ps[pid].out = false;
    ws.serializeAttachment({ pid });
    await this.commit();
  }

  async webSocketMessage(ws, raw) {
    let m;
    try { m = JSON.parse(raw); } catch { return; }
    if (m.t === "join") return this.join(ws, m);
    const a = ws.deserializeAttachment(), s = this.s;
    const me = a && s?.players[a.pid];
    if (!me) return;
    const pid = a.pid;
    if (this.ext(m, pid)) return this.flush();
    if (m.t === "start" && pid === s.host && s.phase === "lobby") {
      for (const [id, p] of Object.entries(s.players)) if (!p.on) delete s.players[id];
      if (this.ids().length < 2) return this.commit();
      this.deal(1, true);
    } else if (m.t === "play") this.play(pid);
    else if (m.t === "next" && s.phase === "reveal") this.advance();
    else if (m.t === "again" && s.phase === "over") {
      s.phase = "lobby"; s.over = null; s.top = null; s.log = []; s.reveal = null;
      for (const p of Object.values(s.players)) p.hand = [];
    } else if (m.t === "leave") {
      if (s.phase === "lobby") delete s.players[pid]; else me.on = false;
      ws.serializeAttachment({});
    } else return;
    if (this.alarmNeeded) {
      this.alarmNeeded = false;
      await this.ctx.storage.setAlarm(Date.now() + 7000);
    }
    await this.commit();
  }

  async alarm() {
    if (this.s && this.s.game !== "mind") { this.tick(); return this.flush(); }
    const s = this.s;
    if (s?.phase === "reveal") this.advance();
    else if (s?.phase === "play" && s.sweepAt && Date.now() >= s.sweepAt - 200) { this.sweep(); s.sweepAt = null; }
    await this.commit();
  }

  async drop(ws) {
    const a = ws.deserializeAttachment(), p = a && this.s?.players[a.pid];
    if (!p) return;
    const another = this.ctx.getWebSockets().some((w) => w !== ws && w.deserializeAttachment()?.pid === a.pid);
    if (!another) p.on = false;
    await this.flush();
  }

  // ---------- shared plumbing for the extra games ----------
  ext(m, pid) {
    const s = this.s, g = s.game;
    if (m.t === "pick" && pid === s.host && s.phase === "lobby" && MIN[m.game]) { s.game = m.game; return true; }
    if (m.t === "opt" && pid === s.host && s.phase === "lobby" && ["fun", "family", "spicy"].includes(m.v)) { s.mode = m.v; return true; }
    if (g === "mind") return false;
    if (m.t === "start" && pid === s.host && s.phase === "lobby") {
      for (const [id, p] of Object.entries(s.players)) if (!p.on) delete s.players[id];
      if (this.ids().length >= MIN[g]) this[{ mlt: "mltStart", mafia: "mfStart", imp: "impStart", pick: "pickStart", wwi: "wwiStart", spec: "specStart", santa: "santaStart", mem: "memStart", dice: "diceStart", bomb: "bombStart", clock: "clockStart" }[g]]();
    } else if (m.t === "vote" && g === "mlt") this.mltVote(pid, m.to);
    else if (m.t === "vote" && g === "imp") this.impVote(pid, m.to);
    else if (m.t === "go" && g === "imp" && pid === s.host) this.impGo();
    else if (m.t === "vote" && g === "pick") this.pickVote(pid, m.to);
    else if (m.t === "vote" && g === "wwi") this.wwiGuess(pid, m.to);
    else if (m.t === "say" && g === "wwi") this.wwiAnswer(pid, m.text);
    else if (m.t === "dial" && g === "spec") this.specGuess(pid, +m.v);
    else if (m.t === "seen" && g === "santa") this.santaSeen(pid);
    else if (m.t === "done" && g === "santa") this.santaDone(pid);
    else if ((m.t === "found" || m.t === "fin") && g === "mem") this.memProgress(pid, m);
    else if (m.t === "vote" && g === "bomb") this.bombPass(pid, m.to);
    else if (m.t === "stop" && g === "clock") this.clockStop(pid, +m.ms);
    else if (m.t === "bid" && g === "dice") this.diceBid(pid, m.q, m.f);
    else if (m.t === "liar" && g === "dice") this.diceLiar(pid);
    else if (m.t === "redraw" && g === "santa" && pid === s.host && s.phase === "play") this.santaRedraw();
    else if (g === "mafia" && (m.t === "act" || m.t === "cast")) this.mfAct(pid, m);
    return m.t !== "again" && m.t !== "leave";
  }

  async flush() {
    if (this.alarmIn) { const ms = this.alarmIn; this.alarmIn = 0; await this.ctx.storage.setAlarm(Date.now() + ms); }
    await this.commit();
  }

  tick() {
    const s = this.s;
    if (s.game === "mlt") {
      if (s.phase === "play") this.mltReveal();
      else if (s.phase === "reveal") {
        if (++s.mlt.r >= s.mlt.prompts.length) { s.phase = "over"; s.over = "done"; } else this.mltRound();
      }
    } else if (s.game === "mafia") this.mfTick();
    else if (s.game === "imp") this.impTick();
    else if (s.game === "pick") this.pickTick();
    else if (s.game === "wwi") this.wwiTick();
    else if (s.game === "spec") this.specTick();
    else if (s.game === "mem") this.memTick();
    else if (s.game === "dice") this.diceTick();
    else if (s.game === "bomb") this.bombTick();
    else if (s.game === "clock") this.clockTick();
  }

  gview(pid) {
    const s = this.s, g = s.game, o = { game: g };
    if (g === "mlt" && s.mlt) {
      const m = s.mlt;
      o.mlt = { r: m.r, n: m.prompts.length, q: m.prompts[m.r], voted: Object.keys(m.votes), mine: m.votes[pid] || null, res: s.phase === "lobby" ? null : m.res, tot: m.tot };
    } else if (g === "mafia" && s.mf) {
      const f = s.mf, role = f.roles[pid], seeAll = s.phase === "over" || !f.alive[pid];
      o.mf = {
        role, alive: f.alive, rnd: f.rnd,
        mine: s.phase === "night" ? f.acts[pid] || null : s.phase === "day" ? f.votes[pid] || null : null,
        allies: role === "mafia" ? Object.keys(f.roles).filter((id) => f.roles[id] === "mafia") : [],
        dawn: s.phase === "dawn" || s.phase === "day" ? f.dawn : null,
        out: s.phase === "verdict" ? f.out : null,
        inv: role === "detective" ? f.inv : null,
        roles: seeAll ? f.roles : null,
        done: Object.keys(s.phase === "night" ? f.acts : f.votes).length,
      };
    } else if (g === "imp" && s.imp) {
      const m = s.imp, me = pid === m.who, rev = s.phase === "reveal";
      o.imp = {
        r: m.r, n: m.n, cat: m.cat, imposter: me, word: me && !rev ? null : m.word, order: m.order,
        voted: Object.keys(m.votes), mine: m.votes[pid] || null, res: rev ? m.res : null, who: rev ? m.who : null, pts: m.pts,
      };
    } else if (g === "pick" && s.pick) {
      const m = s.pick, cur = m.pairs[Math.min(m.r, m.pairs.length - 1)]; // m.r is past the last round on the results screen
      o.pick = { r: m.r, n: m.n, pair: [cur.a, cur.b], head: cur.h || null, voted: Object.keys(m.votes).length, mine: m.votes[pid] ?? null, res: s.phase === "reveal" ? m.res : null, alone: m.alone };
    } else if (g === "wwi" && s.wwi) {
      const m = s.wwi, cur = m.order[m.k], v = s.phase === "vote" || s.phase === "reveal";
      o.wwi = {
        r: m.r, n: m.n, mode: m.mode, q: m.prompts[m.r], got: Object.keys(m.answers).length, mine: pid in m.answers, mineText: m.answers[pid] || null,
        text: v ? m.answers[cur] : null, k: m.k, of: m.order.length, mineIs: cur === pid, voted: Object.keys(m.guesses), guess: m.guesses[pid] || null,
        res: s.phase === "reveal" ? m.res : null, pts: m.pts,
      };
    } else if (g === "spec" && s.spec) {
      const m = s.spec, rev = s.phase === "reveal";
      o.spec = {
        r: m.r, n: m.n, pole: m.poles[m.r], giver: m.giver, target: pid === m.giver || rev ? m.target : null,
        done: Object.keys(m.guesses).length, mine: m.guesses[pid] ?? null, guesses: rev ? m.guesses : null, res: rev ? m.res : null, pts: m.pts,
      };
    } else if (g === "santa" && s.santa) {
      const m = s.santa;
      o.santa = { id: m.id, target: m.seen[pid] ? m.to[pid] || null : null, mine: !!m.seen[pid], seen: Object.keys(m.seen).length };
    } else if (g === "mem" && s.mem) {
      const m = s.mem, p = s.phase;
      o.mem = {
        r: m.r, n: m.n, k: m.board.length / 2, look: m.look, board: p === "play" || p === "vote" ? m.board : null,
        left: p === "vote" ? Math.max(0, m.end - Date.now()) : 0, dur: 90000, found: m.found, finished: Object.keys(m.done),
        res: p === "reveal" ? m.res : null, pts: m.pts,
      };
    } else if (g === "dice" && s.dice) {
      const m = s.dice, al = this.diceAlive();
      o.dice = {
        n: m.n, turn: al[m.turn] || null, bid: m.bid, mine: m.hands[pid] || [], total: al.reduce((a, id) => a + m.n[id], 0),
        res: s.phase === "reveal" ? m.res : null, winner: m.winner,
      };
    } else if (g === "bomb" && s.bomb) {
      const m = s.bomb;
      o.bomb = { r: m.r, n: m.n, holder: m.holder, prev: m.prev, hits: m.hits, boom: s.phase === "reveal" ? m.boom : null };
    } else if (g === "clock" && s.clock) {
      const m = s.clock;
      o.clock = { r: m.r, n: m.n, target: m.targets[m.r], done: Object.keys(m.stops).length, mine: pid in m.stops, res: s.phase === "reveal" ? m.res : null, pts: m.pts };
    }
    return o;
  }

  async webSocketClose(ws) { try { ws.close(); } catch {} await this.drop(ws); }
  async webSocketError(ws) { await this.drop(ws); }
}

// Each game lives in src/games and adds its methods to the room.
for (const G of [Mind, MostLikelyTo, Mafia, Imposter, PickASide, WhoWroteIt, Spectrum, Santa, Memory, LiarsDice, Bomb, StopClock, Night]) {
  for (const k of Object.getOwnPropertyNames(G.prototype)) if (k !== "constructor") Room.prototype[k] = G.prototype[k];
}
