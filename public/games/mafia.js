// Mafia screens: night picks, day vote, dawn and verdict reveals, end.
const ROLE = { mafia: ["Mafia", "Pick someone to eliminate. Your partner picks too, silently."], doctor: ["Doctor", "Pick someone to protect tonight. You may pick yourself."], detective: ["Detective", "Pick someone to investigate. You learn if they are mafia."], villager: ["Villager", "Pick anyone to watch. It changes nothing, but nobody can tell you apart."] };
const EM = { mafia: rolIco("mafia"), doctor: rolIco("doctor"), detective: rolIco("detective"), villager: rolIco("villager") };
const rolesHtml = (f) => f.roles ? `<div class="plist">${S.players.map((p) => `<div class="pl ${f.alive[p.id] ? "" : "off"}"><i style="background:${COLORS[p.c]}">${EM[f.roles[p.id]]}</i><b>${esc(p.name)}</b></div>`).join("")}</div>` : "";
const tgList = (att, pool, f) => `<div class="targets">${pool.map((p) => `<button class="tg ${f.mine === p.id ? "on" : ""}" ${att}="${p.id}" ${f.mine ? "disabled" : ""}><i style="background:${COLORS[p.c]}">${initial(p.name)}</i>${esc(p.name)}</button>`).join("")}</div>`;
function mfView() {
  const f = S.mf, ph = S.phase, al = S.players.filter((p) => f.alive[p.id]), me = !!f.alive[pid], R = ROLE[f.role], d = f.dawn, o = f.out;
  const dawnTxt = d ? (d.dead ? `${who(d.dead)} was eliminated in the night.` : d.saved ? "Someone was attacked, but the doctor saved them." : "Nobody died last night.") : "";
  const inv = f.inv ? `<p class="role"><b>${EM.detective} ${who(f.inv.to)} is ${f.inv.mafia ? "mafia" : "not mafia"}</b></p>` : "";
  let body = "";
  if (!me) body = `<p class="hint">You are out. Watch quietly and say nothing.</p>${rolesHtml(f)}`;
  else if (ph === "night") body = `<div class="role"><b>${EM[f.role]} ${R[0]}</b><p>${R[1]}</p>${f.allies.length > 1 ? `<p>Your team: ${f.allies.map(who).join(", ")}</p>` : ""}</div>${tgList("data-a", f.role === "mafia" ? al.filter((p) => !f.allies.includes(p.id)) : f.role === "doctor" ? al : al.filter((p) => p.id !== pid), f)}<p class="hint">${f.mine ? "Locked in. Eyes down until morning." : "Choose quietly."}</p>`;
  else if (ph === "day") body = `<p class="hint">${dawnTxt}</p>${inv}<h2 class="q">Who is the mafia?</h2>${tgList("data-c", al.filter((p) => p.id !== pid), f)}<button class="btn" data-c="skip" ${f.mine ? "disabled" : ""}>Skip vote</button><p class="hint">Talk it out loud, then vote.${f.mine ? " Locked in." : ""}</p>`;
  app.innerHTML = `${bar()}<main><div class="hud"><div class="lvl">${ph === "night" || ph === "dawn" ? "Night" : "Day"}<b>${f.rnd}</b></div><div class="hint">${al.length} alive, ${f.done} ready</div></div>${body}</main>
  ${ph === "dawn" ? `<div class="ov"><div class="panel"><h2>Morning</h2><p>${dawnTxt}</p>${inv}</div></div>` : ""}
  ${ph === "verdict" ? `<div class="ov"><div class="panel"><h2>${o.id ? who(o.id) + " is out" : "No one is out"}</h2>${o.id ? `<div class="flip" style="--i:0"><div class="card mini">${EM[o.role]}</div><span>${ROLE[o.role][0]}</span></div>` : `<p class="hint">The vote was tied or skipped.</p>`}</div></div>` : ""}`;
}
function mfEnd() {
  const w = S.over === "town";
  app.innerHTML = `${bar()}<main class="mid"><div class="trophy">${ico(S.game)}</div><h2>${w ? "The town wins" : "The mafia wins"}</h2><p class="hint">Here is who everyone was.</p>${rolesHtml(S.mf)}<button class="btn primary big" id="ag">Play again</button></main>`;
}
