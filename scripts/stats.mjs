// Prints the daily totals. npm run stats, or npm run stats -- --local for the copy on this computer.
import { spawnSync } from "node:child_process";
const where = process.argv.includes("--local") ? "--local" : "--remote";
const r = spawnSync(`wrangler d1 execute naninext-counts ${where} --json --command "SELECT day, what, tag, n FROM counts ORDER BY day"`, { encoding: "utf8", shell: true }); // npm run puts wrangler on the path
let rows; try { rows = JSON.parse(r.stdout)[0].results; } catch { console.error(r.stdout + r.stderr); process.exit(1); }
if (!rows.length) { console.log("Nothing counted yet."); process.exit(); }
const sum = (f) => rows.filter(f).reduce((t, x) => t + x.n, 0), days = [...new Set(rows.map((x) => x.day))].slice(-14);
console.table(days.map((d) => { const s = (what, tag) => sum((x) => x.day === d && x.what === what && (!tag || x.tag.startsWith(tag))); return { day: d, visits: s("visit"), "came back": s("visit", "back"), games: s("play"), "one device": s("play", "one:"), solo: s("play", "solo:"), rooms: s("play", "room:"), "groups, first day": s("group", "first"), "groups, came back": s("group", "again") }; }));
for (const [what, title] of [["from", "Where visits came from"], ["page", "First page"], ["play", "Games started"]]) {
  const t = {}; for (const x of rows) if (x.what === what) t[x.tag] = (t[x.tag] || 0) + x.n;
  console.log("\n" + title); for (const [k, n] of Object.entries(t).sort((a, b) => b[1] - a[1]).slice(0, 15)) console.log(String(n).padStart(6), k);
}
