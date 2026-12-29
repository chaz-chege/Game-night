// Daily totals: visits, where they came from, and games started. Never names, room codes, addresses or ids.
// Only labels on these lists are stored, so nobody can fill the table with their own words.
const ONE = "bomb freeze rush snap snakes tycoon tally puck hum dip chimney midnight candles mafia panic wires letters hot five duel imp mlt santa guess rumble draw quiz".split(" ");
const SOLOS = "four dama puck pairs brain rush snap panic snakes tycoon wires chimney midnight candles".split(" ");
export const COUNTED = {
  visit: ["new", "back"], // back: this browser has been here on an earlier day
  page: ["home", "imposter", "mafia", "charades", "invite"],
  from: ["direct", "google", "search", "tiktok", "youtube", "instagram", "facebook", "whatsapp", "x", "neatkit", "other"],
  play: [...ONE.map((k) => "one:" + k), ...SOLOS.map((k) => "solo:" + k)],
  group: ["first", "again"], // again: this device has run a group game on an earlier day
  people: ["one"],
};
const nairobiDay = () => new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10);
export async function addCounts(env, rows) {
  if (!env?.DB || !rows.length) return;
  const q = env.DB.prepare("INSERT INTO counts (day, what, tag, n) VALUES (?1, ?2, ?3, ?4) ON CONFLICT (day, what, tag) DO UPDATE SET n = n + ?4"), day = nairobiDay();
  try { await env.DB.batch(rows.map(([what, tag, n = 1]) => q.bind(day, what, tag, n))); } catch (e) { console.error("count", e.message); } // a lost count must never cost anybody their game
}
// Keeps the rows a browser is allowed to send, and drops the rest.
export function cleanCounts(list) {
  const seen = new Set();
  return (Array.isArray(list) ? list : []).slice(0, 6).filter((r) => Array.isArray(r) && Object.hasOwn(COUNTED, r[0]) && COUNTED[r[0]].includes(r[1]) && !seen.has(r[0]) && seen.add(r[0]))
    .map(([what, tag, n]) => [what, tag, what === "people" ? Math.min(20, Math.max(1, Math.floor(+n) || 1)) : 1]);
}
