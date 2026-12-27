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
import { Bomb } from "./games/bomb.js";
import { StopClock } from "./games/clock.js";
import { Night } from "./games/night.js";
import { Rush, RUSH_GOAL } from "./games/rush.js";
import { Quiz } from "./games/quiz.js";
import { Fib } from "./games/fib.js";
import { Clash } from "./games/clash.js";
import { Doodle } from "./games/doodle.js";
import { Brawl } from "./games/brawl.js";
import { Board } from "./games/board.js";
import { ActItOut } from "./games/act.js";
import { recall } from "./games/util.js";
import { addCounts, cleanCounts } from "./games/count.js";

const MAX = 12;
const MIN = { mind: 2, mlt: 3, mafia: 5, imp: 3, pick: 3, wwi: 3, spec: 3, santa: 3, mem: 2, bomb: 3, clock: 2, act: 3, rush: 2, quiz: 2, fib: 3, clash: 3, doodle: 4, brawl: 2, snakes: 2, tycoon: 2, tally: 2 };
const OCCASIONS = ["xmas", "ny", "bday", "any"];
const REACTIONS = 6;
const NIGHT = 6 * 3600e3; // scores older than this belong to another evening
const GRACE = 60000; // somebody who looked at another app for less than this still gets dealt into the next game
const clean = (s, n) => String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, n);

