// How to play, in plain words. Used on the home screen, in the lobby, and behind the Rules button during a game.
const RULES = {
  mind: { icon: "🃏", title: "Pamoja", tag: "A silent card game for the whole team.", steps: [
    "Everyone gets cards numbered 1 to 100. No talking, no signals.",
    "Play your lowest card when the moment feels right. Together you must play all cards from lowest to highest.",
    "If someone still holds a lower card than the one just played, the team loses a life and those cards are shown.",
    "Clear every level to win. Each level, everyone gets one more card."] },
  mlt: { icon: "🎭", title: "Most Likely To", tag: "Vote for who fits the prompt.", steps: [
    "A prompt appears, like Most likely to be late to their own wedding.",
    "Everyone votes for one person at the same time. You cannot vote for yourself.",
    "The bars show who got the most votes. Six rounds, then the crown."] },
  mafia: { icon: "😈", title: "Mafia", tag: "Find the traitors before they find you.", steps: [
    "Everyone gets a secret role on their phone: Mafia, Doctor, Detective or Villager.",
    "Night: everyone secretly picks a person. Mafia choose who to eliminate, the Doctor protects someone, the Detective investigates. Villagers pick anyone as a decoy.",
    "Day: talk it out loud, then everyone votes for who to put out. Their role is revealed.",
    "The town wins when all Mafia are out. The Mafia win when they equal the rest. If you are out, stay silent."] },
  imp: { icon: "🕵️", title: "Imposter", tag: "Spot the one who does not know the word.", steps: [
    "Everyone sees a secret word, except one imposter who only sees the category.",
    "Go around in the shown order and give one hint each. Do not be too obvious.",
    "The host starts the vote. If the imposter is caught, everyone else scores 1. If not, the imposter scores 2."] },
  pick: { icon: "🐺", title: "Pick a Side", tag: "Choose, then defend your choice.", steps: [
    "A choice appears: two options, or a hot take like Avocado with Overrated or Underrated.",
    "Everyone picks at the same time. No sitting on the fence.",
    "The room sees who picked what. Whoever stood alone is the lone wolf, so explain yourself."] },
  wwi: { icon: "✍️", title: "Who Wrote It", tag: "Guess who wrote each answer.", steps: [
    "The host picks a mode: Silly, Family or Spicy.",
    "A prompt appears. Everyone writes a short answer in secret. You can pass on personal ones.",
    "Each answer is shown without a name. Guess who wrote it.",
    "You score for good guesses. Authors score for every person they fool."] },
  spec: { icon: "🎯", title: "Spectrum", tag: "Read each other's minds.", steps: [
    "One player is the clue giver and sees a hidden spot between two opposite words, like Bland and Spicy.",
    "They say a word or phrase out loud that fits that spot. No numbers.",
    "Everyone else slides to where they think the spot is and locks in.",
    "Closer guesses score more. The clue giver scores the average."] },
  santa: { icon: "🎁", title: "Secret Santa", tag: "A private name draw for a gift exchange.", steps: [
    "Tap Reveal to see who you are buying a gift for. Then hide it again.",
    "Nobody can see anyone else's name, and nobody can draw themselves.",
    "When everyone has looked, the host finishes the draw and the app forgets it. If someone is offline, the host can redraw."] },
  mem: { icon: "🧠", title: "Pair Up", tag: "Find the matching pairs.", steps: [
    "Everyone gets the same board of icons, in pairs. It is shown face up for a few seconds. Memorise it.",
    "Then it flips face down. Tap two cards to try to find a matching pair.",
    "Everyone plays at the same time on their own phone. You can see how the others are doing.",
    "A point per pair, plus 3, 2 and 1 for the first three to finish."] },
  dice: { icon: "🎲", title: "Liar's Dice", tag: "Bluff your way to the last die.", steps: [
    "Everyone has 5 secret dice. Only you can see yours.",
    "On your turn, bid or call Liar. A bid is a claim about ALL dice at the table, like five 3s means at least five dice show a 3.",
    "The next player must raise: more dice of any face, or the same number with a higher face. Or they call Liar.",
    "Calling Liar shows every die. If the bid was true, the caller loses a die. If it was false, the bidder loses one.",
    "Last player with dice wins."] },
  bomb: { icon: "💣", title: "Bomb Pass", tag: "Hot potato with a hidden fuse.", steps: [
    "A bomb starts with one player. A hidden fuse burns for 12 to 30 seconds.",
    "If you have it, tap someone to pass it. You cannot pass it straight back.",
    "When it blows, whoever holds it takes a hit. After 5 rounds, fewest hits wins."] },
  clock: { icon: "⏱️", title: "Stop the Clock", tag: "Trust your inner timer.", steps: [
    "A target time appears, like 8.00 seconds. A counter starts, then hides after 2 seconds.",
    "Tap STOP when you think the target time has passed.",
    "Closest to the target scores 3, then 2, then 1."] },
};
function showRules(k) {
  const r = RULES[k];
  if (!r) return;
  document.querySelector(".sheet")?.remove();
  const d = document.createElement("div");
  d.className = "sheet";
  d.innerHTML = `<div class="card2"><div class="ic">${r.icon}</div><h2>${esc(r.title)}</h2><p class="hint">${esc(r.tag)}</p><ol>${r.steps.map((x) => `<li>${esc(x)}</li>`).join("")}</ol><button class="btn primary big" id="x">Got it</button></div>`;
  d.onclick = (e) => { if (e.target === d || e.target.id === "x") d.remove(); };
  document.body.append(d);
}
