// Sleigh Rush screens: a light, the lanes, and one enormous button.
let rushN = 0, rushBad = 0, rushAt = 0, rushRed = 0, rushOn = false;
function rushPress() {
  const m = S?.rush; if (!m || S.phase !== "play" || m.wait || m.fin.includes(pid)) return;
  if (m.green) { rushN++; Snd.tap(); }
  else if (performance.now() - rushRed > 380) { rushBad++; Snd.no(); buzz(70); rushRed = performance.now(); } // a short grace period, because news of the red light takes a moment to arrive
}
setInterval(() => { if ((rushN || rushBad) && S?.game === "rush") { send({ t: "tap", n: rushN, bad: rushBad }); rushN = rushBad = 0; } }, 220);
app.addEventListener("pointerdown", (e) => { if (e.target.closest(".mash")) { e.preventDefault(); rushPress(); } });
addEventListener("keydown", (e) => { if (e.code === "Space" && !e.repeat && S?.game === "rush" && S.phase === "play") { e.preventDefault(); rushPress(); } });
function rushView() {
  const m = S.rush, ph = S.phase, done = m.fin.includes(pid);
  if (ph === "play") {
    if (rushOn && !m.green) rushRed = performance.now();
    if (rushOn !== m.green && !m.wait) m.green ? Snd.beep(0) : Snd.no();
    rushOn = m.green;
    const lamp = m.wait ? ["wait", "Get ready"] : m.green ? ["go", "GO GO GO"] : ["", "HANDS OFF"], L = $("#lamp");
    if (L && rushAt === m.r) { // keep the button under the thumb: only move the sleighs
      L.className = "lamp " + lamp[0]; L.textContent = lamp[1];
      for (const p of S.players) $(`[data-run="${p.id}"]`)?.style.setProperty("--p", (m.pos[p.id] || 0) / m.goal);
      if (done) $(".mash").textContent = "Home!";
      return;
    }
    rushAt = m.r; rushN = rushBad = 0;
    app.innerHTML = `${bar()}<main><div class="hud"><div class="lvl">Race<b>${m.r + 1}</b><small>of ${m.n}</small></div></div><div class="lamp ${lamp[0]}" id="lamp">${lamp[1]}</div>
    <div>${S.players.map((p) => `<div class="lane"><span class="run" data-run="${p.id}" style="--p:${(m.pos[p.id] || 0) / m.goal}">${ico("rush")}${ava(p.name, p.c)}</span></div>`).join("")}</div><button class="mash">${done ? "Home!" : "TAP!"}</button></main>`;
  } else {
    rushAt = -1; rushOn = false;
    app.innerHTML = `${bar()}<main class="mid"><h2 class="q">${who(m.res[0].id)} wins race ${m.r + 1}</h2><div class="plist">${m.res.map((r) => `<div class="pl"><i style="background:${col(r.id)}">${initial(who(r.id))}</i><b>${who(r.id)}</b><em>+${r.pts}</em></div>`).join("")}</div></main>`;
  }
}
const rushEnd = () => ptsEnd(S.rush.pts, "is the fastest thumb in the room");
