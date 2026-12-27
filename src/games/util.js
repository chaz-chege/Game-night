import "../../public/games/bank.js"; // the same words and prompts the one-device games use
// Fisher-Yates. Array.sort with a random comparator is biased, so never use that to shuffle.
export function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
// n things from a list that this room has not had yet. When a list runs dry it starts again, holding back the newest four fifths.
const mark = (x) => { let h = 7; for (const c of JSON.stringify(x)) h = (h * 31 + c.codePointAt(0)) >>> 0; return h.toString(36); };
export function fresh(s, key, list, n) {
  const all = (s.seen ||= {}), out = [], open = () => shuffle(list.filter((x) => !(all[key] || []).includes(mark(x)) && !out.includes(x)));
  out.push(...open().slice(0, n));
  if (out.length < n) { all[key] = (all[key] || []).slice(-Math.max(1, Math.min(Math.ceil(list.length * 0.8), list.length - n))); out.push(...open().slice(0, n - out.length)); }
  if (out.length < n) out.push(...shuffle(list.filter((x) => !out.includes(x))).slice(0, n - out.length));
  (all[key] ||= []).push(...out.map(mark)); return out;
}
