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
    "The worst thing to find in your soup", "A new flavour of crisps nobody asked for", "The worst name for a baby", "What the goat said when it saw the visitors", "A sign you should never see in a hospital", "The title of a film about your week", "The worst thing to say to a police officer", "A useless superpower", "What dogs talk about when we leave", "The worst song for a wedding", "A new Olympic sport you would win", "The last thing you want to hear from a pilot", "What aliens would write about Earth in a review", "A terrible name for a restaurant", "The worst place to fall asleep",
  ],
  family: [
    "Something you did as a kid that you still defend", "The meal you could eat every single day", "A song you secretly know every word to",
    "Your most unusual talent", "The silliest thing you were scared of as a kid", "What you would buy first if you won the lottery",
    "Your go-to excuse", "A place you dream of visiting",
    "The best thing you can cook", "A smell that takes you back to childhood", "Something you are weirdly good at", "The best holiday you ever had", "A film you could watch every week", "Your dream job when you were eight", "The kindest thing somebody did for you", "Something you still cannot do", "The food you refuse to eat", "What you would do with one extra hour a day", "A person you would love to have lunch with", "Your favourite thing about this family",
    "The best smell in the kitchen", "A rule you would add to this house", "Something you always lose", "The first thing you do when you are home alone", "A teacher you will never forget, and why", "The longest you ever stayed awake, and why", "A chore you would happily never do again", "The best present you ever gave", "A game you loved as a child", "Something that always makes you laugh", "The bravest thing you ever did", "What you would call your autobiography", "Something you believed as a child that was not true", "The thing you would save first from a fire", "Your perfect breakfast",
  ],
  spicy: [
    "The most embarrassing thing I ever did in public", "A white lie I tell all the time", "A text I regret sending", "The silliest thing I ever spent money on",
    "The worst advice I ever followed", "Something I pretend to like", "What this family would be arrested for", "The real reason I was late",
    "The last thing I searched for", "Something I broke and never admitted", "The worst haircut I ever had", "A rule I break every week", "The most childish thing I still do", "Something I would never tell my boss", "The longest I have gone without a shower", "A present I secretly hated", "The pettiest thing I ever did", "A food I steal from the fridge", "What I really do when I say I am busy", "Somebody famous I had a crush on",
    "The worst haircut I ever had", "Something I broke and never owned up to", "The worst lie I ever got away with", "The strangest thing I ever ate", "The most trouble I ever got into at school", "Something I pretend to like", "The pettiest thing I ever did", "A nickname I hope nobody here remembers", "The worst present I ever got", "What I really do when I say I am busy", "The longest I ever went without a shower", "Something I am far too competitive about", "The worst thing I ever cooked", "A habit of mine that annoys people", "The last thing I searched for online that I can admit to",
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
