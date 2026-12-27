// Imposter: everyone sees the secret word except one player. From round 3 the imposter gets a similar word instead,
// and does not know they are the imposter.
import { shuffle, fresh } from "./util.js";

const WORDS = {
  Food: [["ugali", "rice"], ["chapati", "mandazi"], ["pilau", "biryani"], ["samosa", "spring roll"], ["tea", "coffee"], ["nyama choma", "barbecue"], ["pizza", "burger"], ["orange", "lemon"], ["cake", "bread"], ["honey", "jam"], ["ice cream", "yoghurt"], ["milk", "juice"], ["mango", "pawpaw"], ["beans", "peas"]],
  Places: [["market", "supermarket"], ["school", "university"], ["hospital", "clinic"], ["stadium", "gym"], ["matatu stage", "bus station"], ["shamba", "garden"], ["beach", "swimming pool"], ["cinema", "theatre"], ["hotel", "restaurant"], ["airport", "train station"], ["church", "mosque"], ["library", "bookshop"], ["zoo", "game park"], ["river", "lake"]],
  Animals: [["lion", "leopard"], ["goat", "sheep"], ["chicken", "duck"], ["monkey", "baboon"], ["cow", "bull"], ["giraffe", "zebra"], ["crocodile", "lizard"], ["dog", "wolf"], ["bee", "wasp"], ["shark", "dolphin"], ["horse", "donkey"], ["frog", "toad"], ["owl", "eagle"], ["mouse", "rat"]],
  Jobs: [["teacher", "lecturer"], ["doctor", "nurse"], ["mechanic", "driver"], ["barber", "tailor"], ["farmer", "gardener"], ["pilot", "driver"], ["chef", "waiter"], ["police officer", "soldier"], ["singer", "actor"], ["dentist", "surgeon"], ["judge", "lawyer"], ["painter", "photographer"], ["footballer", "referee"], ["magician", "clown"]],
  "At home": [["sufuria", "pot"], ["jiko", "cooker"], ["radio", "TV"], ["kettle", "flask"], ["bucket", "basin"], ["blanket", "duvet"], ["sofa", "bed"], ["fork", "spoon"], ["mirror", "window"], ["broom", "mop"], ["candle", "torch"], ["fridge", "freezer"], ["towel", "bedsheet"], ["stairs", "ladder"]],
  "Having fun": [["football", "basketball"], ["swimming", "surfing"], ["wedding", "birthday party"], ["guitar", "violin"], ["chess", "draughts"], ["dancing", "skating"], ["camping", "picnic"], ["concert", "festival"], ["kite", "balloon"], ["swing", "slide"]],
  "Getting around": [["bicycle", "motorbike"], ["matatu", "taxi"], ["aeroplane", "helicopter"], ["ship", "canoe"], ["train", "tram"], ["lorry", "tractor"], ["scooter", "skateboard"], ["lift", "escalator"]],
};
const LEVELS = ["Level 1: Blank", "Level 1: Blank", "Level 2: Twins", "Level 2: Twins", "Level 2: Twins"];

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
    m.cat = fresh(s, "impcat", cats, 1)[0]; // the topic changes every round too
    const [word, twin] = fresh(s, "imp" + m.cat, WORDS[m.cat], 1)[0];
    m.word = word; m.twin = m.r >= 2 ? twin : null;
    m.who = m.queue[m.r % m.queue.length];
    m.order = shuffle(this.ids());
    m.votes = {}; m.res = null;
    s.lv = LEVELS[m.r] || LEVELS[4]; s.tw = m.twin ? "The imposter has a similar word" : null;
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
