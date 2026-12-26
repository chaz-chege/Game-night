// Who Wrote It: write anonymous answers, then guess the author of each one.
import { shuffle, fresh } from "./util.js";
import { themed } from "./themed.js";

// Three modes the host picks in the lobby. Answers are deleted when the game ends.
const WWI_PROMPTS = {
  fun: [
    "The worst name for a matatu", "A rule for the perfect Saturday", "The best excuse for being late",
    "A terrible slogan for a new soda", "What the rooster is really thinking at 4 a.m.", "A job that should exist but does not",
    "The worst advice to give on a wedding day", "A very Kenyan superpower",
    "A new public holiday and what it is for", "The worst thing to be famous for", "What your pet would write in a review of you", "A smell that should be a perfume", "The best name for a boat", "What you would say to an alien first", "A school subject that should exist", "The worst time to get hiccups", "How to escape a boring party", "A terrible gift for a baby", "What the moon is really made of", "A rule nobody in this house follows",
  ],
  family: [
    "Something you did as a kid that you still defend", "The meal you could eat every single day", "A song you secretly know every word to",
    "Your most unusual talent", "The silliest thing you were scared of as a kid", "What you would buy first if you won the lottery",
    "Your go-to excuse", "A place you dream of visiting",
    "The best thing you can cook", "A smell that takes you back to childhood", "Something you are weirdly good at", "The best holiday you ever had", "A film you could watch every week", "Your dream job when you were eight", "The kindest thing somebody did for you", "Something you still cannot do", "The food you refuse to eat", "What you would do with one extra hour a day", "A person you would love to have lunch with", "Your favourite thing about this family",
  ],
  spicy: [
    "The most embarrassing thing I ever did in public", "A white lie I tell all the time", "A text I regret sending", "The silliest thing I ever spent money on",
    "The worst advice I ever followed", "Something I pretend to like", "What this family would be arrested for", "The real reason I was late",
    "The last thing I searched for", "Something I broke and never admitted", "The worst haircut I ever had", "A rule I break every week", "The most childish thing I still do", "Something I would never tell my boss", "The longest I have gone without a shower", "A present I secretly hated", "The pettiest thing I ever did", "A food I steal from the fridge", "What I really do when I say I am busy", "Somebody famous I had a crush on",
  ],
};

export class WhoWroteIt {
  wwiStart() {
    const s = this.s, mode = s.mode || "family", pts = {};
    for (const id of this.ids()) pts[id] = 0;
    s.wwi = { r: 0, n: 3, mode, prompts: shuffle([...fresh(s, "wwi" + s.theme, themed(s.theme, "wwi"), 1), ...fresh(s, "wwi" + mode, WWI_PROMPTS[mode], 3)].slice(0, 3)), pts, answers: {}, order: [], k: 0, guesses: {}, res: null };
    this.wwiRound();
  }
  wwiRound() { const m = this.s.wwi; m.answers = {}; m.order = []; m.k = 0; m.guesses = {}; m.res = null; this.s.phase = "play"; this.alarmIn = 75000; }
  wwiAnswer(pid, text) {
    const s = this.s, m = s.wwi;
    if (s.phase !== "play" || pid in m.answers) return;
    m.answers[pid] = String(text || "").trim().slice(0, 80) || null; // null means they passed
    if (this.ids().every((id) => id in m.answers)) this.wwiGuessStart();
  }
  wwiGuessStart() {
    const s = this.s, m = s.wwi;
    m.order = shuffle(Object.keys(m.answers).filter((id) => m.answers[id]));
    m.k = 0; m.guesses = {};
    if (m.order.length < 2) return this.wwiNextRound(); // one answer has nobody to fool
    s.phase = "vote"; this.alarmIn = 20000;
  }
  wwiGuess(pid, to) {
    const s = this.s, m = s.wwi, author = m.order[m.k];
    if (s.phase !== "vote" || pid === author || !s.players[to] || to === pid || pid in m.guesses) return;
    m.guesses[pid] = to;
    if (this.ids().filter((id) => id !== author).every((id) => id in m.guesses)) this.wwiReveal();
  }
  wwiReveal() {
    const s = this.s, m = s.wwi, author = m.order[m.k], right = [], wrong = [];
    for (const [id, g] of Object.entries(m.guesses)) (g === author ? right : wrong).push(id);
    for (const id of right) m.pts[id] = (m.pts[id] || 0) + 1;
    m.pts[author] = (m.pts[author] || 0) + wrong.length; // authors score for every player they fool
    m.res = { author, right, wrong };
    s.phase = "reveal"; this.alarmIn = 6000;
  }
  wwiNextRound() {
    const s = this.s, m = s.wwi;
    if (++m.r >= m.n) { m.answers = {}; m.order = []; m.guesses = {}; s.phase = "over"; s.over = "done"; return; }
    this.wwiRound();
  }
  wwiTick() {
    const s = this.s, m = s.wwi;
    if (s.phase === "play") { for (const id of this.ids()) if (!(id in m.answers)) m.answers[id] = null; this.wwiGuessStart(); }
    else if (s.phase === "vote") this.wwiReveal();
    else if (s.phase === "reveal") {
      if (++m.k >= m.order.length) this.wwiNextRound();
      else { m.guesses = {}; m.res = null; s.phase = "vote"; this.alarmIn = 20000; }
    }
  }
}
