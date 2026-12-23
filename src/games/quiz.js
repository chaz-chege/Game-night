// Quick Quiz: four answers, fifteen seconds, faster right answers score more. The last question counts double.
import { shuffle } from "./util.js";

// [question, right answer, three wrong answers]
const QUICK = [
  ["Which reindeer has a red nose?", "Rudolph", "Dasher", "Comet", "Blitzen", "xmas"],
  ["In The Twelve Days of Christmas, what is in the pear tree?", "A partridge", "A turtle dove", "A robin", "A golden ring", "xmas"],
  ["Which country is the decorated Christmas tree tradition most linked to?", "Germany", "Brazil", "Egypt", "Japan", "xmas"],
  ["Which story is Ebenezer Scrooge from?", "A Christmas Carol", "The Snowman", "Peter Pan", "Oliver Twist", "xmas"],
  ["What language is Feliz Navidad?", "Spanish", "Italian", "French", "Latin", "xmas"],
  ["In the song, what is Frosty the Snowman's nose made of?", "A button", "A carrot", "A cherry", "A pebble", "xmas"],
  ["Which is the largest planet in our solar system?", "Jupiter", "Saturn", "Earth", "Neptune"],
  ["How many hearts does an octopus have?", "Three", "One", "Two", "Eight"],
  ["Which country is Mount Kilimanjaro in?", "Tanzania", "Kenya", "Uganda", "Ethiopia"],
  ["What is the capital of Australia?", "Canberra", "Sydney", "Melbourne", "Perth"],
  ["Which is the fastest land animal?", "Cheetah", "Lion", "Ostrich", "Horse"],
  ["Which planet is called the Red Planet?", "Mars", "Venus", "Mercury", "Jupiter"],
  ["What is a baby kangaroo called?", "Joey", "Cub", "Kit", "Calf"],
  ["How many bones does an adult human have?", "206", "106", "306", "186"],
  ["Which of these birds cannot fly?", "Ostrich", "Eagle", "Parrot", "Owl"],
  ["What is the snowman in Frozen called?", "Olaf", "Sven", "Kristoff", "Hans"],
  ["Who is Simba's father in The Lion King?", "Mufasa", "Scar", "Rafiki", "Zazu"],
  ["How many keys does a full-size piano have?", "88", "64", "72", "100"],
  ["Which is the largest lake in Africa?", "Lake Victoria", "Lake Turkana", "Lake Malawi", "Lake Chad"],
  ["Which country looks like a boot on the map?", "Italy", "Spain", "Greece", "Chile"],
  ["Who painted the Mona Lisa?", "Leonardo da Vinci", "Van Gogh", "Picasso", "Michelangelo"],
  ["Which metal is liquid at room temperature?", "Mercury", "Silver", "Tin", "Gold"],
  ["How many sides does a hexagon have?", "Six", "Five", "Seven", "Eight"],
  ["Which is the largest ocean?", "Pacific", "Atlantic", "Indian", "Arctic"],
  ["How many strings does a standard guitar have?", "Six", "Four", "Five", "Eight"],
  ["What do you call an animal that eats only plants?", "Herbivore", "Carnivore", "Omnivore", "Insectivore"],
  ["How many minutes are in two hours?", "120", "100", "90", "150"],
  ["Which sense do you use with your nose?", "Smell", "Taste", "Touch", "Hearing"],
];
const QUIZ_MS = 15000;

export class Quiz {
  quizStart() {
    const s = this.s, pts = {}, theme = s.theme || "any";
    for (const id of this.ids()) pts[id] = 0;
    const own = shuffle(QUICK.filter((q) => q[5] && q[5] === theme)).slice(0, 3), rest = shuffle(QUICK.filter((q) => !q[5]));
    const qs = shuffle([...own, ...rest.slice(0, 8 - own.length)]).map((q) => { const o = shuffle(q.slice(1, 5)); return { q: q[0], o, a: o.indexOf(q[1]) }; });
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
