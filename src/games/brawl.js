// The brawl: phones are joysticks and the big screen is the arena. The screen runs the action and reports who lasted longest.
export class Brawl {
  brawlStart() { const s = this.s, pts = {}; for (const id of this.ids()) pts[id] = 0; s.brawl = { r: 0, n: 3, pts, res: null }; this.brawlRound(); }
  brawlRound() { const s = this.s, m = s.brawl; m.res = null; s.tw = m.r === m.n - 1 ? "Final round: double points" : null; s.phase = "play"; this.alarmIn = 95000; }
  // order runs from the last one standing to the first one out.
  brawlResult(order) {
    const s = this.s, m = s.brawl; if (s.game !== "brawl" || s.phase !== "play" || !Array.isArray(order)) return;
    const seen = [...new Set(order)].filter((id) => s.players[id]), x = m.r === m.n - 1 ? 2 : 1; if (!seen.length) return;
    m.res = seen.map((id, i) => ({ id, pts: ([3, 2, 1][i] || 0) * x })); for (const r of m.res) m.pts[r.id] = (m.pts[r.id] || 0) + r.pts;
    s.phase = "reveal"; this.alarmIn = 6000;
  }
  brawlTick() { const s = this.s, m = s.brawl; if (s.phase === "play") { m.res = []; s.phase = "reveal"; this.alarmIn = 4000; } else if (s.phase === "reveal") { if (++m.r >= m.n) { s.phase = "over"; s.over = "done"; } else this.brawlRound(); } }
  brawlView() { const m = this.s.brawl; return { r: m.r, n: m.n, res: m.res, pts: m.pts }; }
}
