// Hum It, the lucky dip, and one special for each occasion.
PG.hum = {
  name: "Hum It", line: "No words. Just you and your humming.", min: 4, teams: true,
  how: ["One person peeks at a song and hums it. No words and no actions.", "Their team shouts the title. As many songs as you can in 45 seconds.", "Everyone will be humming it for the rest of the day. Sorry."],
  play(v) {
    const s = v?.s || [0, 0], next = turns(v?.nx), total = 4; let n = v?.n || 0; const mem = () => keep("hum", { s, n, nx: next.at() });
    const turn = () => { if (n >= total) return finishTeams("hum", s); mem(); const t = n % 2; passTo("hum", next(t), `Hum for ${tname(t)}. Keep the screen to yourself!`, () => count3("hum", () => run(t), "HUM!")); };
    const run = (t) => {
      let got = 0; const show = () => ($("#wd").textContent = nextOf("song", SONGS));
      stage("hum", `${TM}<p class="say">Hum this</p><div class="huge" id="wd" style="flex:1;display:grid;place-items:center"></div><div class="row" style="width:100%"><button class="btn bad big" data-p="no">Skip</button><button class="btn good big" data-p="ok">Got it</button></div>`, { ok() { got++; s[t]++; Snd.ding(); show(); }, no() { Snd.no(); show(); } });
      show(); clock(45, () => { n++; mem(); Snd.buzz(1); stage("hum", `<p class="say">${tname(t)} got</p><div class="huge">${got}</div>${score2(s)}<button class="btn primary big wbtn" data-p="go">${n >= total ? "See who won" : "Next team"}</button>`, { go: turn }); if (got > 2) Pop.burst(80); }, { hot: 8 });
    };
    turn();
  },
};