export default {
  async fetch(req, env, ctx) {
    const u = new URL(req.url);
    if (u.pathname === "/api/count") {
      if (req.method !== "POST" || req.headers.get("Origin") !== u.origin) return new Response(null, { status: 403 });
      const body = await req.text(); let list = null;
      if (body.length < 500) try { list = JSON.parse(body); } catch {}
      ctx.waitUntil(addCounts(env, cleanCounts(list)));
      return new Response(null, { status: 204 });
    }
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
      if (this.s && !MIN[this.s.game]) { this.s.game = "rush"; this.s.phase = "lobby"; } // also covers rooms saved mid-way through a retired game
    });
  }

  async fetch() {
    const [client, server] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(server);
    return new Response(null, { status: 101, webSocket: client });
  }

  // The big screen (a tablet, laptop or TV) watches the room without being a player.
  screens() { return this.ctx.getWebSockets().filter((w) => w.deserializeAttachment()?.screen); }
  here() { return this.ids().filter((id) => this.s.players[id].on); }
  ids() { return Object.keys(this.s.players); }
  empty() { return Object.values(this.s.players).every((p) => !p.hand.length); }
  err(ws, kind, msg) { try { ws.send(JSON.stringify({ t: "err", kind, msg })); } catch {} }

  view(pid) {
    const s = this.s;
    return {
      t: "state", you: pid, screen: this.screens().length > 0, phase: s.phase, host: s.host, level: s.level, max: s.max,
      lives: s.lives, ml: s.ml, top: s.top, log: s.log, reveal: s.reveal, over: s.over,
      players: Object.entries(s.players).map(([id, p]) => ({ id, name: p.name, c: p.c, on: p.on, n: p.hand.length })),
      note: s.note || null, lv: s.lv || null, tw: s.tw || null, theme: s.theme || "any",
      mode: s.mode || "family",
      night: s.night || {}, gain: s.phase === "over" ? s.gain || {} : {}, crown: s.crown || null, last: s.last ? { win: s.last.win, s: s.last.s } : null,
      ...this.gview(pid),
      hand: s.players[pid]?.hand || [], // only your own hand is ever sent to you
    };
  }

  // Takes a place in the room. Points are kept by id, so a player who drops out and returns keeps their score.
  sit(ws, pid, name) {
    const s = this.s, ps = s.players, used = new Set(Object.values(ps).map((p) => p.c)), old = s.past?.[pid]?.c;
    let c = 0; while (used.has(c)) c++;
    ps[pid] = { name, c: old !== undefined && !used.has(old) ? old : c, hand: [], on: true };
    ws.serializeAttachment({ pid });
  }
  // People who arrived during a game wait on this list, and sit down as soon as the room is back in the lobby.
  waiting() { return this.ctx.getWebSockets().filter((w) => w.deserializeAttachment()?.wait); }
  // Before a game starts, let go of anyone who has been gone for a while. Their name is remembered so they can come back.
  clearOut() {
    const s = this.s;
    for (const [id, p] of Object.entries(s.players)) if (!p.on && (p.left || Date.now() - (p.off || 0) > GRACE)) { (s.past ||= {})[id] = { name: p.name, c: p.c }; delete s.players[id]; }
  }

  // Puts tonight's scores away and starts from zero. The last night is kept so the host can bring it back.
  closeNight() {
    const s = this.s, rows = this.standings(); if (rows.length) s.last = { win: rows.filter((r) => r.s === rows[0].s).map((r) => r.name), s: rows[0].s, night: s.night };
    s.night = {}; s.gain = {}; s.nightAt = 0; s.crown = null;
  }
  standings() { const s = this.s; return Object.entries(s.night || {}).filter(([id, n]) => n > 0 && (s.players[id] || s.past?.[id])).map(([id, n]) => { const p = s.players[id] || s.past[id]; return { name: p.name, c: p.c, s: n }; }).sort((a, b) => b.s - a.s); }
  // Called whenever somebody arrives. A room opened again tomorrow should not carry yesterday's scores.
  newDay() { const s = this.s; if (!s?.nightAt || Date.now() - s.nightAt < NIGHT) return; if (s.phase === "over") this.toLobby(); this.closeNight(); }

  toLobby() { const s = this.s; s.phase = "lobby"; s.over = null; s.top = null; s.log = []; s.reveal = null; s.sweepAt = null; for (const p of Object.values(s.players)) p.hand = []; s.held = false; }

  async commit() {
    const s = this.s;
    if (s) {
      if (s.phase === "lobby") for (const w of this.waiting()) {
        const a = w.deserializeAttachment();
        if (this.ids().length < MAX) this.sit(w, a.pid, a.name);
      }
      if (s.owner === undefined) s.owner = s.host;
      if (s.players[s.owner]?.on) s.host = s.owner; // whoever opened the room gets it back when they return
      const h = s.players[s.host];
      if (!h || !h.on) {
        const next = Object.entries(s.players).find(([, p]) => p.on);
        if (next) { s.host = next[0]; s.owner ??= next[0]; }
      }
      if (s.phase === "lobby") s.counted = false;
      else if (!s.counted) { s.counted = true; this.ctx.waitUntil?.(addCounts(this.env, [["play", "room:" + s.game], ["people", "room", this.here().length || 1]])); }
      if (s.phase !== "over") s.awarded = false;
      else if (!s.awarded) { s.awarded = true; this.award(); }
      if (s.game === "mind") this.armSweep();
      // Between games every phone learns what has been asked, ready for the next room. Never during one: it would give secret words away.
      const tell = s.tell && ["lobby", "over"].includes(s.phase) ? JSON.stringify({ t: "seen", seen: s.seen }) : null;
      if (tell) { s.tell = false; for (const w of this.ctx.getWebSockets()) { const a = w.deserializeAttachment(); if (a?.screen || s.players[a?.pid]) try { w.send(tell); } catch {} } }
      await this.ctx.storage.put("s", s);
      // Re-assert the sweep alarm on every commit, because a reveal alarm may have replaced it.
      if (s.game === "mind" && s.phase === "play" && s.sweepAt) await this.ctx.storage.setAlarm(Math.max(s.sweepAt, Date.now() + 250));
    }
    for (const ws of this.ctx.getWebSockets()) {
      const a = ws.deserializeAttachment();
      if (s && a?.wait) try { ws.send(JSON.stringify({ t: "wait", game: s.game, theme: s.theme || "any", names: Object.values(s.players).map((p) => p.name) })); } catch {}
      else if (s && a && (a.screen || s.players[a.pid])) try { ws.send(JSON.stringify(this.view(a.screen ? null : a.pid))); } catch {}
    }
  }

  newRoom(m, host) { return { theme: OCCASIONS.includes(m.theme) ? m.theme : "any", game: "rush", phase: "lobby", players: {}, host, level: 1, max: 10, lives: 3, ml: 3, top: null, log: [], reveal: null, over: null }; }
  async joinScreen(ws, m) {
    if (!this.s) { if (!m.create) return this.err(ws, "none", "No room with that code"); this.s = this.newRoom(m, null); }
    else if (m.create && (this.ids().length || this.screens().length)) return this.err(ws, "taken", "Code already in use");
    this.newDay(); recall(this.s, m.seen); ws.serializeAttachment({ screen: true });
    if (this.s.game === "brawl" && this.s.phase === "play") this.alarmIn = 95000; // a reopened screen starts the round again, so give it a full round
    await this.flush();
  }
  async join(ws, m) {
    let pid = String(m.pid || "").slice(0, 40);
    const name = String(m.name || "").trim().slice(0, 14) || "Player";
    if (!pid) return;
    let s = this.s;
    if (!s) {
      if (!m.create) return this.err(ws, "none", "No room with that code");
      s = this.s = this.newRoom(m, pid);
    } else if (m.create && !s.players[pid] && (this.ids().length || this.screens().length)) {
      return this.err(ws, "taken", "Code already in use");
    }
    this.newDay();
    const ps = s.players;
    // Same name, different browser: a link opened inside WhatsApp does not share storage with the phone's own browser.
    if (!ps[pid] && !s.past?.[pid] && name !== "Player") {
      const same = (p) => p.name.toLowerCase() === name.toLowerCase(), taken = (id) => ps[id] || this.waiting().some((w) => w.deserializeAttachment().pid === id);
      const seat = Object.keys(ps).find((id) => !ps[id].on && same(ps[id])) || Object.keys(s.past || {}).find((id) => !taken(id) && same(s.past[id]));
      if (seat) { pid = seat; try { ws.send(JSON.stringify({ t: "seat", pid })); } catch {} }
    }
    if (!ps[pid]) {
      if (this.ids().length >= MAX) return this.err(ws, "full", "That room is full");
      if (s.phase !== "lobby") { ws.serializeAttachment({ pid, name, wait: true }); if (Object.values(ps).every((p) => !p.on && Date.now() - (p.off || 0) > GRACE)) this.toLobby(); return this.commit(); }
      this.sit(ws, pid, name);
    }
    Object.assign(ps[pid], { on: true, out: false, left: false });
    ws.serializeAttachment({ pid }); recall(s, m.seen);
    if (s.held) { s.held = false; this.alarmIn = 4000; if (s.game === "mind" && s.phase === "play") { s.sweepAt = Date.now() + 20000; this.alarmIn = 0; } } // somebody is back, so the game carries on
    else if (s.phase === "play" && globalThis.Boards?.[s.game] && Boards[s.game].turn(s[s.game]) === pid) this.boardClock(s.game); // back in time for their own turn
    await this.flush();
  }

  async webSocketMessage(ws, raw) {
    let m;
    try { m = JSON.parse(raw); } catch { return; }
    if (m.t === "join") return this.join(ws, m);
    if (m.t === "screen") return this.joinScreen(ws, m);
    const a = ws.deserializeAttachment(), s = this.s;
    if (a?.screen && m.t === "result" && s?.game === "brawl") { this.brawlResult(m.order); return this.flush(); }
    // The screen can do what the host can do, and nothing that belongs to one player.
    const pid = a?.screen ? (["pick", "opt", "theme", "start", "stop!", "again", "next", "nextc", "go", "done", "redraw", "crown", "uncrown", "fresh", "oldnight"].includes(m.t) ? s?.host : null) : a?.pid;
    const me = pid && s?.players[pid];
    if (!me) { if (a?.screen && s && ["theme", "pick", "opt"].includes(m.t)) { this.ext(m, s.host); return this.flush(); } return; }
    if (m.t === "joy") { // joystick movement goes straight to the screen and is never stored
      if (s.game === "brawl" && s.phase === "play") { const c = (v) => Math.max(-1, Math.min(1, +v || 0)), o = JSON.stringify({ t: "joy", from: pid, x: c(m.x), y: c(m.y), f: m.f ? 1 : 0 }); for (const w of this.screens()) try { w.send(o); } catch {} }
      return;
    }
    if (m.t === "react") return this.react(ws, pid, m.e);
    if (this.ext(m, pid)) return this.flush();
    if (m.t === "start" && pid === s.host && s.phase === "lobby") {
      this.clearOut();
      if (this.ids().length < 2) return this.commit();
      this.deal(1, true);
    } else if (m.t === "play") this.play(pid);
    else if (m.t === "next" && s.phase === "reveal") this.advance();
    else if (m.t === "again" && s.phase === "over") {
      s.phase = "lobby"; s.over = null; s.top = null; s.log = []; s.reveal = null;
      for (const p of Object.values(s.players)) p.hand = [];
    } else if (m.t === "leave") {
      if (s.phase === "lobby") { (s.past ||= {})[pid] = { name: me.name, c: me.c }; delete s.players[pid]; } else { me.on = false; me.left = true; me.off = Date.now(); }
      if (s.owner === pid) s.owner = null; // leaving on purpose hands the room over for good
      ws.serializeAttachment({});
    } else return;
    if (this.alarmNeeded) {
      this.alarmNeeded = false;
      await this.ctx.storage.setAlarm(Date.now() + 7000);
    }
    await this.commit();
  }

  // Reactions float across every phone. Nothing is stored, and each phone gets at most four a second.
  react(ws, pid, e) {
    if (!Number.isInteger(e) || e < 0 || e >= REACTIONS) return;
    const now = Date.now();
    this.reacted ||= new Map();
    if (now - (this.reacted.get(pid) || 0) < 250) return;
    this.reacted.set(pid, now);
    for (const w of this.ctx.getWebSockets()) if (w.deserializeAttachment()?.screen || this.s.players[w.deserializeAttachment()?.pid]) try { w.send(JSON.stringify({ t: "react", from: pid, e })); } catch {}
  }

  async alarm() {
    // Nobody is looking. Hold the game where it is instead of playing it to the end and handing out points.
    if (this.s && !["lobby", "over"].includes(this.s.phase) && !this.here().length) {
      if (this.waiting().length) { this.toLobby(); return this.commit(); } // everyone who was playing has gone, so let the newcomers have the room
      this.s.held = true; return this.ctx.storage.put("s", this.s);
    }
    if (this.s && this.s.game !== "mind") { this.tick(); return this.flush(); }
    const s = this.s;
    if (s?.phase === "reveal") this.advance();
    else if (s?.phase === "play" && s.sweepAt && Date.now() >= s.sweepAt - 200) { this.sweep(); s.sweepAt = null; }
    await this.commit();
  }

  async drop(ws) {
    const a = ws.deserializeAttachment();
    if (a?.screen) { try { ws.serializeAttachment({}); } catch {} return this.flush(); }
    const p = a && this.s?.players[a.pid];
    if (!p) return;
    const another = this.ctx.getWebSockets().some((w) => w !== ws && w.deserializeAttachment()?.pid === a.pid);
    if (!another) {
      p.on = false; p.off = Date.now();
      // The same person may already be back on another browser, waiting for this old connection to die.
      const w = this.waiting().find((x) => x.deserializeAttachment().name.toLowerCase() === p.name.toLowerCase());
      if (w && !p.left) { w.serializeAttachment({ pid: a.pid }); Object.assign(p, { on: true, out: false }); try { w.send(JSON.stringify({ t: "seat", pid: a.pid })); } catch {} }
    }
    await this.flush();
  }

  // ---------- shared plumbing for the extra games ----------
  ext(m, pid) {
    const s = this.s, g = s.game;
    if (m.t === "pick" && pid === s.host && s.phase === "lobby" && MIN[m.game]) { s.game = m.game; return true; }
    if (m.t === "opt" && pid === s.host && s.phase === "lobby" && ["fun", "family", "spicy"].includes(m.v)) { s.mode = m.v; return true; }
    if (m.t === "theme" && pid === s.host && s.phase === "lobby" && OCCASIONS.includes(m.v)) { s.theme = m.v; if (m.v === "bday" && s.game === "santa") s.game = "rush"; return true; } // nobody runs a gift draw at a birthday
    if (pid === s.host && s.phase === "lobby") {
      if (m.t === "crown") { const rows = this.standings(); if (rows.length) s.crown = rows.slice(0, 3); return true; }
      if (m.t === "uncrown") { s.crown = null; return true; }
      if (m.t === "fresh") { this.closeNight(); return true; }
      if (m.t === "oldnight" && s.last && !this.standings().length) { s.night = s.last.night; s.nightAt = Date.now(); s.last = null; return true; }
      if (m.t === "start") s.crown = null;
    }
    if (m.t === "stop!" && pid === s.host && s.phase !== "lobby") { this.toLobby(); return true; }
    if (g === "mind") return false;
    if (m.t === "start" && pid === s.host && s.phase === "lobby") {
      this.clearOut();
      if (this.ids().length < MIN[g] || (g === "brawl" && !this.screens().length)) return true;
      s.lv = s.tw = null;
      if (this[g + "Msg"] || g === "brawl") this[g + "Start"](); else this[{ mlt: "mltStart", mafia: "mfStart", imp: "impStart", pick: "pickStart", wwi: "wwiStart", spec: "specStart", santa: "santaStart", mem: "memStart", bomb: "bombStart", clock: "clockStart", act: "actStart", rush: "rushStart", quiz: "quizStart" }[g]]();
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
    else if (m.t === "tap" && g === "rush") this.rushTap(pid, m.n, m.bad);
    else if (m.t === "vote" && g === "quiz") this.quizAnswer(pid, m.to);
    else if (m.t === "vote" && g === "act") this.actGot(pid, m.to);
    else if (m.t === "skip" && g === "act") this.actSkip(pid);
    else if (m.t === "redraw" && g === "santa" && pid === s.host && s.phase === "play") this.santaRedraw();
    else if (g === "mafia" && (m.t === "act" || m.t === "cast")) this.mfAct(pid, m);
    else if (this[g + "Msg"]) this[g + "Msg"](pid, m);
    return m.t !== "again" && m.t !== "leave";
  }

  async flush() {
    if (this.alarmIn) { const ms = this.alarmIn; this.alarmIn = 0; await this.ctx.storage.setAlarm(Date.now() + ms); }
    await this.commit();
  }

  tick() {
    const s = this.s;
    if (s.phase === "lobby" || s.phase === "over") return; // a timer left over from a game that was stopped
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
    else if (s.game === "bomb") this.bombTick();
    else if (s.game === "clock") this.clockTick();
    else if (s.game === "rush") this.rushTick();
    else if (s.game === "quiz") this.quizTick();
    else if (s.game === "act") this.actTick();
    else if (this[s.game + "Tick"]) this[s.game + "Tick"]();
  }

  gview(pid) {
    const s = this.s, g = s.game, o = { game: g };
    if (g === "mlt" && s.mlt) {
      const m = s.mlt;
      o.mlt = { rev: !!m.rev, r: m.r, n: m.prompts.length, q: m.prompts[m.r], voted: Object.keys(m.votes), mine: m.votes[pid] || null, res: s.phase === "lobby" ? null : m.res, tot: m.tot };
    } else if (g === "mafia" && s.mf) {
      const f = s.mf, role = f.roles[pid], seeAll = s.phase === "over" || (pid && !f.alive[pid]); // the big screen has no id and must not see roles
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
        r: m.r, n: m.n, cat: m.cat, imposter: me && !m.twin, word: !pid && !rev ? null : me && !rev ? m.twin : m.word, // with a twin word, the imposter is not told
        order: m.order,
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
    } else if (g === "bomb" && s.bomb) {
      const m = s.bomb;
      o.bomb = { r: m.r, n: m.n, holder: m.holder, prev: m.prev, hits: m.hits, boom: s.phase === "reveal" ? m.boom : null };
    } else if (g === "clock" && s.clock) {
      const m = s.clock;
      o.clock = { show: m.show[Math.min(m.r, m.n - 1)], r: m.r, n: m.n, target: m.targets[m.r], done: Object.keys(m.stops).length, mine: pid in m.stops, res: s.phase === "reveal" ? m.res : null, pts: m.pts };
    } else if (g === "rush" && s.rush) {
      const m = s.rush;
      o.rush = { r: m.r, n: m.n, goal: RUSH_GOAL, pos: m.pos, fin: m.fin, green: m.green, wait: !!m.wait, res: s.phase === "reveal" ? m.res : null, pts: m.pts };
    } else if (g === "quiz" && s.quiz) {
      const m = s.quiz, cur = m.qs[Math.min(m.r, m.n - 1)];
      o.quiz = { r: m.r, n: m.n, q: cur.q, o: cur.o, mine: m.ans[pid]?.i ?? null, done: Object.keys(m.ans).length, left: s.phase === "play" ? Math.max(0, m.t0 + 15000 - Date.now()) : 0, res: s.phase === "reveal" ? m.res : null, pts: m.pts };
    } else if (g === "act" && s.act) {
      const m = s.act;
      o.act = { r: m.r, n: m.n, actor: m.actor, word: pid === m.actor && s.phase === "play" ? m.word : null, got: m.got, left: s.phase === "play" ? Math.max(0, m.end - Date.now()) : 0, dur: 60000, pts: m.pts };
    }
    else if (s[g] && this[g + "View"]) o[g] = this[g + "View"](pid);
    return o;
  }

  async webSocketClose(ws) { try { ws.close(); } catch {} await this.drop(ws); }
  async webSocketError(ws) { await this.drop(ws); }
}

// Each game lives in src/games and adds its methods to the room.
for (const G of [Mind, MostLikelyTo, Mafia, Imposter, PickASide, WhoWroteIt, Spectrum, Santa, Memory, Bomb, StopClock, Night, ActItOut, Rush, Quiz, Fib, Clash, Doodle, Brawl, Board]) {
  for (const k of Object.getOwnPropertyNames(G.prototype)) if (k !== "constructor") Room.prototype[k] = G.prototype[k];
}
