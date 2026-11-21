// Imposter: everyone sees the secret word except one player, who only sees the category.
import { shuffle } from "./util.js";

const WORDS = {
  Food: ["ugali", "chapati", "nyama choma", "mandazi", "githeri", "sukuma wiki", "pilau", "samosa"],
  Places: ["market", "church", "matatu stage", "school", "hospital", "shamba", "stadium", "salon"],
  Animals: ["lion", "giraffe", "goat", "chicken", "cow", "monkey", "zebra", "elephant"],
  Jobs: ["teacher", "doctor", "mechanic", "farmer", "driver", "tailor", "pilot", "barber"],
  "At home": ["sufuria", "jiko", "radio", "charcoal", "blanket", "mattress", "kettle", "bucket"],
};

export class Imposter {
  impStart() {
    const s = this.s, ids = this.ids(), pts = {};
    for (const id of ids) pts[id] = 0;
    // Everyone is the imposter at most once, so rounds never exceed the player count.
    s.imp = { r: 0, n: Math.min(5, ids.length), pts, queue: shuffle([...ids]), votes: {}, res: null };
    this.impRound();
  }
  impRound() {
    const s = this.s, m = s.imp, cats = Object.keys(WORDS);
    m.cat = cats[Math.floor(Math.random() * cats.length)];
    m.word = shuffle([...WORDS[m.cat]])[0];
    m.who = m.queue[m.r % m.queue.length];
    m.order = shuffle(this.ids());
    m.votes = {}; m.res = null;
    s.phase = "play"; this.alarmIn = 90000;
  }
  impGo() { const s = this.s; if (s.phase === "play") { s.phase = "vote"; this.alarmIn = 40000; } }
  impVote(pid, to) {
    const s = this.s, m = s.imp;
    if (s.phase !== "vote" || !s.players[to] || to === pid || m.votes[pid]) return;
    m.votes[pid] = to;
    if (this.ids().every((id) => m.votes[id])) this.impReveal();
  }
  impReveal() {
    const s = this.s, m = s.imp, t = {};
    for (const v of Object.values(m.votes)) t[v] = (t[v] || 0) + 1;
    const top = Math.max(0, ...Object.values(t)), tg = Object.keys(t).filter((k) => t[k] === top);
    const caught = tg.length === 1 && tg[0] === m.who;
    for (const id of this.ids()) m.pts[id] = (m.pts[id] || 0) + (caught ? (id === m.who ? 0 : 1) : id === m.who ? 2 : 0);
    m.res = { t, caught };
    s.phase = "reveal"; this.alarmIn = 8000;
  }
  impTick() {
    const s = this.s;
    if (s.phase === "play") this.impGo();
    else if (s.phase === "vote") this.impReveal();
    else if (s.phase === "reveal") {
      if (++s.imp.r >= s.imp.n) { s.phase = "over"; s.over = "done"; } else this.impRound();
    }
  }
}