const DIPS = { xmas: ["present", "a lump of coal", "🎁"], ny: ["cracker", "a soggy sparkler", "🧨"], bday: ["balloon", "a whoopee cushion", "🎈"], any: ["chest", "an angry crab", "🧰"] };
// Newcomers join the end of the queue with nothing. Anyone away moves to the back, so they still get a go if they return in time.
const join1 = (v) => { const ps = folk(v.ps); for (const p of pls()) if (!ps.includes(p)) { ps.push(p); if (v.s && v.bag) v.s[p.id] = 0; } return ps; };
const lastUp = (ps, n) => { for (let k = n; k < ps.length && ps[n].away; k++) ps.push(ps.splice(n, 1)[0]); };
PG.dip = {
  get name() { return skin("dip"); }, get line() { return skin("dip", 1); }, min: 2,
  get how() { const [w, bad] = DIPS[theme]; return [`Take turns to open one ${w}. Every one hides something.`, "Points, gold, a chance to steal from somebody, or a silly dare worth three points.", `Watch out for ${bad}. It costs you two.`]; },
  play(v) {
    const [word, bad, emo] = DIPS[theme], ps = v ? join1(v) : mix(pls()), N = v?.bag.length || Math.min(24, Math.max(12, Math.ceil(ps.length * 2.5))), s = v?.s || Object.fromEntries(ps.map((p) => [p.id, 0])), open = new Set(v?.open); let t = v?.t || 0;
    const kinds = ["gold", "steal", "steal", "dare", "dare", "dare", "bad", "bad", "all", "3", "3", "2"], bag = v?.bag || mix(Array.from({ length: N }, (_, i) => kinds[i] || any(["1", "2", "2", "3", "dare", "steal", "bad"])));
    const cols = ["#F0444F", "#2BB673", "#4DB8FF", "#FFC83D", "#9B7BFF", "#FF85B8"];
    const mem = (now) => keep("dip", { ps: ids(ps), s, open: [...open], t, bag, now }); // now = [player, box] while a box is open but not settled
    const grid = () => {
      mem();
      if (open.size >= N) { const w = leaders(s); return finish("dip", w.length ? `${joinN(w)} ${w.length > 1 ? "get" : "gets"} the best haul` : "Nothing but trouble", places(s)); }
      while (ps[t % ps.length].away) t++;
      const p = ps[t % ps.length];
      stage("dip", `<div class="turnp">${pface(p, "l")}<b>${esc(p.n)}, pick one</b></div><div class="dips">${bag.map((_, i) => `<button class="dip ${open.has(i) ? "gone" : ""}" style="--c:${cols[(i * 5) % 6]};--i:${i % 7}" data-p="o" data-x="${i}" ${open.has(i) ? "disabled" : ""} aria-label="${word} ${i + 1}">${open.has(i) ? "" : emo}</button>`).join("")}</div><div class="plist">${ps.map((q) => chipP(q, `<em>${s[q.id]}</em>`)).join("")}</div>`, { o: (i) => { open.add(+i); t++; mem([p.id, +i]); stage("dip", `<div class="bigemo wobble">${emo}</div>`); Snd.roll(0.9); after(1000, () => show(p, bag[i])); } });
    };
    const res = (p, big, small, add, good = true) => { if (add) s[p.id] = Math.max(0, s[p.id] + add); mem(); stage("dip", `${pface(p, "l")}<div class="huge">${big}</div><p class="say">${small}</p><button class="btn primary big wbtn" data-p="go">Next</button>`, { go: grid }, good ? {} : { color: "#3A3454" }); good ? (Snd.ding(), Pop.burst(80)) : Snd.no(); };
    const show = (p, k) => {
      const rich = ps.filter((q) => q !== p && !q.away && s[q.id] > 0);
      if (k === "bad") return res(p, "Oh no!", `It is ${bad}. Two points gone.`, -2, false);
      if (k === "all") { ps.forEach((q) => s[q.id]++); return res(p, "Share it out!", "One point for everybody.", 0); }
      if (k === "gold") { Pop.party(); return res(p, "GOLD! +5", "Best one in the pile.", 5); }
      if (k === "steal" && rich.length) return stage("dip", `<div class="bigt">Sneaky! Steal two points</div><p class="say">${esc(p.n)}, who are you robbing?</p>${faces(rich, "t")}`, { t(id) { const n = Math.min(2, s[id]); s[id] -= n; res(p, `+${n}`, `Stolen from ${esc(byId(id).n)}. Ouch.`, n); } });
      if (k === "dare") return stage("dip", `<p class="say">Dare for ${esc(p.n)}</p><div class="bigt">${esc(nextOf("dare", DARES))}</div><div class="row wbtn"><button class="btn bad big" data-p="no">No chance</button><button class="btn good big" data-p="ok">Done it!</button></div>`, { ok: () => res(p, "+3", "Brave. Very brave.", 3), no: () => res(p, "Chicken!", "Nothing this time.", 0, false) });
      const v = +k || 2; res(p, "+" + v, any(["Lovely.", "Not bad at all.", "Exactly what you wanted.", "Ooh."]), v);
    };
    v?.now ? show(byId(v.now[0]), bag[v.now[1]]) : grid();
  },
};

