// Stop the Clock: the counter hides after two seconds. Stop it as close to the target as you can.
// Each phone measures its own elapsed time, so network delay never decides the winner.
import { shuffle } from "./util.js";

const TARGETS = [5, 7, 8, 10, 12];

export class StopClock {
  clockStart() {
    const s = this.s, pts = {};
    for (const id of this.ids()) pts[id] = 0;
    s.clock = { r: 0, n: 3, targets: shuffle([...TARGETS]).slice(0, 3), show: [3, 1, 0], pts, stops: {}, res: null };
    this.clockRound();
  }
  clockRound() { const s = this.s, m = s.clock, sh = m.show[m.r]; m.stops = {}; m.res = null; s.lv = `Level ${m.r + 1}`; s.tw = sh ? `Counter hides after ${sh}s` : "Blind round"; s.phase = "play"; this.alarmIn = (m.targets[m.r] + 12) * 1000; }
  clockStop(pid, ms) {
    const s = this.s, m = s.clock;
    if (s.phase !== "play" || pid in m.stops || !Number.isFinite(ms) || ms < 0 || ms > 60000) return;
    m.stops[pid] = Math.round(ms);
    if (this.ids().every((id) => id in m.stops)) this.clockReveal();
  }
  clockReveal() {
    const s = this.s, m = s.clock, t = m.targets[m.r] * 1000, pts = [3, 2, 1];
    const rows = this.ids().map((id) => ({ id, ms: m.stops[id] ?? null, diff: id in m.stops ? Math.abs(m.stops[id] - t) : Infinity }))
      .sort((a, b) => a.diff - b.diff).map((r, i) => ({ ...r, diff: Number.isFinite(r.diff) ? r.diff : null, pts: r.ms === null ? 0 : pts[i] || 0 }));
    for (const r of rows) m.pts[r.id] = (m.pts[r.id] || 0) + r.pts;
    m.res = { target: t, rows };
    s.phase = "reveal"; this.alarmIn = 8000;
  }
  clockTick() {
    const s = this.s, m = s.clock;
    if (s.phase === "play") this.clockReveal();
    else if (s.phase === "reveal") { if (++m.r >= m.n) { s.phase = "over"; s.over = "done"; } else this.clockRound(); }
  }
}
