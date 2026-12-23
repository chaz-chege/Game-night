// Bomb Pass: a hidden fuse is burning. Whoever holds the bomb when it blows takes a hit. Fewest hits wins.
import { shuffle } from "./util.js";

export class Bomb {
  bombStart() {
    const s = this.s, hits = {};
    for (const id of this.ids()) hits[id] = 0;
    s.bomb = { r: 0, n: 5, hits, holder: null, prev: null, boom: null };
    this.bombRound();
  }
  bombRound() {
    const s = this.s, m = s.bomb;
    m.holder = shuffle(this.ids())[0]; m.prev = null; m.boom = null;
    const lo = Math.max(6000, 14000 - m.r * 2000), hi = Math.max(14000, 30000 - m.r * 4000); // each round burns faster
    m.fuse = lo + Math.floor(Math.random() * (hi - lo)); s.tw = m.r ? "Shorter fuse" : null;
    s.phase = "play"; this.alarmIn = m.fuse; // the fuse is the alarm, so passing never resets it
  }
  bombPass(pid, to) {
    const s = this.s, m = s.bomb;
    if (s.phase !== "play" || m.holder !== pid || to === pid || to === m.prev || !s.players[to]?.on) return;
    m.prev = pid; m.holder = to;
  }
  bombTick() {
    const s = this.s, m = s.bomb;
    if (s.phase === "play") { m.hits[m.holder] = (m.hits[m.holder] || 0) + 1; m.boom = m.holder; s.phase = "reveal"; this.alarmIn = 5000; }
    else if (s.phase === "reveal") { if (++m.r >= m.n) { s.phase = "over"; s.over = "done"; } else this.bombRound(); }
  }
}
