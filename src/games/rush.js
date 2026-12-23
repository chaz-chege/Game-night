// Sleigh Rush: everyone mashes their own phone. Green means go; tapping on red slides you backwards.
export const RUSH_GOAL = 80;
const RUSH_MS = 60000;

export class Rush {
  rushStart() {
    const s = this.s, pts = {};
    for (const id of this.ids()) pts[id] = 0;
    s.rush = { r: 0, n: 3, pts, pos: {}, fin: [], green: true, end: 0, res: null };
    this.rushRound();
  }
  rushRound() {
    const s = this.s, m = s.rush;
    m.pos = {}; m.fin = []; m.res = null; m.green = false; m.wait = true; m.end = Date.now() + RUSH_MS;
    for (const id of this.ids()) m.pos[id] = 0;
    s.tw = m.r === 2 ? "Final race: double points" : null;
    s.phase = "play"; this.alarmIn = 3000; // get ready, then the first green
  }
  // Phones send taps in small batches. Caps keep a glitchy or cheeky phone from teleporting.
  rushTap(pid, n, bad) {
    const s = this.s, m = s.rush;
    if (s.phase !== "play" || m.wait || !(pid in m.pos) || m.fin.includes(pid)) return;
    const up = Math.max(0, Math.min(8, Math.floor(+n) || 0)), down = Math.max(0, Math.min(4, Math.floor(+bad) || 0)) * 4;
    m.pos[pid] = Math.max(0, Math.min(RUSH_GOAL, m.pos[pid] + up - down));
    if (m.pos[pid] >= RUSH_GOAL) {
      m.fin.push(pid);
      if (m.fin.length >= Math.min(3, this.ids().length)) this.rushReveal();
    }
  }
  rushReveal() {
    const s = this.s, m = s.rush, mult = m.r === 2 ? 2 : 1;
    const order = [...m.fin, ...this.ids().filter((id) => !m.fin.includes(id)).sort((a, b) => m.pos[b] - m.pos[a])];
    m.res = order.map((id, i) => ({ id, pts: ([3, 2, 1][i] || 0) * mult }));
    for (const r of m.res) m.pts[r.id] = (m.pts[r.id] || 0) + r.pts;
    s.phase = "reveal"; this.alarmIn = 6000;
  }
  rushTick() {
    const s = this.s, m = s.rush;
    if (s.phase === "play") {
      if (Date.now() >= m.end) return this.rushReveal();
      m.wait = false; m.green = !m.green;
      this.alarmIn = m.green ? 2200 + Math.random() * 3000 : 1200 + Math.random() * 1100;
    } else if (s.phase === "reveal") { if (++m.r >= m.n) { s.phase = "over"; s.over = "done"; } else this.rushRound(); }
  }
}
