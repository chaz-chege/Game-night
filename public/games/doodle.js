// Doodle Chain screens: a small drawing pad, a guess box, and the reveal that everybody is waiting for.
const DINK = ["#221B45", "#E0343F", "#1E9E63", "#2F7BEA", "#F0A000", "#FFFFFF"];
let ddKey = "", ddInk = [], ddCol = 0, ddEnd = null;
// Strokes are [colour, x, y, x, y, ...] on a 200 by 200 grid. The last colour is the eraser.
function inkOn(cv, strokes) {
  const x = cv.getContext("2d"), k = cv.width / 200; x.fillStyle = "#fff"; x.fillRect(0, 0, cv.width, cv.height); x.lineCap = x.lineJoin = "round";
  for (const s of strokes) { x.strokeStyle = DINK[s[0]]; x.lineWidth = (s[0] === 5 ? 16 : 4) * k; x.beginPath(); x.moveTo(s[1] * k, s[2] * k); if (s.length === 3) x.lineTo(s[1] * k + 0.1, s[2] * k); for (let i = 3; i < s.length; i += 2) x.lineTo(s[i] * k, s[i + 1] * k); x.stroke(); }
}
const ddId = (m) => [code, m.k, m.task?.w].join("|"), ddSave = () => S?.doodle?.task && ls.set("inkat", JSON.stringify([ddId(S.doodle), ddInk])), ddOld = (m) => { try { const o = JSON.parse(ls.get("inkat")); return o[0] === ddId(m) ? o[1] : []; } catch { return []; } }; // a half finished drawing survives a reload
const inkBox = (i) => `<canvas class="ink" width="600" height="600" data-ink="${i}"></canvas>`;
function ddSend() { const m = S?.doodle; if (!m || S.phase !== "play" || m.mine) return; clearTimeout(ddEnd); if (m.k % 2) send({ t: "say", k: m.k, text: $("#dg")?.value || "" }); else send({ t: "ink", k: m.k, ink: ddInk }); }
function doodleView() {
  const m = S.doodle, ph = S.phase, key = ph + (ph === "play" ? m.k + (m.mine ? "w" : "") : m.show), el = $("#dd");
  if (el && el.dataset.k === key) { const c = $("#cnt"); if (c) c.innerHTML = tv ? doneRow(m.done) : `${m.done.length} of ${S.players.length} done`; if (ph === "reveal") app.querySelectorAll("[data-like]").forEach((b) => { const n = Object.values(m.likes).filter((v) => v === b.dataset.like).length; b.textContent = n ? "❤️ " + n : "❤️"; b.classList.toggle("on", m.liked === b.dataset.like); }); return; }
  ddKey = key; clearTimeout(ddEnd);
  const hud = (t) => `<div class="hud"><div class="lvl">${t}</div></div>`; let body;
  if (ph === "play") {
    const wait = `<${tv ? "div" : "p"} class="hint" id="cnt">${tv ? doneRow(m.done) : `${m.done.length} of ${S.players.length} done`}</${tv ? "div" : "p"}>`, bar1 = drainBar(m.left, m.k % 2 ? 40000 : 70000), h = hud(`Step<b>${m.k + 1}</b><small>of ${m.steps}</small>`);
    if (tv || !m.task) body = `${h}${bar1}<div class="heroart wob mid" style="flex:1;display:grid;place-items:center">${ico("doodle")}</div><h2 class="q">${m.k % 2 ? "What on earth is that? Guess on your phone." : "Draw what your phone tells you. No letters!"}</h2>${wait}`;
    else if (m.mine) body = `${h}<div class="mid" style="flex:1;display:flex;flex-direction:column;gap:14px"><div class="heroart wob">${ico("doodle")}</div><h2 class="q">Passed on. No going back now.</h2></div>${wait}`;
    else if (m.k % 2) body = `${h}${bar1}<h2 class="q">What is this?</h2>${inkBox("t")}<input id="dg" maxlength="50" placeholder="It looks like..." autocomplete="off"><button class="btn primary big" id="ddok">That is my guess</button>`;
    else { ddInk = ddOld(m); ddCol = 0; body = `${h}${bar1}<h2 class="q">${esc(m.task.w)}</h2><canvas class="ink" id="pad" width="800" height="800"></canvas><div class="inks">${DINK.map((c, i) => `<button style="--c:${c}" class="${i ? "" : "on"}" data-dk="${i}" aria-label="${["Dark", "Red", "Green", "Blue", "Orange", "Eraser"][i]}"></button>`).join("")}<button class="btn" id="ddundo" style="width:auto;border-radius:16px">Undo</button></div><button class="btn primary big" id="ddok">Done drawing</button>`; }
  } else {
    const it = (e, i) => `<div class="link" style="--i:${i + 1}"><div class="cap">${ava(S.players.find((p) => p.id === e.by)?.name || "?", S.players.find((p) => p.id === e.by)?.c || 0)}<b>${who(e.by)} ${i % 2 ? "guessed" : "drew"}</b><button class="like" data-like="${e.by}" data-v="${e.by}" ${tv || e.by === pid || m.liked ? "disabled" : ""}>❤️</button></div>${i % 2 ? `<div class="says">${esc(e.v)}</div>` : inkBox(i)}</div>`;
    body = `${hud(`Chain<b>${m.show + 1}</b><small>of ${m.of}</small>`)}<div class="chain"><div class="link" style="--i:0"><div class="cap"><b>It all began with</b></div><div class="says">${esc(m.chain.w)}</div></div>${m.chain.e.map(it).join("")}</div>${tv || S.host === pid ? '<button class="btn primary big" id="nextc">Next chain</button>' : ""}`;
  }
  app.innerHTML = `${bar()}<main id="dd" data-k="${key}">${body}</main>`;
  app.querySelectorAll("canvas[data-ink]").forEach((c) => inkOn(c, c.dataset.ink === "t" ? m.task.ink : m.chain.e[+c.dataset.ink].v));
  if (ph === "play" && !m.mine && !tv) { ddEnd = setTimeout(ddSend, Math.max(300, m.left - 200)); if ($("#pad")) padDraw($("#pad")); } // hand in whatever exists when time runs out
}
function padDraw(c) {
  inkOn(c, ddInk); let cur = null;
  const at = (e) => { const b = c.getBoundingClientRect(); return [Math.round(((e.clientX - b.left) / b.width) * 200), Math.round(((e.clientY - b.top) / b.height) * 200)]; };
  c.onpointerdown = (e) => { e.preventDefault(); c.setPointerCapture?.(e.pointerId); cur = [ddCol, ...at(e)]; ddInk.push(cur); inkOn(c, ddInk); };
  c.onpointermove = (e) => { if (!cur) return; const [x, y] = at(e), n = cur.length; if (Math.hypot(x - cur[n - 2], y - cur[n - 1]) < 3) return; cur.push(x, y); const g = c.getContext("2d"), k = c.width / 200; g.strokeStyle = DINK[ddCol]; g.lineWidth = (ddCol === 5 ? 16 : 4) * k; g.lineCap = "round"; g.beginPath(); g.moveTo(cur[n - 2] * k, cur[n - 1] * k); g.lineTo(x * k, y * k); g.stroke(); };
  c.onpointerup = c.onpointercancel = () => { cur = null; ddSave(); };
}
const doodleEnd = () => ptsEnd(S.doodle.pts, "is the heart of the art club");
app.addEventListener("click", (e) => { const b = e.target.closest("[data-dk]"); if (b) { ddCol = +b.dataset.dk; app.querySelectorAll("[data-dk]").forEach((x) => x.classList.toggle("on", x === b)); } });
Object.assign(H, { ddok: () => ddSend(), ddundo() { ddInk.pop(); ddSave(); if ($("#pad")) inkOn($("#pad"), ddInk); }, nextc() { send({ t: "nextc" }); } });
