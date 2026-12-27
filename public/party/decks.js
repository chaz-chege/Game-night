// How one-device games pick their words. The words themselves are in games/bank.js.
const DK = BANK.words, CATS = BANK.cats, THREES = BANK.threes, DUELS = BANK.duels, POINTS = BANK.points, MOVES = BANK.moves, FACTS = BANK.facts, XFACTS = BANK.xfacts, SPY = BANK.spy, SPYX = BANK.spyx, SONGS = BANK.songs, DARES = BANK.dares, GRILL = BANK.grill;
const DKNAMES = { animals: "Animals", kenya: "Around Kenya", screen: "Films and cartoons", doing: "Doing things", things: "Everyday things" };

// This device remembers what it has already asked, even after it is closed, so a list is used up before anything comes round again.
const seenBefore = (() => { try { return JSON.parse(ls.get("seen")) || {}; } catch { return {}; } })();
const markOf = (x) => hash(JSON.stringify(x)).toString(36);
const unseen = (key, list) => { const s = new Set(seenBefore[key]); return list.filter((x) => !s.has(markOf(x))); };
function deal(key, list) {
  let left = unseen(key, list);
  if (!left.length) { seenBefore[key] = (seenBefore[key] || []).slice(-Math.ceil(list.length * 0.8)); left = unseen(key, list); } // start again, but hold back the newest four fifths
  const x = any(left.length ? left : list); (seenBefore[key] ||= []).push(markOf(x)); ls.set("seen", JSON.stringify(seenBefore)); return x;
}
// Occasion entries come up often until they have all been used, then the everyday ones take over.
const nextOf = (key, o, ok = () => true) => {
  const all = o.all.filter(ok), own = theme !== "all" && o[theme] ? o[theme].filter(ok) : [], fresh = unseen(key + theme, own).length;
  return fresh && (Math.random() < 0.4 || !unseen(key, all).length) ? deal(key + theme, own) : deal(key, all);
};
// "Mix it up" leans on the occasion too: about a third of the words come from it while they last.
const nextWord = (v) => { const d = v || (DK[theme] && Math.random() < 0.34 && unseen("w" + theme, DK[theme]).length ? theme : any(Object.keys(DKNAMES))); const x = deal("w" + d, DK[d]), m = markOf(x);
  for (const k in DK) if (k !== d && DK[k].includes(x) && !seenBefore["w" + k]?.includes(m)) (seenBefore["w" + k] ||= []).push(m); // some words are in two decks
  ls.set("seen", JSON.stringify(seenBefore)); return x; };
const deckPicks = () => [["", "Mix it up"], ...(DK[theme] ? [[theme, THEMES[theme].name]] : []), ...Object.entries(DKNAMES)];
