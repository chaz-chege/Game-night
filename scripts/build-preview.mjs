// Builds preview.html: the real client and the real room logic, wired together in one page.
import { readFileSync, writeFileSync } from "node:fs";
const rd = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const strip = (s) => s.replace(/^import .*$/gm, "").replace(/^export default \{[\s\S]*?^\};\r?\n/m, "").replace(/^export /gm, "");
// The preview joins every module into one script, so top-level names must be unique across files.
const unique = (files, side) => {
  const seen = new Map();
  for (const f of files) for (const m of rd(f).matchAll(/^(?:export )?(?:const|let|class|(?:async )?function)\s+(\w+)/gm)) {
    if (seen.has(m[1])) throw new Error(`${side} name "${m[1]}" is declared in both ${seen.get(m[1])} and ${f}. Rename one.`);
    seen.set(m[1], f);
  }
};
// Both file lists come from the code itself, so adding a game never means editing this script.
const srv = [...new Set(["public/games/bank.js", "public/games/boards.js", "src/games/util.js", "src/games/themed.js", ...[...rd("src/worker.js").matchAll(/from "\.\/(games\/\w+\.js)"/g)].map((m) => "src/" + m[1]), "src/worker.js"])];
let client = rd("public/index.html");
const cli = [...client.matchAll(/<script src="\/([^"]+)"><\/script>/g)].map((m) => "public/" + m[1]);
unique(srv, "Server"); unique(cli, "Client");
const server = "class DurableObject { constructor(ctx, env) { this.ctx = ctx; this.env = env; } }\nglobalThis.WebSocketRequestResponsePair = class {};\n" + srv.map((f) => strip(rd(f))).join("\n");
for (const f of cli) client = client.replace(`<script src="/${f.slice(7)}"></script>`, () => "<script>" + rd(f) + "</script>");
client = client.replace('<link rel="stylesheet" href="/style.css">', () => "<style>" + rd("public/style.css") + "</style>");
const pre = 'try{const m={};Object.defineProperty(window,"localStorage",{value:{getItem:k=>k in m?m[k]:null,setItem:(k,v)=>{m[k]=String(v)}}})}catch(e){}history.replaceState=()=>{};window.WebSocket=parent.wsFor();';
client = client.replace("<head>", () => "<head><script>" + pre + "</script>");
const html = rd("scripts/preview.template.html").replace("/*SERVER*/", () => server).replace("/*CLIENT*/", () => JSON.stringify(client).replace(/</g, "\\u003c"));
writeFileSync(new URL("../public/preview.html", import.meta.url), html);
console.log("public/preview.html", html.length, "bytes");
