// Mafia: secret roles, night actions, day vote.
import { shuffle } from "./util.js";
export class Mafia {
  alive() { return Object.keys(this.s.mf.alive).filter((id) => this.s.mf.alive[id]); }
  mfStart() {
    const s = this.s, ids = shuffle(this.ids()), nm = ids.length >= 10 ? 3 : ids.length >= 6 ? 2 : 1, roles = {}, alive = {};
    ids.forEach((id, i) => { roles[id] = i < nm ? "mafia" : i === nm ? "doctor" : i === nm + 1 ? "detective" : "villager"; alive[id] = true; });
    s.mf = { roles, alive, rnd: 1, acts: {}, votes: {}, dawn: null, out: null, inv: null };
    this.mfNight();
  }
  mfNight() { const f = this.s.mf; f.acts = {}; f.votes = {}; f.inv = null; this.s.phase = "night"; this.s.tw = null; this.alarmIn = 35000; }
  mfAct(pid, m) {
    const s = this.s, f = s.mf;
    if (!f || !f.alive[pid] || (m.to !== "skip" && !f.alive[m.to])) return;
    if (m.t === "act" && s.phase === "night") {
      if (f.acts[pid] || m.to === "skip" || (m.to === pid && f.roles[pid] !== "doctor")) return;
      if (f.roles[pid] === "mafia" && f.roles[m.to] === "mafia") return;
      f.acts[pid] = m.to;
      if (this.alive().every((id) => f.acts[id])) this.mfDawn();
    } else if (m.t === "cast" && s.phase === "day") {
      if (f.votes[pid] || m.to === pid) return;
      f.votes[pid] = m.to;
      if (this.alive().every((id) => f.votes[id])) this.mfVerdict();
    }
  }
  mfDawn() {
    const s = this.s, f = s.mf, r = f.roles, a = f.acts, al = this.alive(), hits = {};
    for (const id of al) if (r[id] === "mafia" && a[id]) hits[a[id]] = (hits[a[id]] || 0) + 1;
    const top = Math.max(0, ...Object.values(hits)), tg = Object.keys(hits).filter((k) => hits[k] === top);
    const target = tg.length ? tg[Math.floor(Math.random() * tg.length)] : null;
    const doc = al.find((id) => r[id] === "doctor"), det = al.find((id) => r[id] === "detective");
    const saved = !!(target && doc && a[doc] === target);
    f.inv = det && a[det] ? { to: a[det], mafia: r[a[det]] === "mafia" } : null;
    f.dawn = { dead: target && !saved ? target : null, saved };
    if (f.dawn.dead) f.alive[f.dawn.dead] = false;
    s.phase = "dawn"; this.alarmIn = 7000;
  }
  mfVerdict() {
    const s = this.s, f = s.mf, t = {};
    for (const v of Object.values(f.votes)) t[v] = (t[v] || 0) + 1;
    const top = Math.max(0, ...Object.values(t)), tg = Object.keys(t).filter((k) => t[k] === top);
    const out = tg.length === 1 && tg[0] !== "skip" ? tg[0] : null;
    if (out) f.alive[out] = false;
    f.out = { id: out, role: out ? f.roles[out] : null };
    s.phase = "verdict"; this.alarmIn = 7000;
  }
  mfCheck() {
    const s = this.s, f = s.mf, al = this.alive(), m = al.filter((id) => f.roles[id] === "mafia").length;
    if (!m) s.over = "town"; else if (m >= al.length - m) s.over = "mafia"; else return false;
    s.phase = "over";
    return true;
  }
  mfTick() {
    const s = this.s, f = s.mf;
    if (s.phase === "night") this.mfDawn();
    else if (s.phase === "dawn") { if (!this.mfCheck()) { s.phase = "day"; this.alarmIn = Math.max(45000, 90000 - (f.rnd - 1) * 15000); s.tw = f.rnd > 1 ? "Shorter day" : null; } }
    else if (s.phase === "day") this.mfVerdict();
    else if (s.phase === "verdict") { if (!this.mfCheck()) { f.rnd++; this.mfNight(); } }
  }

}
