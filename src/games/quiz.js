// Quick Quiz: four answers, fifteen seconds, faster right answers score more. The last question counts double.
import { shuffle, fresh } from "./util.js";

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
  ["What did the wise men follow to Bethlehem?", "A star", "A river", "A camel", "A map", "xmas"],
  ["In Home Alone, what is the boy called?", "Kevin", "Buzz", "Harry", "Marv", "xmas"],
  ["What was the Grinch trying to steal?", "Christmas", "The Moon", "A sleigh", "A crown", "xmas"],
  ["Which of these is not one of Santa's reindeer?", "Bouncer", "Vixen", "Cupid", "Prancer", "xmas"],
  ["How many lords are leaping in The Twelve Days of Christmas?", "Ten", "Eight", "Eleven", "Nine", "xmas"],
  ["What did the wise men bring along with frankincense and myrrh?", "Gold", "Silver", "Silk", "Salt", "xmas"],
  ["Where is New Year's Eve famous for a giant ball dropping?", "New York", "Paris", "Sydney", "Cairo", "ny"],
  ["Which language is the title Auld Lang Syne in?", "Scots", "Latin", "German", "Welsh", "ny"],
  ["How many seconds are in a minute?", "60", "100", "30", "90", "ny"],
  ["Which country is first to reach the New Year?", "Kiribati", "Japan", "Kenya", "Brazil", "ny"],
  ["What date is New Year's Day?", "1 January", "31 December", "2 January", "1 February", "ny"],
  ["Which of these months has 30 days?", "June", "July", "May", "August", "bday"],
  ["How old is somebody in their second decade?", "10 to 19", "20 to 29", "2 to 9", "30 to 39", "bday"],
  ["What do you call three babies born together?", "Triplets", "Twins", "Trios", "Quads", "bday"],
  ["Which is the longest river in Africa?", "The Nile", "The Congo", "The Niger", "The Zambezi"],
  ["What is the capital of Rwanda?", "Kigali", "Kampala", "Bujumbura", "Dodoma"],
  ["What is the capital of Nigeria?", "Abuja", "Lagos", "Accra", "Kano"],
  ["What is the capital of Canada?", "Ottawa", "Toronto", "Vancouver", "Montreal"],
  ["What is the capital of Brazil?", "Brasilia", "Rio de Janeiro", "Sao Paulo", "Buenos Aires"],
  ["Which is the smallest country in the world?", "Vatican City", "Monaco", "Malta", "Rwanda"],
  ["Which country has the most people?", "India", "United States", "Russia", "Nigeria"],
  ["Which is the smallest continent?", "Australia", "Europe", "Antarctica", "South America"],
  ["Which African country was once called Abyssinia?", "Ethiopia", "Ghana", "Zambia", "Mali"],
  ["Which lake is famous for pink flamingos in Kenya?", "Lake Bogoria", "Lake Victoria", "Lake Chad", "Lake Malawi"],
  ["How many planets are in our solar system?", "Eight", "Seven", "Nine", "Ten"],
  ["What do you call a baby frog?", "Tadpole", "Fry", "Cub", "Chick"],
  ["What is a group of wolves called?", "A pack", "A pride", "A flock", "A school"],
  ["What is a group of fish called?", "A school", "A pack", "A herd", "A swarm"],
  ["Which animal can turn its head almost all the way round?", "Owl", "Rabbit", "Frog", "Duck"],
  ["Which mammal can truly fly?", "Bat", "Flying squirrel", "Penguin", "Lemur"],
  ["How many arms does a normal octopus have?", "Eight", "Six", "Ten", "Twelve"],
  ["What is the largest cat in the wild?", "Tiger", "Lion", "Leopard", "Jaguar"],
  ["Which bird lays the largest egg?", "Ostrich", "Eagle", "Swan", "Emu"],
  ["What is the main gas in the air we breathe?", "Nitrogen", "Oxygen", "Carbon dioxide", "Helium"],
  ["What is H2O?", "Water", "Salt", "Oxygen", "Sugar"],
  ["What is the chemical symbol for gold?", "Au", "Go", "Gd", "Ag"],
  ["Which part of the eye is coloured?", "The iris", "The pupil", "The lens", "The lid"],
  ["Which is the largest organ of the human body?", "The skin", "The heart", "The liver", "The brain"],
  ["How many chambers does the human heart have?", "Four", "Two", "Three", "Six"],
  ["What is 15 times 4?", "60", "45", "54", "64"],
  ["What is a quarter of 200?", "50", "25", "40", "75"],
  ["How many degrees are in a right angle?", "90", "45", "180", "100"],
  ["How many sides does a pentagon have?", "Five", "Six", "Four", "Seven"],
  ["What is the Roman numeral for ten?", "X", "V", "L", "C"],
  ["Who invented the World Wide Web?", "Tim Berners-Lee", "Bill Gates", "Steve Jobs", "Albert Einstein"],
  ["Who developed the theory of relativity?", "Albert Einstein", "Isaac Newton", "Marie Curie", "Charles Darwin"],
  ["Which wall is one of the most famous landmarks in China?", "The Great Wall", "Hadrian's Wall", "The Berlin Wall", "The Western Wall"],
  ["In which country would you find Machu Picchu?", "Peru", "Mexico", "Spain", "Chile"],
  ["Which country gave the United States the Statue of Liberty?", "France", "Britain", "Spain", "Italy"],
  ["Which sport is played at Wimbledon?", "Tennis", "Cricket", "Golf", "Rugby"],
  ["How many points is a try worth in rugby union?", "Five", "Three", "Seven", "Six"],
  ["Which country won the 2022 football World Cup?", "Argentina", "France", "Brazil", "Morocco"],
  ["How long is a normal football match, without extra time?", "90 minutes", "80 minutes", "100 minutes", "60 minutes"],
  ["Which Kenyan holds the men's 800 metres world record set in London in 2012?", "David Rudisha", "Eliud Kipchoge", "Paul Tergat", "Ezekiel Kemboi"],
  ["Who voices Donkey in Shrek?", "Eddie Murphy", "Chris Rock", "Will Smith", "Kevin Hart"],
  ["Which country is Wakanda in?", "It is made up", "Kenya", "Ghana", "Congo"],
  ["What is the name of Moana's chicken friend?", "Heihei", "Pua", "Maui", "Tamatoa"],
  ["What is Harry Potter's owl called?", "Hedwig", "Errol", "Dobby", "Scabbers"],
  ["Which fruit has its seeds on the outside?", "Strawberry", "Banana", "Mango", "Grape"],
  ["What is tofu made from?", "Soya beans", "Milk", "Rice", "Wheat"],
  ["Which nut is used to make marzipan?", "Almond", "Peanut", "Cashew", "Walnut"],
  ["What do you call dough cooked in India as a flat round bread, popular in Kenya?", "Chapati", "Pretzel", "Bagel", "Croissant"],
  ["Which colour do you get by mixing red and white?", "Pink", "Orange", "Purple", "Brown"],
  ["Which colour do you get by mixing red and blue?", "Purple", "Green", "Orange", "Brown"],
];
const QUIZ_MS = 15000;

export class Quiz {
  quizStart() {
    const s = this.s, pts = {}, theme = s.theme || "any";
    for (const id of this.ids()) pts[id] = 0;
    const own = fresh(s, "quiz" + theme, QUICK.filter((q) => q[5] && q[5] === theme), 3), rest = fresh(s, "quiz", QUICK.filter((q) => !q[5]), 8 - own.length);
    const qs = shuffle([...own, ...rest]).map((q) => { const o = shuffle(q.slice(1, 5)); return { q: q[0], o, a: o.indexOf(q[1]) }; });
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
