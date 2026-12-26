// Spectrum: the clue giver sees a hidden spot on a scale, everyone else places a guess from the clue.
import { shuffle, fresh } from "./util.js";

const POLES = [
  ["Bland", "Spicy"], ["Boring job", "Dream job"], ["Cheap", "Expensive"], ["Useless", "Essential"], ["Sad song", "Happy song"],
  ["Scary animal", "Cute animal"], ["Quiet place", "Loud place"], ["Slow", "Fast"], ["Unlucky", "Lucky"], ["Old fashioned", "Modern"],
  ["Rude", "Polite"], ["Mild", "Extreme"],
  ["Hot", "Cold"], ["Tiny", "Huge"], ["Easy", "Impossible"], ["Boring", "Exciting"], ["Safe", "Dangerous"], ["Soft", "Hard"], ["Dirty", "Clean"], ["Bad smell", "Good smell"], ["Weak", "Strong"], ["For kids", "For adults"], ["Common", "Rare"], ["Forgettable", "Unforgettable"], ["Overrated", "Underrated"],
  ["Bad gift", "Perfect gift"], ["Bad film", "Great film"], ["Normal", "Weird"], ["Ugly", "Beautiful"], ["Quick to make", "Takes all day"], ["Healthy", "Unhealthy"], ["Terrible pet", "Perfect pet"], ["Needs no skill", "Needs real talent"], ["Calm", "Stressful"], ["Light", "Heavy"], ["Dry", "Wet"], ["Funny", "Serious"], ["Bad breakfast", "Perfect breakfast"], ["Small talk", "Deep talk"], ["Villain", "Hero"],
];
const BANDS = [[4, 5], [3, 10], [2, 18], [1, 28]]; // [points, max distance from the target]

export class Spectrum {
  specStart() {
    const s = this.s, ids = this.ids(), pts = {};
    for (const id of ids) pts[id] = 0;
    s.spec = { r: 0, n: Math.min(5, ids.length), pts, poles: fresh(s, "spec", POLES, 5), queue: shuffle([...ids]), guesses: {}, res: null };
    this.specRound();
  }
  specRound() {
    const s = this.s, m = s.spec;
    m.giver = m.queue[m.r % m.queue.length];
    m.target = 8 + Math.floor(Math.random() * 85);
    m.guesses = {}; m.res = null;
    m.sc = [1, 1, 0.75, 0.6, 0.5][m.r] || 0.5; m.reach = 28 * m.sc; s.tw = m.sc < 1 ? "Tighter scoring" : null;
    s.phase = "play"; this.alarmIn = 60000;
  }
  specGuess(pid, v) {
    const s = this.s, m = s.spec;
    if (s.phase !== "play" || pid === m.giver || pid in m.guesses || !Number.isFinite(v)) return;
    m.guesses[pid] = Math.max(0, Math.min(100, Math.round(v)));
    if (this.ids().filter((id) => id !== m.giver).every((id) => id in m.guesses)) this.specReveal();
  }
  specReveal() {
    const s = this.s, m = s.spec, got = {};
    let sum = 0;
    for (const [id, v] of Object.entries(m.guesses)) {
      const b = BANDS.find(([, max]) => Math.abs(v - m.target) <= max * m.sc), p = b ? b[0] : 0;
      got[id] = p; sum += p; m.pts[id] = (m.pts[id] || 0) + p;
    }
    const n = Object.keys(m.guesses).length, gp = n ? Math.round(sum / n) : 0;
    m.pts[m.giver] = (m.pts[m.giver] || 0) + gp; // the giver scores the average of the guessers
    m.res = { target: m.target, got, gp };
    s.phase = "reveal"; this.alarmIn = 9000;
  }
  specTick() {
    const s = this.s;
    if (s.phase === "play") this.specReveal();
    else if (s.phase === "reveal") {
      if (++s.spec.r >= s.spec.n) { s.phase = "over"; s.over = "done"; } else this.specRound();
    }
  }
}
