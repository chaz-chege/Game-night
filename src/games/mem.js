// Pair Up: everyone gets the same board of paired icons. Peek for a few seconds, then uncover the pairs on your own phone.
// Players race at the same time, so nobody waits for a turn. The server tracks progress and finish times.
import { shuffle } from "./util.js";

const ICONS = ["🍎", "🍌", "🍇", "🥕", "🌽", "🚗", "🚌", "✈️", "🚲", "⚽", "🏀", "🎸", "🥁", "📱", "💡", "🔑", "🎒", "☂️", "👓", "👟",
  "⌚", "📷", "🎈", "🎁", "🔔", "📺", "✂️", "🔨", "🛒", "🐓", "🐄", "🐐", "🐘", "🦁", "🐒", "🥚", "🍋", "🎩"];
const SIZES = [6, 8, 10, 12]; // pairs per board
const HUNT_MS = 90000;

export class Memory {
  memStart() {
    const s = this.s, pts = {};
    for (const id of this.ids()) pts[id] = 0;
    s.mem = { r: 0, n: SIZES.length, pts, board: [], found: {}, done: {}, t0: 0, end: 0, look: 0, res: null };
    this.memRound();
  }
  memRound() {
    const s = this.s, m = s.mem, k = SIZES[m.r], icons = shuffle([...ICONS]).slice(0, k);
    m.board = shuffle([...icons, ...icons]); m.found = {}; m.done = {}; m.res = null;
    m.look = Math.max(2500, 3000 + k * 500 - m.r * 700);
    s.phase = "play"; this.alarmIn = m.look; // "play" is the peek, "vote" is the hunt
  }
  memProgress(pid, msg) {
    const s = this.s, m = s.mem, k = m.board.length / 2;
    if (s.phase !== "vote" || pid in m.done) return;
    if (msg.t === "found") m.found[pid] = Math.max(m.found[pid] || 0, Math.min(k, Math.floor(+msg.n) || 0));
    else if (msg.t === "fin" && (m.found[pid] || 0) >= k) m.done[pid] = { ms: Date.now() - m.t0, flips: Math.max(k, Math.min(999, Math.floor(+msg.flips) || k)) };
    if (this.ids().every((id) => id in m.done)) this.memReveal();
  }
  memReveal() {
    const s = this.s, m = s.mem, fin = Object.entries(m.done).sort((a, b) => a[1].ms - b[1].ms), bonus = [3, 2, 1];
    const rows = this.ids().map((id) => {
      const i = fin.findIndex(([x]) => x === id), found = m.found[id] || 0, pts = found + (i >= 0 ? bonus[i] || 0 : 0);
      m.pts[id] = (m.pts[id] || 0) + pts;
      return { id, found, ms: m.done[id]?.ms ?? null, flips: m.done[id]?.flips ?? null, pts };
    }).sort((a, b) => b.pts - a.pts);
    m.res = { rows, k: m.board.length / 2 };
    s.phase = "reveal"; this.alarmIn = 8000;
  }
  memTick() {
    const s = this.s, m = s.mem;
    if (s.phase === "play") { m.t0 = Date.now(); m.end = m.t0 + HUNT_MS; s.phase = "vote"; this.alarmIn = HUNT_MS; }
    else if (s.phase === "vote") this.memReveal();
    else if (s.phase === "reveal") { if (++m.r >= m.n) { s.phase = "over"; s.over = "done"; } else this.memRound(); }
  }
}
