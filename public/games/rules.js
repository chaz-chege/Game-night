// How to play, in plain words. Used on the home screen, in the lobby, and behind the Rules button during a game.
const RULES = {
  mind: { title: "Silent Cards", tag: "A silent card game for the whole team.", steps: [
    "Everyone gets cards numbered 1 to 100. No talking, no signals.",
    "Play your lowest card when the moment feels right. Together you must play all cards from lowest to highest.",
    "If someone still holds a lower card than the one just played, the team loses a life and those cards are shown.",
    "Clear every level to win. Each level, everyone gets one more card."] },
  mlt: { title: "Most Likely To", tag: "Vote for who fits the prompt.", steps: [
    "A prompt appears, like Most likely to be late to their own wedding.",
    "Everyone votes for one person at the same time. You cannot vote for yourself.",
    "The bars show who got the most votes. Six rounds, then the crown."] },
  mafia: { title: "Mafia", tag: "Find the traitors before they find you.", steps: [
    "Everyone gets a secret role on their phone: Mafia, Doctor, Detective or Villager.",
    "Night: everyone secretly picks a person. Mafia choose who to eliminate, the Doctor protects someone, the Detective investigates. Villagers pick anyone as a decoy.",
    "Day: talk it out loud, then everyone votes for who to put out. Their role is revealed.",
    "The town wins when all Mafia are out. The Mafia win when they equal the rest. If you are out, stay silent."] },
  imp: { title: "Imposter", tag: "Spot the one who does not know the word.", steps: [
    "Everyone sees a secret word, except one imposter who only sees the category. From round 3 the imposter gets a similar word and is not told!",
    "Go around in the shown order and give one hint each. Do not be too obvious.",
    "The host starts the vote. If the imposter is caught, everyone else scores 1. If not, the imposter scores 2."] },
  pick: { title: "Pick a Side", tag: "Choose, then defend your choice.", steps: [
    "A choice appears: two options, or a hot take like Avocado with Overrated or Underrated.",
    "Everyone picks at the same time. No sitting on the fence.",
    "The room sees who picked what. Whoever stood alone is the lone wolf, so explain yourself."] },
  wwi: { title: "Who Wrote It", tag: "Guess who wrote each answer.", steps: [
    "The host picks a mode: Silly, Family or Cheeky.",
    "A prompt appears. Everyone writes a short answer in secret. You can pass on personal ones.",
    "Each answer is shown without a name. Guess who wrote it.",
    "You score for good guesses. Authors score for every person they fool."] },
  spec: { title: "Spectrum", tag: "Read each other's minds.", steps: [
    "One player is the clue giver and sees a hidden spot between two opposite words, like Bland and Spicy.",
    "They say a word or phrase out loud that fits that spot. No numbers.",
    "Everyone else slides to where they think the spot is and locks in.",
    "Closer guesses score more. The clue giver scores the average."] },
  santa: { get title() { return skin("santa"); }, tag: "A private name draw for a gift exchange.", steps: [
    "Tap Reveal to see who you are buying a gift for. Then hide it again.",
    "Nobody can see anyone else's name, and nobody can draw themselves.",
    "When everyone has looked, the host finishes the draw and the app forgets it. If someone is offline, the host can redraw."] },
  mem: { title: "Pair Up", tag: "Find the matching pairs.", steps: [
    "Everyone gets the same board of icons, in pairs. It is shown face up for a few seconds. Memorise it.",
    "Then it flips face down. Tap two cards to try to find a matching pair.",
    "Everyone plays at the same time on their own phone. You can see how the others are doing.",
    "A point per pair, plus 3, 2 and 1 for the first three to finish."] },
  bomb: { title: "Bomb Pass", tag: "Hot potato with a hidden fuse.", steps: [
    "A bomb starts with one player. A hidden fuse burns for 12 to 30 seconds.",
    "If you have it, tap someone to pass it. You cannot pass it straight back.",
    "When it blows, whoever holds it takes a hit. After 5 rounds, fewest hits wins."] },
  clock: { title: "Stop the Clock", tag: "Trust your inner timer.", steps: [
    "A target time appears, like 8.00 seconds. A counter starts, then hides. By the last round you never see it at all.",
    "Tap STOP when you think the target time has passed.",
    "Closest to the target scores 3, then 2, then 1."] },
  rush: { get title() { return skin("rush"); }, tag: "Mash your phone. Mind the lights.", get steps() { return [
    `Every phone is a ${RACER[theme][1]}. Tap as fast as you can to race to the line.`,
    "Tap only on green. A tap on red slides you backwards.",
    "First three home score 3, 2 and 1. The last of three races counts double."]; } },
  quiz: { title: "Quick Quiz", tag: "Fast fingers, big brains.", steps: [
    "A question and four answers appear on every phone. You have 15 seconds.",
    "Right answers score. Faster right answers score more.",
    "The last question is worth double, so nobody is out of it."] },
  act: { title: "Act It Out", tag: "Charades, with the phone as referee.", steps: [
    "One player acts out the word on their phone. No talking and no sounds.",
    "Everyone else shouts guesses. When someone gets it, the actor taps Got it and picks who. Both score 1.",
    "Skip if it is too hard. Each turn is 60 seconds, and everyone acts once."] },
  fib: { title: "Big Fat Fib", tag: "Lie well. Spot the truth.", steps: [
    "A strange but true fact appears with a gap in it. Everyone fills the gap with a lie.",
    "All the lies are mixed with the real answer. Pick the one you believe.",
    "Finding the truth scores 2. Every person who falls for your lie scores you 1."] },
  clash: { title: "Punchline", tag: "Finish the line. Get the laugh.", steps: [
    "Everyone gets the same silly line and writes the funniest answer they can.",
    "The answers appear without names. Vote for the one that made you laugh. Not your own!",
    "One point per vote. The last round counts double."] },
  doodle: { title: "Doodle Chain", tag: "Whispers, but with terrible drawings.", steps: [
    "Your phone gives you something silly to draw.",
    "Your drawing goes to the next person, who guesses what it is. Their guess goes to somebody else, who draws it.",
    "At the end every chain is revealed from start to finish. Tap the heart on your favourite bits."] },
  snakes: { title: "Snakes and Ladders", tag: "One roll from glory. Or a snake.", steps: ["Tap Roll when it is your go. Ladders carry you up. Snakes slide you down.", "Roll a six or land on a star and you go again.", "First to square 64 wins."] },
  tycoon: { title: "Mtaa Money", tag: "Own the street. Charge your cousins.", steps: ["Roll, move and buy the shops you land on. Anyone who lands on yours pays you rent.", "Own both shops of a colour and the rent goes up. Land on your own shop to make it bigger.", "On somebody else's shop you pay the rent, then you may take it over for double its value.", "Ten rounds. Cash plus shops decides who is richest."] },
  tally: { title: "Scoreboard", tag: "Keep score for any game you like.", steps: ["Playing cards, football or anything else? Use this to keep score.", "Anyone can add points for anyone from their phone. Undo takes back the last one.", "The host finishes the game and the winner gets the crown."] },
  brawl: { get title() { return skin("brawl"); }, tag: "Your phone is the controller.", steps: [
    "You need the big screen for this one: a tablet, laptop or TV that everyone can see.",
    "Drag to run. Tap THROW to throw the way you are facing. Four hits and you are out.",
    "Grab the white bubbles for a shield, speed or a triple throw. The edges close in, so keep moving. Three rounds."] },
};
const NEWG = ["fib", "clash", "doodle", "brawl", "snakes", "tycoon", "tally"];
function showRules(k) {
  const r = RULES[k];
  if (!r) return;
  document.querySelector(".sheet")?.remove();
  const d = document.createElement("div");
  d.className = "sheet";
  d.innerHTML = `<div class="card2"><div class="ic">${ico(k)}</div><h2>${esc(r.title)}</h2><p class="hint">${esc(r.tag)}</p><ol>${r.steps.map((x) => `<li>${esc(x)}</li>`).join("")}</ol><button class="btn primary big" id="x">Got it</button></div>`;
  d.onclick = (e) => { if (e.target === d || e.target.id === "x") d.remove(); };
  document.body.append(d);
}
