// Doodle Chain: draw a phrase, the next person guesses the drawing, the next draws that guess, and so on. Then the whole mess is revealed.
import { shuffle, fresh } from "./util.js";
const SCENES = {
  all: ["A goat riding a motorbike", "A lion at the dentist", "An elephant on a trampoline", "Grandma winning a race", "A chicken teaching maths", "A fish driving a car", "A cat stealing dinner", "A giraffe in a tiny house", "A monkey taking a selfie", "A cow on the moon", "A penguin at the beach", "A dog reading a newspaper", "A snake wearing socks", "A robot doing laundry", "A hippo in a bathtub", "A giraffe playing basketball", "Two snails racing", "A goat stealing a phone", "A shark brushing its teeth", "A baby driving a bus", "A mosquito with a sword", "A cat as president", "A dinosaur in a supermarket", "A pig on a skateboard", "An alien eating chapati", "A ghost afraid of the dark", "A camel on roller skates", "A pirate in a school",
    "A crocodile getting a haircut", "A spider knitting a jumper", "A chicken lifting weights", "A tree with legs", "A banana running from a monkey", "A frog king on a throne", "A superhero stuck in traffic", "A teacher riding an ostrich", "A fish walking a dog", "A bee with a trumpet", "A dragon blowing out a match", "An octopus playing the drums", "A mouse chasing a cat", "A house with wheels", "A cloud that is angry", "A wedding on a mountain"],
  xmas: ["Santa stuck in a chimney", "A reindeer eating cake", "A snowman on a beach", "An elf lifting weights", "Santa on a surfboard", "A Christmas tree running away", "A turkey hiding under the table", "Santa on a boda boda", "A reindeer in sunglasses", "Elves having a dance party", "Santa stuck in traffic"],
  ny: ["A clock falling asleep", "A cat scared of fireworks", "A rocket with a party hat", "Two people hugging a calendar", "A firework that is shy", "A man running from a gym", "The Moon with a party popper"],
  bday: ["A cake with legs", "A clown stuck in a balloon", "A dog blowing out candles", "A present that is alive", "Grandpa on a bouncy castle", "A balloon carrying a goat", "A candle that will not go out"],
};
const DRAW_MS = 70000, SAY_MS = 40000;
// Drawings arrive as strokes: [colour, x, y, x, y, ...] on a 200 by 200 grid. Anything odd is dropped.
export const cleanStrokes = (v) => {
  let left = 3000; if (!Array.isArray(v)) return [];
  return v.slice(0, 200).map((q) => { if (!Array.isArray(q) || q.length < 3) return null; const p = q.slice(0, Math.min(q.length, left)).map((n) => Math.max(0, Math.min(200, Math.round(+n) || 0))); left = Math.max(0, left - p.length); p[0] %= 6; return p.length > 2 ? (p.length % 2 ? p : p.slice(0, -1)) : null; }).filter(Boolean);
};
export class Doodle {
  doodleStart() {
    const s = this.s, order = shuffle([...this.ids()]), n = order.length, pts = {}, own = fresh(s, "doodle" + s.theme, s.theme === "any" ? [] : SCENES[s.theme] || [], Math.ceil(n / 2)), words = shuffle([...own, ...fresh(s, "doodle", SCENES.all, n - own.length)]);
    for (const id of order) pts[id] = 0;
    s.doodle = { order, steps: Math.min(6, n - (n % 2)), k: 0, chains: words.map((w) => ({ w, e: [] })), did: {}, show: 0, likes: {}, pts };
    this.doodleStep();
  }
  doodleStep() { const s = this.s, m = s.doodle; m.did = {}; m.end = Date.now() + (m.k % 2 ? SAY_MS : DRAW_MS); s.phase = "play"; this.alarmIn = (m.k % 2 ? SAY_MS : DRAW_MS) + 2500; } // the extra moment lets phones hand in unfinished work
  doodleAt(pid) { const m = this.s.doodle, i = m.order.indexOf(pid); return i < 0 ? null : m.chains[(i + m.k) % m.order.length]; }
  doodleMsg(pid, msg) {
    const s = this.s, m = s.doodle; if (!m) return;
    if (s.phase === "play" && !(pid in m.did) && msg.k === m.k && this.doodleAt(pid)) {
      if (m.k % 2 ? msg.t !== "say" : msg.t !== "ink") return;
      m.did[pid] = m.k % 2 ? String(msg.text || "").trim().slice(0, 50) || "No idea" : cleanStrokes(msg.ink);
      if (this.here().filter((id) => m.order.includes(id)).every((id) => id in m.did)) this.doodleClose();
    } else if (s.phase === "reveal" && msg.t === "vote" && msg.to !== pid && !(pid in m.likes) && m.chains[m.show].e.some((e) => e.by === msg.to)) { m.likes[pid] = msg.to; m.pts[msg.to] = (m.pts[msg.to] || 0) + 1; }
    else if (s.phase === "reveal" && msg.t === "nextc" && pid === s.host) this.doodleNext();
  }
  doodleClose() {
    const s = this.s, m = s.doodle;
    for (const id of m.order) this.doodleAt(id).e.push({ by: id, v: id in m.did ? m.did[id] : m.k % 2 ? "(fell asleep)" : [] });
    if (++m.k >= m.steps) { m.show = -1; this.doodleNext(); } else this.doodleStep();
  }
  doodleNext() { const s = this.s, m = s.doodle; if (++m.show >= m.chains.length) { s.phase = "over"; s.over = "done"; return; } m.likes = {}; s.phase = "reveal"; this.alarmIn = 9000 + m.steps * 3000; }
  doodleTick() { const p = this.s.phase; if (p === "play") this.doodleClose(); else if (p === "reveal") this.doodleNext(); }
  doodleView(pid) {
    const s = this.s, m = s.doodle, c = s.phase === "play" && this.doodleAt(pid), last = c && c.e.at(-1);
    return { k: m.k, steps: m.steps, done: Object.keys(m.did), mine: pid in m.did, left: Math.max(0, m.end - Date.now()), task: c ? (m.k % 2 ? { ink: last.v } : { w: last ? last.v : c.w }) : null,
      show: m.show, of: m.chains.length, chain: s.phase === "reveal" ? m.chains[m.show] : null, liked: m.likes[pid] || null, likes: s.phase === "reveal" ? m.likes : {}, pts: m.pts };
  }
}
