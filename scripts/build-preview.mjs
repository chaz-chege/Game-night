// Builds preview.html: the real client and the real room logic, wired together in one page.
import { readFileSync, writeFileSync } from "node:fs";
const GAMES = ["mind", "mlt", "mafia", "imp", "pick", "wwi", "spec", "santa", "mem", "dice", "bomb", "clock", "rules"];
const rd = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const strip = (s) => s.replace(/^import .*$/gm, "").replace(/^export default \{[\s\S]*?^\};\n/m, "").replace(/^export /gm, "");
const server = "class DurableObject { constructor(ctx, env) { this.ctx = ctx; this.env = env; } }\nglobalThis.WebSocketRequestResponsePair = class {};\n" +
  ["src/games/util.js", "src/games/mind.js", "src/games/mlt.js", "src/games/mafia.js", "src/games/imp.js", "src/games/pick.js", "src/games/wwi.js", "src/games/spec.js", "src/games/santa.js", "src/games/mem.js", "src/games/dice.js", "src/games/bomb.js", "src/games/clock.js", "src/games/night.js", "src/worker.js"].map((f) => strip(rd(f))).join("\n");
// The preview joins every module into one script, so top-level names must be unique across files.
const seen = new Map();
for (const f of ["src/games/util.js", "src/games/mind.js", "src/games/mlt.js", "src/games/mafia.js", "src/games/imp.js", "src/games/pick.js", "src/games/wwi.js", "src/worker.js"]) {
  for (const m of rd(f).matchAll(/^(?:export )?(?:const|let|class|function)\s+(\w+)/gm)) {
    if (seen.has(m[1])) throw new Error(`Name "${m[1]}" is declared in both ${seen.get(m[1])} and ${f}. Rename one.`);
    seen.set(m[1], f);
  }
}
// Same rule for the client: every script shares one page, so duplicate top-level names would break it.
const seenC = new Map();
for (const f of ["public/index.html", ...GAMES.map((g) => "public/games/" + g + ".js")]) {
  for (const m of rd(f).matchAll(/^(?:const|let|class|function)\s+(\w+)/gm)) {
    if (seenC.has(m[1])) throw new Error(`Client name "${m[1]}" is declared in both ${seenC.get(m[1])} and ${f}. Rename one.`);
    seenC.set(m[1], f);
  }
}
let client = rd("public/index.html");
for (const g of GAMES) client = client.replace('<script src="/games/' + g + '.js"></script>', () => "<script>" + rd("public/games/" + g + ".js") + "</script>");
const pre = 'try{const m={};Object.defineProperty(window,"localStorage",{value:{getItem:k=>k in m?m[k]:null,setItem:(k,v)=>{m[k]=String(v)}}})}catch(e){}history.replaceState=()=>{};window.WebSocket=parent.wsFor();';
client = client.replace("<head>", () => "<head><script>" + pre + "</script>");
const html = rd("scripts/preview.template.html").replace("/*SERVER*/", () => server).replace("/*CLIENT*/", () => JSON.stringify(client).replace(/</g, "\\u003c"));
writeFileSync(new URL("../public/preview.html", import.meta.url), html);
console.log("public/preview.html", html.length, "bytes");
