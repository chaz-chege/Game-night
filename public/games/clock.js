// Stop the Clock screens: a counter that vanishes after two seconds, one big stop button, and the closest-wins reveal.
let clkRnd = -1, clkT0 = 0, clkTimer = null;
function clockView() {
  const m = S.clock, ph = S.phase;
  if (ph === "play" && m.r !== clkRnd) {
    const key = [code, m.r, m.target].join(), o = (ls.get("clkat") || "").split("|"), ago = o[0] === key ? Date.now() - o[1] : NaN; // after a reload the clock has kept running
    clkRnd = m.r; clkT0 = performance.now() - (ago < 60000 ? ago : 0); if (!(ago < 60000)) ls.set("clkat", key + "|" + Date.now()); clearInterval(clkTimer);
    clkTimer = setInterval(() => {
      const e = $("#clk");
      if (S.phase !== "play") return clearInterval(clkTimer);
      const t = (performance.now() - clkT0) / 1000;
      if (e) e.textContent = t < S.clock.show ? t.toFixed(2) : "?.??";
    }, 50);
  }
  let body;
  if (ph === "play") body = `<p class="hint">Stop the clock at</p><div class="bid">${m.target}.00</div><div class="clk" id="clk">${m.show ? "0.00" : "?.??"}</div>${m.mine ? '<p class="hint">Stopped. Waiting for the others.</p>' : '<button class="btn primary big" id="cstop">STOP</button>'}<p class="hint">${m.done} stopped. ${m.show ? "The counter hides after " + m.show + (m.show > 1 ? " seconds." : " second.") : "No counter this time. Trust yourself."}</p>`;
  else { const r = m.res; body = `<p class="hint">Target</p><div class="bid">${(r.target / 1000).toFixed(2)}</div><div class="plist">${r.rows.map((x) => `<div class="pl"><i style="background:${col(x.id)}">+${x.pts}</i><b>${who(x.id)}</b><em>${x.ms === null ? "no stop" : (x.ms / 1000).toFixed(2) + "s (" + (x.ms >= r.target ? "+" : "-") + (x.diff / 1000).toFixed(2) + ")"}</em></div>`).join("")}</div>`; }
  app.innerHTML = `${bar()}<main class="mid"><div class="hud" style="width:100%"><div class="lvl">Round<b>${m.r + 1}</b><small>of ${m.n}</small></div></div>${body}</main>`;
}
function clockEnd() {
  const pts = S.clock.pts, rows = S.players.map((p) => [p, pts[p.id] || 0]).sort((a, b) => b[1] - a[1]), mx = Math.max(1, rows[0][1]);
  app.innerHTML = `${bar()}<main class="mid"><div class="trophy">${ico(S.game)}</div><h2>${esc(rows[0][0].name)} has the best inner clock</h2><div class="bars">${rows.map(([p, n], i) => `<div class="br" style="--i:${i}"><span>${esc(p.name)}</span><div><i style="width:${(n / mx) * 100}%;background:${COLORS[p.c]}"></i></div><b>${n}</b></div>`).join("")}</div><button class="btn primary big" id="ag">Play again</button></main>`;
}
