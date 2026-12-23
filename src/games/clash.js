// Punchline: everyone finishes the same silly line, then the room votes for the funniest.
import { shuffle } from "./util.js";
const LINES = {
  all: ["The worst thing to shout in a library", "A terrible name for a baby", "What the dog would say if it could talk", "The worst superpower", "A sign you should never ignore", "What aliens will say when they meet our family", "The least useful thing to pack for a safari", "A new flavour of crisps nobody asked for", "The worst thing to hear from your pilot", "What teachers do when nobody is watching", "A bad time to start dancing", "The real reason the chicken crossed the road", "The worst thing to find in your shoe", "A rejected name for a matatu"],
  xmas: ["What Rudolph really thinks of Santa", "The worst thing to find in your stocking", "Why Santa was late this year", "A rejected Christmas film title", "What the turkey said last night"],
  ny: ["The first thing to go wrong next year", "A resolution that lasts four minutes", "What to shout instead of Happy New Year"],
  bday: ["The worst thing to write on a birthday cake", "What the birthday candle wished for", "A party game that should be banned"],
};
export class Clash {
  clashStart() {
    const s = this.s, own = shuffle([...(LINES[s.theme] || [])]).slice(0, 2), pts = {};
    for (const id of this.ids()) pts[id] = 0;
    s.clash = { r: 0, n: 4, qs: shuffle([...own, ...shuffle([...LINES.all]).slice(0, 4 - own.length)]), pts };
    this.clashRound();
  }
  clashRound() { const s = this.s, m = s.clash; Object.assign(m, { ans: {}, order: [], votes: {} }); s.tw = m.r === m.n - 1 ? "Last one: double points" : null; s.phase = "play"; m.end = Date.now() + 60000; this.alarmIn = 60000; }
  clashMsg(pid, msg) {
    const s = this.s, m = s.clash; if (!m) return;
    if (msg.t === "say" && s.phase === "play" && !(pid in m.ans)) { const t = String(msg.text || "").trim().slice(0, 70); if (!t) return; m.ans[pid] = t; if (this.here().every((id) => id in m.ans)) this.clashVote(); }
    else if (msg.t === "vote" && s.phase === "vote" && !(pid in m.votes) && m.order[msg.to] && m.order[msg.to] !== pid) { m.votes[pid] = msg.to; if (this.here().every((id) => id in m.votes)) this.clashReveal(); }
  }
  clashVote() { const s = this.s, m = s.clash; m.order = shuffle(Object.keys(m.ans)); if (m.order.length < 2) return this.clashNext(); s.phase = "vote"; m.end = Date.now() + 35000; this.alarmIn = 35000; }
  clashReveal() { const s = this.s, m = s.clash, x = m.r === m.n - 1 ? 2 : 1; for (const i of Object.values(m.votes)) m.pts[m.order[i]] = (m.pts[m.order[i]] || 0) + x; s.phase = "reveal"; this.alarmIn = 9000; }
  clashNext() { const s = this.s, m = s.clash; if (++m.r >= m.n) { s.phase = "over"; s.over = "done"; } else this.clashRound(); }
  clashTick() { const p = this.s.phase; if (p === "play") this.clashVote(); else if (p === "vote") this.clashReveal(); else if (p === "reveal") this.clashNext(); }
  clashView(pid) {
    const s = this.s, m = s.clash, rev = s.phase === "reveal";
    return { left: Math.max(0, m.end - Date.now()), r: m.r, n: m.n, q: m.qs[Math.min(m.r, m.n - 1)], mine: m.ans[pid] || null, done: Object.keys(s.phase === "play" ? m.ans : m.votes), vote: m.votes[pid] ?? null, pts: m.pts,
      opts: s.phase === "vote" || rev ? m.order.map((id, i) => ({ t: m.ans[id], own: id === pid, ...(rev ? { by: id, who: Object.keys(m.votes).filter((v) => m.votes[v] === i) } : {}) })) : [] };
  }
}
