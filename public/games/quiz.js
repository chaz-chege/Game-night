// Quick Quiz screens: four big coloured answers, then the right one lights up.
const QC = ["#FF8A93", "#6CC9FF", "#FFD15C", "#6FE0A6"];
function quizView() {
  const m = S.quiz, rev = S.phase === "reveal", r = m.res, pct = Math.round((m.left / 15000) * 100), key = "q" + m.r + (rev ? "r" : m.mine ?? "");
  const old = $("#qz"); if (old && old.dataset.k === key) { if (!rev) $("#cnt").textContent = `${m.done} of ${S.players.length} answered`; return; }
  const mine = rev ? r.got[pid] || 0 : 0;
  app.innerHTML = `${bar()}<main id="qz" data-k="${key}"><div class="hud"><div class="lvl">Question<b>${m.r + 1}</b><small>of ${m.n}</small></div><div class="lvl">${tv ? "" : (m.pts[pid] || 0) + " pts"}</div></div>
  ${rev ? "" : `<div class="drain"><i style="width:${pct}%;--w:${pct}%;animation:drainv ${m.left}ms linear forwards"></i></div>`}<h2 class="q">${esc(m.q)}</h2>
  <div class="qopts">${m.o.map((o, i) => `<button class="qo ${m.mine === i ? "on" : ""} ${rev ? (i === r.a ? "yes" : "dim") : ""}" style="--c:${QC[i]}" data-s="${i}" ${rev || m.mine !== null ? "disabled" : ""}>${esc(o)}</button>`).join("")}</div>
  ${rev ? `<h2 class="q">${tv ? (Object.keys(r.got).length ? "Nice one!" : "Nobody knew that") : mine ? "+" + mine : m.mine === null ? "Too slow!" : "Not this time"}</h2><div class="plist">${S.players.filter((p) => r.got[p.id]).map((p) => `<div class="pl"><i style="background:${COLORS[p.c]}">${initial(p.name)}</i><b>${esc(p.name)}</b><em>+${r.got[p.id]}</em></div>`).join("")}</div>` : `<p class="hint" id="cnt">${m.done} of ${S.players.length} answered</p>`}</main>`;
  if (rev) mine || tv ? Snd.ding() : Snd.no();
}
const quizEnd = () => ptsEnd(S.quiz.pts, "is the brain of the family");
