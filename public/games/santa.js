// Secret Santa screens: private reveal that can be hidden again, host redraw, and a finish screen.
let santaShow = false, santaDraw = null;
function santaView() {
  const m = S.santa, t = m.target;
  if (santaDraw !== m.id) { santaDraw = m.id; santaShow = false; } // a new or redrawn draw always starts hidden
  const body = santaShow && t
    ? `<div class="role"><small>You are buying a present for</small><b>${who(t)}</b><p>Keep it to yourself.</p></div><button class="btn" id="hide">Hide it</button>`
    : santaShow ? '<p class="hint">Drawing…</p>'
    : `<div class="role"><b>${ico("santa")} Your name is ready</b><p>Make sure nobody is looking at your screen.</p></div><button class="btn primary big" id="reveal">${m.mine ? "Show it again" : "Reveal my person"}</button>`;
  const host = S.host === pid ? `<button class="btn primary" id="sdone" ${m.seen < S.players.length ? "disabled" : ""}>Finish the draw</button><button class="btn" id="redraw">Redraw without offline players</button>` : "";
  app.innerHTML = `${bar()}<main class="mid"><h2 class="q">${skin("santa")}</h2>${body}<p class="hint">${m.seen} of ${S.players.length} have looked</p>${host}</main>`;
}
function santaEnd() {
  santaShow = false; santaDraw = null;
  app.innerHTML = `${bar()}<main class="mid"><div class="trophy">${ico(S.game)}</div><h2>The draw is done</h2><p class="hint">The app has forgotten who got whom. Keep it secret until the exchange.</p><button class="btn" id="ag">Start a new draw</button></main>`;
}