// ---------- Christmas: Down the Chimney ----------
PG.chimney = {
  name: "Down the Chimney", line: "Drop the presents. Hit the chimneys.", min: 2,
  how: ["The sleigh flies back and forth by itself. Tap anywhere to drop a present.", "Every chimney scores. A smoking one scores double. A miss costs you one.", "Twenty seconds each, then pass it on."],
  play(v) {
    const ps = v ? join1(v) : seat(), s = v?.s || Object.fromEntries(ps.map((p) => [p.id, 0])), foe = PT.solo ? ps[1] : null; let n = v?.n || 0;
    const mem = () => keep("chimney", { ps: ids(ps), s, n }), turn = () => { lastUp(ps, n); mem(); if (n >= ps.length || ps[n].away) { const w = leaders(s); return finish("chimney", w.length ? `${joinN(w)} saved Christmas` : "Santa is not impressed", places(s), [...ps].sort((a, b) => (s[b.id] || 0) - (s[a.id] || 0)).map((p) => [p, s[p.id] || 0])); } const p = ps[n]; passTo("chimney", p, "Twenty seconds. Tap to drop.", () => count3("chimney", () => fly(p))); };
    const fly = (p) => {
      stage("chimney", `${TM}<canvas class="game" width="900" height="1100"></canvas>`, {}, { raw: true }); const c = $("canvas.game"), W = 900; let H1 = 1100, dead = false, last = performance.now(), t = 0, pts = 0, cd = 0, rp = 0, plan = foe && Bots.drop(PT.lv), rcd = 1.2, drops = [], pop = [];
      const b = c.getBoundingClientRect(); H1 = c.height = Math.max(500, Math.min(1500, Math.round((W * b.height) / b.width))); onStop(() => (dead = true));
      const x = c.getContext("2d"), roofs = Array.from({ length: 4 }, (_, i) => ({ x: i * 300, h: 190 + (i % 3) * 50, hot: Math.random() < 0.3 })), im = new Image(); im.src = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="256" height="256">${ART.rush}</svg>`);
      c.onpointerdown = (e) => { e.preventDefault(); if (cd > 0) return; cd = 0.4; drops.push({ x: sx(), y: 190, v: 60, c: any(["#F0444F", "#2BB673", "#4DB8FF"]) }); Snd.whoosh(); };
      const sx = () => W / 2 + Math.sin(t * 1.5) * (W / 2 - 90);
      // The rival sleigh works out where a present would land if it let go now, give or take its aim.
      const fx = () => W / 2 - Math.sin(t * 1.35 + 0.6) * (W / 2 - 90), rival = (sp) => {
        const x0 = fx() + plan.off; for (const r of roofs) { const h = H1 - r.h - 112 - 230, f = (Math.sqrt(3600 + 1800 * h) - 60) / 900, at = x0 + sp * f - r.x; if (h > 0 && at > 105 && at < 191 && (r.hot || Math.random() < 0.5)) { drops.push({ x: fx(), y: 230, v: 60, c: COLORS[foe.c], foe: true }); plan = Bots.drop(PT.lv); rcd = plan.gap; return; } }
      };
      const loop = (now) => {
        if (dead) return; const dt = Math.min(0.04, (now - last) / 1000); last = now; t += dt; cd -= dt; const sp = 130 + t * 9; if (foe && (rcd -= dt) <= 0) rival(sp);
        x.fillStyle = "#1D2463"; x.fillRect(0, 0, W, H1); x.fillStyle = "#fff"; for (let i = 0; i < 40; i++) { x.globalAlpha = 0.6; x.beginPath(); x.arc((i * 137 + Math.sin(t + i) * 20) % W, (i * 211 + t * (30 + (i % 5) * 14)) % H1, 2 + (i % 3), 0, 7); x.fill(); } x.globalAlpha = 1;
        for (const r of roofs) { r.x -= sp * dt; if (r.x < -300) { r.x += 1200; r.h = 170 + Math.random() * 160; r.hot = Math.random() < 0.3; } const y = H1 - r.h; x.fillStyle = "#4A2E63"; x.fillRect(r.x + 20, y, 260, r.h); x.fillStyle = "#fff"; x.fillRect(r.x + 8, y - 16, 284, 24); x.fillStyle = r.hot ? "#D6452B" : "#A8472F"; x.fillRect(r.x + 100, y - 100, 96, 90); x.fillStyle = "#fff"; x.fillRect(r.x + 90, y - 112, 116, 22); x.fillStyle = "#FFD166"; x.fillRect(r.x + 60, y + 50, 50, 60); x.fillRect(r.x + 190, y + 50, 50, 60); if (r.hot) { x.fillStyle = "rgba(255,255,255,.5)"; for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(r.x + 148 + Math.sin(t * 3 + i) * 14, y - 135 - i * 34, 14 + i * 5, 0, 7); x.fill(); } } }
        drops = drops.filter((d) => { const y0 = d.y; d.v += 900 * dt; d.y += d.v * dt; for (const r of roofs) { const top = H1 - r.h - 112; if (y0 <= top && d.y > top && d.x > r.x + 84 && d.x < r.x + 212) { const v = r.hot ? 2 : 1; if (d.foe) rp += v; else { pts += v; Snd.ding(); } pop.push({ x: d.x, y: top, l: 0.8, w: "+" + v, c: d.foe && d.c }); return false; } } x.fillStyle = d.c; x.fillRect(d.x - 24, d.y - 24, 48, 48); x.fillStyle = "#fff"; x.fillRect(d.x - 5, d.y - 24, 10, 48); x.fillRect(d.x - 24, d.y - 5, 48, 10); if (d.y < H1 + 60) return true; if (d.foe) { rp = Math.max(0, rp - 1); return false; } pts = Math.max(0, pts - 1); pop.push({ x: d.x, y: H1 - 60, l: 0.8, w: "-1" }); Snd.no(); return false; });
        if (im.complete) x.drawImage(im, sx() - 90, 40 + Math.sin(t * 4) * 8, 180, 180);
        if (foe) { if (im.complete) x.drawImage(im, fx() - 62, 158, 124, 124); x.fillStyle = COLORS[foe.c]; x.beginPath(); x.arc(fx(), 152, 15, 0, 7); x.fill(); }
        x.font = "400 70px 'Lilita One',sans-serif"; x.fillStyle = "#FFC83D"; x.textAlign = "center"; pop = pop.filter((q) => { q.l -= dt; q.y -= 90 * dt; x.fillStyle = q.c || "#FFC83D"; x.fillText(q.w, q.x, q.y); return q.l > 0; }); x.fillStyle = "#fff"; x.textAlign = "right"; x.fillText(pts, W - 30, 84); if (foe) { x.textAlign = "left"; x.fillStyle = COLORS[foe.c]; x.fillText(`${foe.n} ${rp}`, 30, 84); }
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop); clock(20, () => { s[p.id] = pts; n++; if (foe) { s[foe.id] = rp; n = ps.length; } mem(); Snd.buzz(1); stage("chimney", `${pface(p, "xl")}<div class="huge">${pts}</div><p class="say">${pts > 11 ? "Santa wants you on the team." : pts > 5 ? "Solid delivery." : "Some very confused roofs out there."}</p><button class="btn primary big wbtn" data-p="go">${n >= ps.length ? "Final scores" : "Next pilot"}</button>`, { go: turn }); if (pts > 9) Pop.party(); });
    };
    turn();
  },
};

// ---------- New Year: Perfect Midnight ----------
PG.midnight = {
  name: "Perfect Midnight", line: "The clock goes dark. You do not.", min: 2,
  how: ["Lay the device flat. Two to four people each get a corner.", "The countdown starts, then vanishes. Keep counting in your head.", "Slap your pad exactly at midnight. Closest wins the round. Five rounds."],
  play(v) {
    racers("midnight", (ps) => {
      const s = v?.s || ps.map(() => 0); let r = v?.r || 0; const mem = () => keep("midnight", { ps: ids(ps), s, r });
      const round = () => {
        mem();
        const from = 8 + Math.floor(Math.random() * 5), hide = from - 3 + Math.min(2, r * 0.5), t0 = pnow(), hit = ps.map(() => null); let done = false, said = -1;
        stage("midnight", padsHtml(ps, `<div class="huge" id="cd2" style="text-align:center">${from}</div>`, ""), { pad(i) { if (hit[i] !== null || done) return; hit[i] = (pnow() - t0) / 1000 - from; $("#ps" + i).textContent = "Locked"; Snd.pop(); buzz(20); if (hit.every((h) => h !== null)) { done = true; after(700, show); } } }, { raw: true });
        ps.forEach((p, i) => p.bot && after(Math.max(200, (from + Bots.midnight(PT.lv)) * 1000), () => acts.pad(i)));
        every(50, () => { const l = from - (pnow() - t0) / 1000, n = Math.ceil(l), e = $("#cd2"); if (n !== said && l > hide - 1e-3) { said = n; if (e) e.textContent = n; Snd.tick(); } else if (l <= hide && e && e.textContent !== "?") e.textContent = "?"; if (l < -4 && !done) { done = true; show(); } });
        const show = () => {
          const rank = ps.map((p, i) => [i, hit[i] === null ? 99 : Math.abs(hit[i])]).sort((a, b) => a[1] - b[1]); if (rank[0][1] < 99) s[rank[0][0]]++; r++; mem();
          stage("midnight", `<div class="heroart">${ico("midnight")}</div><div class="bigt">${rank[0][1] < 99 ? esc(ps[rank[0][0]].n) + " was closest!" : "Everybody slept through it"}</div><div class="plist">${rank.map(([i, d]) => chipP(ps[i], `<em>${d === 99 ? "asleep" : (hit[i] >= 0 ? "+" : "-") + d.toFixed(2) + "s"}</em>`)).join("")}</div><button class="btn primary big wbtn" data-p="go">${r >= 5 ? "Final result" : "Next midnight"}</button>`, { go: on });
          Snd.boom(); Pop.party();
        };
      };
      const on = () => { if (r < 5) return count3("midnight", round); const sc = Object.fromEntries(ps.map((p, i) => [p.id, s[i]])), w = leaders(sc); finish("midnight", w.length ? `${joinN(w)} ${w.length > 1 ? "own" : "owns"} midnight` : "Nobody saw midnight", places(sc)); };
      on();
    }, v);
  },
};

// ---------- Birthday: Big Blow ----------
PG.candles = {
  name: "Big Blow", line: "Blow at the screen. Beware trick candles.", min: 2,
  how: ["Hold the device in front of your face and blow at the candles.", "They go out if you blow hard. The trick ones light themselves again.", "Fastest to a dark cake wins. No microphone? Tap the candles instead."],
  async play(v) {
    const ps = v ? join1(v) : seat(), s = v?.s || {}, foe = PT.solo ? ps[1] : null; let n = v?.n || 0; const mem = () => keep("candles", { ps: ids(ps), s, n }); stage("candles", '<div class="bigt">Getting the cake ready...</div>'); const mark = $(".bigt"), mic = await Ear.open(); if (!mark.isConnected) return Ear.shut();
    const turn = () => {
      lastUp(ps, n); mem(); if (n >= ps.length || ps[n].away) { Ear.shut(); const best = ps.filter((p) => p.id in s).sort((a, b) => s[a.id] - s[b.id]), sc = Object.fromEntries(best.map((p) => [p.id, 100 - s[p.id]])); return finish("candles", `${best[0].n} has mighty lungs`, places(sc), best.map((p) => [p, s[p.id].toFixed(1) + "s"])); }
      passTo("candles", ps[n], mic ? "Big breath in..." : "No microphone, so tap the candles out!", () => count3("candles", () => blow(ps[n]), "BLOW!"));
    };
    const blow = (p) => {
      const lit = Array(9).fill(1), t0 = pnow(), theirs = foe && Bots.blow(PT.lv); let tricks = 4, done = false;
      stage("candles", `<div class="cake">${lit.map((_, i) => `<button class="cndl" data-p="c" data-x="${i}" style="--c:${THEMES.bday.bits[i % 4]}" aria-label="Candle ${i + 1}"><i></i></button>`).join("")}</div><div class="meter"><i id="mt"></i></div><p class="say">${mic ? "Blow! Or tap them." : "Tap tap tap!"}</p>${foe ? `<div class="turnp">${pface(foe)}<span id="foe"></span></div>` : ""}`, { hush: true, c: (i) => { lit[i] -= mic ? 0.5 : 0.34; Snd.pop(); draw(); } });
      const draw = () => { document.querySelectorAll(".cndl").forEach((b, i) => { b.classList.toggle("off", lit[i] <= 0); b.style.setProperty("--f", Math.max(0.25, lit[i])); }); if (!done && lit.every((l) => l <= 0)) { done = true; s[p.id] = (pnow() - t0) / 1000; n++; if (foe) { s[foe.id] = theirs; n = ps.length; } mem(); Snd.fanfare(); Pop.party(); after(500, () => stage("candles", `${pface(p, "xl")}<div class="huge">${s[p.id].toFixed(1)}s</div><p class="say">Make a wish!</p><button class="btn primary big wbtn" data-p="go">${n >= ps.length ? "Who won?" : "Light them again"}</button>`, { go: turn })); } };
      every(60, () => { if (done) return; if (foe) { const k = Math.max(0, Math.ceil(9 * (1 - (pnow() - t0) / 1000 / theirs))); $("#foe").textContent = k ? `${foe.n}: ${k} still lit` : `${foe.n} is done!`; } if (Ear.an) { const v = Ear.level(), w = Math.max(0, v - 0.1); $("#mt").style.width = Math.min(100, v * 220) + "%"; if (w > 0) { const up = lit.map((l, i) => (l > 0 ? i : -1)).filter((i) => i >= 0); for (const i of mix(up).slice(0, 3)) lit[i] -= Math.min(0.25, w * 0.55); } } const out = lit.map((l, i) => (l <= 0 ? i : -1)).filter((i) => i >= 0); if (tricks && out.length > 4 && Math.random() < 0.035) { tricks--; lit[any(out)] = 1; Snd.no(); } if (pnow() - t0 > 30000) lit.fill(0); draw(); });
    };
    turn();
  },
};
