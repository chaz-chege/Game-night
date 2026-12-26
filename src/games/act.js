// Act It Out: charades with the phone as word dealer and referee. The actor taps who guessed it.
import { shuffle, fresh } from "./util.js";
import { themed } from "./themed.js";

const ACT_WORDS = ["Washing clothes by hand", "Driving a matatu", "Milking a cow", "Dancing at a wedding", "Haggling at the market", "Cooking ugali",
  "Brushing teeth", "Taking a selfie", "A boda boda rider", "A barber cutting hair", "A teacher marking books", "A goalkeeper saving a penalty",
  "Waiting for a bus in the rain", "Eating a very hot samosa", "Carrying a heavy load on your head", "Sleeping on a bus", "A crying baby",
  "Chasing a goat", "Fetching water", "A lion", "A monkey", "A chicken", "An elephant", "A giraffe", "A snake", "Playing the guitar",
  "Riding a bicycle", "Swimming", "Planting maize", "Ironing clothes", "Singing in the choir", "Cheering a goal", "Looking for network",
  "Sweeping the compound", "A mechanic fixing a car", "A doctor checking a patient"];

const ACT_ALL = [...new Set([...ACT_WORDS, ...BANK.words.doing, ...BANK.words.animals])];

export class ActItOut {
  actStart() {
    const s = this.s, ids = this.ids(), pts = {};
    for (const id of ids) pts[id] = 0;
    s.act = { r: 0, n: Math.min(6, ids.length), queue: shuffle([...ids]), words: shuffle([...fresh(s, "act", ACT_ALL, 60), ...fresh(s, "act" + s.theme, themed(s.theme, "act"), 6)]), wi: 0, pts, actor: null, word: null, got: 0, end: 0 };
    this.actTurn();
  }
  actNext() { const m = this.s.act; m.word = m.words[m.wi++ % m.words.length]; }
  actTurn() {
    const s = this.s, m = s.act;
    m.actor = m.queue[m.r % m.queue.length]; m.got = 0; this.actNext();
    m.end = Date.now() + 60000; s.phase = "play"; this.alarmIn = 60000;
  }
  actGot(pid, to) {
    const s = this.s, m = s.act;
    if (s.phase !== "play" || pid !== m.actor || to === pid || !s.players[to]) return;
    m.pts[to] = (m.pts[to] || 0) + 1; m.pts[pid] = (m.pts[pid] || 0) + 1; m.got++;
    this.actNext();
  }
  actSkip(pid) { const s = this.s; if (s.phase === "play" && pid === s.act.actor) this.actNext(); }
  actTick() {
    const s = this.s, m = s.act;
    if (s.phase === "play") { s.phase = "reveal"; this.alarmIn = 5000; }
    else if (s.phase === "reveal") { if (++m.r >= m.n) { s.phase = "over"; s.over = "done"; } else this.actTurn(); }
  }
}
