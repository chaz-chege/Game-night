// Big Fat Fib: everyone invents a fake ending to a strange but true fact, then hunts for the real one.
import { shuffle, fresh } from "./util.js";
const FIBS = {
  all: [["A group of flamingos is called a ___.", "flamboyance"], ["In Switzerland it is against the rules to own just one ___.", "guinea pig"], ["The national animal of Scotland is the ___.", "unicorn"],
    ["Wombat droppings are shaped like ___.", "cubes"], ["The little dot over the letter i is called a ___.", "tittle"], ["Bubble wrap was first invented as ___.", "wallpaper"],
    ["Before rubber erasers, people rubbed out pencil with ___.", "bread"], ["Sea otters sleep holding each other's ___ so they do not drift apart.", "paws"], ["In the 1830s, tomato ketchup was sold as a ___.", "medicine"],
    ["Long before orange ones, many carrots were ___.", "purple"], ["In 1932 the Australian army lost a battle against ___.", "emus"], ["In 1518 the people of Strasbourg caught a strange plague of ___.", "dancing"],
    ["Some penguins win over a partner by giving them a ___.", "pebble"], ["The first thing scanned with a shop barcode, in 1974, was a pack of ___.", "chewing gum"],
    ["Octopuses have blue ___.", "blood"], ["A group of crows is called a ___.", "murder"], ["A group of giraffes is called a ___.", "tower"], ["A group of hippos is called a ___.", "bloat"], ["Butterflies taste with their ___.", "feet"],
    ["The man who designed the Pringles can had some of his ashes buried in a ___.", "Pringles can"], ["Nintendo started out in 1889 making ___.", "playing cards"], ["The first computer mouse was made of ___.", "wood"], ["A koala's fingerprints look almost exactly like ___ fingerprints.", "human"],
    ["In 1923 a jockey won a horse race even though he was ___.", "dead"], ["Lego makes more ___ every year than any other company.", "tyres"], ["The plastic tip on a shoelace is called an ___.", "aglet"], ["A sloth can hold its breath for longer than a ___.", "dolphin"], ["Under its white fur, a polar bear has black ___.", "skin"],
    ["Cats cannot taste anything ___.", "sweet"], ["Scotland has more than 400 words for ___.", "snow"], ["On Venus, a day lasts longer than a ___.", "year"], ["Apples float because about a quarter of an apple is ___.", "air"], ["Goats have rectangular ___.", "pupils"], ["Botanists say a banana is a ___, but a strawberry is not.", "berry"],
    ["A group of porcupines is called a ___.", "prickle"], ["A group of jellyfish is called a ___.", "smack"], ["The Eiffel Tower grows a little taller in summer because of the ___.", "heat"], ["Scientists found that cows have best ___.", "friends"], ["The man who made the modern Frisbee had his ashes made into a ___.", "Frisbee"], ["Rats make a kind of laughing sound when they are ___.", "tickled"], ["The ancient Romans washed their clothes with ___.", "urine"], ["The creator of Pac-Man said the shape came from a ___ with a piece missing.", "pizza"], ["Japan has an island famous for being full of wild ___.", "rabbits"], ["The official state sport of Maryland in the USA is ___.", "jousting"], ["A baby puffin is called a ___.", "puffling"], ["A baby porcupine is called a ___.", "porcupette"], ["The blob of toothpaste you put on a brush is called a ___.", "nurdle"], ["The smell of rain on dry ground is called ___.", "petrichor"], ["The oily stuff a hippo sweats turns ___.", "red"], ["Crocodiles cannot stick out their ___.", "tongue"]],
  xmas: [["One of the first songs ever played in space was ___.", "Jingle Bells"], ["In Japan, a favourite Christmas dinner is ___.", "fried chicken"], ["In Caracas, people travel to early Christmas church services on ___.", "roller skates"], ["In Ukraine, Christmas trees are decorated with ___.", "spider webs"], ["Every Christmas a town in Sweden builds a giant straw ___, and people keep burning it down.", "goat"], ["The first artificial Christmas trees in Germany were made from dyed ___.", "goose feathers"], ["In Catalonia, children hit a ___ with sticks until it gives them presents.", "log"]],
  ny: [["At midnight on New Year's Eve, people in Spain race to eat twelve ___.", "grapes"], ["In Denmark, people see in the New Year by throwing ___ at their friends' doors.", "old plates"], ["In Brazil, New Year luck comes from jumping over seven ___.", "waves"], ["In Colombia, people run round the block with an empty ___ so they will travel in the New Year.", "suitcase"], ["In Greece, people hang an ___ on the door for luck in the New Year.", "onion"]],
  bday: [["In parts of Canada, the birthday child gets their nose smeared with ___.", "butter"], ["In Mexico, the birthday person gets their face pushed into the ___.", "cake"], ["In Denmark, a ___ outside the house means somebody has a birthday.", "flag"], ["In China, people eat long ___ on their birthday to wish for a long life.", "noodles"], ["In 2013, a robot hummed Happy Birthday to itself on ___.", "Mars"]],
};
const norm = (t) => String(t).toLowerCase().replace(/^(a|an|the|some)\s+/, "").replace(/[^a-z0-9]/g, "");
export class Fib {
  fibStart() {
    const s = this.s, own = fresh(s, "fib" + s.theme, s.theme === "any" ? [] : FIBS[s.theme] || [], 2), pts = {};
    for (const id of this.ids()) pts[id] = 0;
    s.fib = { r: 0, n: 4, qs: shuffle([...own, ...fresh(s, "fib", FIBS.all, 4 - own.length)]), pts };
    this.fibRound();
  }
  fibRound() { const s = this.s, m = s.fib; Object.assign(m, { lies: {}, oops: {}, opts: [], votes: {} }); s.tw = m.r === m.n - 1 ? "Last one: double points" : null; s.phase = "play"; m.end = Date.now() + 60000; this.alarmIn = 60000; }
  fibMsg(pid, msg) {
    const s = this.s, m = s.fib; if (!m) return;
    if (msg.t === "say" && s.phase === "play" && !(pid in m.lies)) {
      const t = String(msg.text || "").trim().slice(0, 40); if (!t) return;
      if (norm(t) === norm(m.qs[m.r][1])) { m.oops[pid] = (m.oops[pid] || 0) + 1; return; } // they wrote the truth, so only they hear about it
      m.lies[pid] = t; if (this.here().every((id) => id in m.lies)) this.fibVote();
    } else if (msg.t === "vote" && s.phase === "vote" && !(pid in m.votes) && m.opts[msg.to] && !m.opts[msg.to].by.includes(pid)) {
      m.votes[pid] = msg.to; if (this.here().every((id) => id in m.votes)) this.fibReveal();
    }
  }
  fibVote() {
    const s = this.s, m = s.fib, o = [{ t: m.qs[m.r][1], by: [], real: true }];
    for (const [id, t] of Object.entries(m.lies)) { const same = o.find((x) => norm(x.t) === norm(t)); if (same) same.by.push(id); else o.push({ t, by: [id] }); }
    m.opts = shuffle(o); s.phase = "vote"; m.end = Date.now() + 30000; this.alarmIn = 30000;
  }
  fibReveal() {
    const s = this.s, m = s.fib, x = m.r === m.n - 1 ? 2 : 1;
    for (const [id, i] of Object.entries(m.votes)) { const o = m.opts[i]; if (o.real) m.pts[id] = (m.pts[id] || 0) + 2 * x; else for (const a of o.by) m.pts[a] = (m.pts[a] || 0) + x; }
    s.phase = "reveal"; this.alarmIn = 11000;
  }
  fibTick() { const s = this.s, m = s.fib; if (s.phase === "play") this.fibVote(); else if (s.phase === "vote") this.fibReveal(); else if (s.phase === "reveal") { if (++m.r >= m.n) { s.phase = "over"; s.over = "done"; } else this.fibRound(); } }
  fibView(pid) {
    const s = this.s, m = s.fib, rev = s.phase === "reveal";
    return { left: Math.max(0, m.end - Date.now()), r: m.r, n: m.n, q: m.qs[Math.min(m.r, m.n - 1)][0], mine: m.lies[pid] || null, oops: m.oops[pid] || 0, done: Object.keys(s.phase === "play" ? m.lies : m.votes), vote: m.votes[pid] ?? null, pts: m.pts,
      opts: s.phase === "vote" ? m.opts.map((o) => ({ t: o.t, own: o.by.includes(pid) })) : rev ? m.opts.map((o, i) => ({ ...o, who: Object.keys(m.votes).filter((id) => m.votes[id] === i) })) : [] };
  }
}
