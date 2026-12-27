// Quick Quiz: four answers, fifteen seconds, faster right answers score more. The last question counts double.
import "../../public/games/bank.js";
import { shuffle, fresh } from "./util.js";

const QUICK = globalThis.BANK.quick; // [question, right answer, three wrong answers, occasion], in public/games/bank.js
const QUIZ_MS = 15000;

export class Quiz {
  quizStart() {
    const s = this.s, pts = {}, theme = s.theme || "any";
    for (const id of this.ids()) pts[id] = 0;
    const own = fresh(s, "quiz" + theme, QUICK.filter((q) => q[5] && q[5] === theme), 3), rest = fresh(s, "quiz", QUICK.filter((q) => !q[5]), 8 - own.length);
    const qs = shuffle([...own, ...rest]).map((q) => { const o = shuffle(q.slice(1, 5)); return { q: q[0], o, a: o.indexOf(q[1]) }; });
    s.quiz = { r: 0, n: qs.length, qs, pts, ans: {}, t0: 0, res: null };
    this.quizRound();
  }
  quizRound() {
    const s = this.s, m = s.quiz;
    m.ans = {}; m.res = null; m.t0 = Date.now(); s.tw = m.r === m.n - 1 ? "Last question: double points" : null;
    s.phase = "play"; this.alarmIn = QUIZ_MS;
  }
  quizAnswer(pid, i) {
    const s = this.s, m = s.quiz;
    if (s.phase !== "play" || ![0, 1, 2, 3].includes(i) || pid in m.ans) return;
    m.ans[pid] = { i, ms: Date.now() - m.t0 };
    if (this.ids().filter((id) => s.players[id].on).every((id) => id in m.ans)) this.quizReveal();
  }
  quizReveal() {
    const s = this.s, m = s.quiz, a = m.qs[m.r].a, got = {}, mult = m.r === m.n - 1 ? 2 : 1;
    for (const [id, x] of Object.entries(m.ans)) {
      got[id] = x.i === a ? Math.round(50 + 50 * Math.max(0, 1 - x.ms / QUIZ_MS)) * mult : 0;
      m.pts[id] = (m.pts[id] || 0) + got[id];
    }
    m.res = { a, got };
    s.phase = "reveal"; this.alarmIn = 5500;
  }
  quizTick() {
    const s = this.s, m = s.quiz;
    if (s.phase === "play") this.quizReveal();
    else if (s.phase === "reveal") { if (++m.r >= m.n) { s.phase = "over"; s.over = "done"; } else this.quizRound(); }
  }
}
