// Pick a Side: everyone chooses A or B at once, then the room sees who stood alone.
import { shuffle, fresh } from "./util.js";
import { themed } from "./themed.js";

const PAIRS = [
  ["Ugali with sukuma", "Chapati with beans"], ["Always be early", "Always be late"], ["Live in Nairobi", "Live in the village"],
  ["Only travel by matatu", "Only travel by boda"], ["Never use WhatsApp again", "Never use M-Pesa again"],
  ["A loud house full of family", "A quiet house alone"], ["Tea with milk", "Tea without milk"], ["Cold chapati", "Cold ugali"],
  ["Rainy Saturday", "Hot Saturday"], ["Read every message instantly", "Reply after a week"], ["Dance in public once", "Sing in public once"],
  ["Know the future", "Know the past"], ["Early bird", "Night owl"], ["Mandazi", "Samosa"],
  ["Be invisible", "Be able to fly"], ["Beach", "Mountains"], ["Sweet", "Salty"], ["Too hot", "Too cold"], ["Cats", "Dogs"], ["Cook every day", "Wash up every day"], ["No music", "No films"], ["Always hungry", "Always sleepy"],
  ["Ten brothers", "Ten sisters"], ["Talk to animals", "Speak every language"], ["Lose your phone", "Lose your keys"], ["Window seat", "Aisle seat"], ["Famous and broke", "Rich and unknown"], ["Big party", "Small dinner"], ["Fight one giant chicken", "Fight fifty tiny lions"], ["Live 100 years ago", "Live 100 years from now"],
  ["Never lie again", "Never laugh again"], ["Football", "Rugby"], ["Books", "Films"], ["Phone call", "Text"], ["Win every argument", "Never have an argument"], ["Fruit forever", "Bread forever"], ["Forget every name", "Forget every face"], ["Sleep in a tent", "Sleep in a bus"],
  ["Know when", "Know how"], ["Have a robot", "Have a dragon"], ["Hiccups all day", "Itchy all day"], ["Be the funniest", "Be the cleverest"], ["Free food for life", "Free flights for life"], ["Sing every sentence", "Dance every step"],
];

// Hot takes reuse the same two-button vote: the subject is the headline, the sides are fixed.
const TAKES = ["Chapati", "Avocado", "Nyama choma", "Sukuma wiki", "Matatu graffiti", "Tea with mandazi", "Kenyan weddings", "Boda bodas",
  "Sunday church lunch", "The family WhatsApp group", "Long bus journeys", "Nairobi traffic", "Mandazi", "Ugali", "Pilau", "Githeri", "Chips mayai", "Mukimo",
  "Pineapple on pizza", "Alarm clocks", "Birthdays", "Group photos", "Camping", "Fizzy drinks", "Superhero films", "Football on TV", "Cold showers", "Homework", "Voice notes", "Coffee", "Rollercoasters", "Karaoke", "Naps", "New shoes", "Selfies", "Karate films", "Watermelon", "Onions", "Rain", "Mondays"];

export class PickASide {
  pickStart() {
    const s = this.s, alone = {};
    for (const id of this.ids()) alone[id] = 0;
    s.pick = { r: 0, n: 6, pairs: shuffle([...[...fresh(s, "pick" + s.theme, themed(s.theme, "pick"), 2), ...fresh(s, "pick", PAIRS, 3)].slice(0, 3).map(([a, b]) => ({ a, b })), ...fresh(s, "take", TAKES, 3).map((h) => ({ a: "Overrated", b: "Underrated", h }))]), votes: {}, res: null, alone };
    this.pickRound();
  }
  pickRound() { const m = this.s.pick; m.votes = {}; m.res = null; this.s.phase = "play"; this.alarmIn = 20000; }
  pickVote(pid, side) {
    const s = this.s, m = s.pick;
    if (s.phase !== "play" || (side !== 0 && side !== 1) || pid in m.votes) return;
    m.votes[pid] = side;
    if (this.ids().every((id) => id in m.votes)) this.pickReveal();
  }
  pickReveal() {
    const s = this.s, m = s.pick, a = [], b = [];
    for (const [id, v] of Object.entries(m.votes)) (v ? b : a).push(id);
    if (a.length !== b.length) for (const id of a.length < b.length ? a : b) m.alone[id] = (m.alone[id] || 0) + 1;
    m.res = { a, b };
    s.phase = "reveal"; this.alarmIn = 6000;
  }
  pickTick() {
    const s = this.s;
    if (s.phase === "play") this.pickReveal();
    else if (s.phase === "reveal") {
      if (++s.pick.r >= s.pick.n) { s.phase = "over"; s.over = "done"; } else this.pickRound();
    }
  }
}
