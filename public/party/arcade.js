// Fast ones: Pass the Bomb, Freeze!, the race and the snap. The last two change costume with the occasion.

PG.bomb = {
  name: "Pass the Bomb", line: "Answer, pass, panic.", min: 3,
  how: ["Sit in a circle. The bomb gives you a topic, like <b>things that fly</b>.", "Say one answer out loud, then pass to the person on your left. No repeats, and no passing before you answer.", "Holding it when it blows? You are out. Tap your name, and the rest go again. Last one left wins."],
  play(v) {
    let alive = v ? here(folk(v.alive)) : mix(pls()); if (v && alive.length < 2) return finish("bomb", `${(alive[0] || pls()[0]).n} survives!`, { [(alive[0] || pls()[0]).id]: 3 });
    const start = (p) => { keep("bomb", { alive: ids(alive), p: p.id }); passTo("bomb", p, alive.length === 2 ? "Final two. No mercy." : `${alive.length} still in. You go first!`, run, "Light the fuse"); };
    const topic = () => nextOf("cat", CATS);
    const run = () => {
      const total = 16000 + Math.random() * 26000, t0 = pnow();
      stage("bomb", `<p class="say">Name...</p><div class="bigt" id="tp">${esc(topic())}</div><div class="bomb hot" id="bm">${ico("bomb")}</div><p class="say">Say one, then pass it on!</p><button class="btn wbtn" data-p="swap">We are stuck. New topic</button>`, { swap: () => ($("#tp").textContent = topic()) });
      const tick = () => { // the ticking speeds up, but wobbles so nobody can be sure
        const k = (pnow() - t0) / total; if (k >= 1) return bang();
        Snd.tick(k > 0.7); if (k > 0.7) buzz(20); $("#bm").style.scale = 1 + k * 0.35;
        after(Math.max(85, 680 * (1 - k) * (0.6 + Math.random() * 0.7)), tick);
      };
      tick();
    };
    const bang = () => {
      keep("bomb", { alive: ids(alive), boom: true });
      stage("bomb", `<div class="bomb boom">${ico("boom")}</div><div class="huge">BOOM!</div><p class="say">Who was holding it?</p>${faces(alive, "hit")}`, {
        hit(id) { const p = byId(id); alive = alive.filter((x) => x.id !== id); if (alive.length > 1) { Snd.no(); return start(alive[Math.floor(Math.random() * alive.length)]); } finish("bomb", `${alive[0].n} survives!`, { [alive[0].id]: 3, [p.id]: 1 }); },
      }, { cls: "blast", color: "#8C1D08" });
      Snd.boom(); buzz([400, 80, 300]); blast();
    };
    v?.boom ? bang() : start(v && !byId(v.p).away ? byId(v.p) : alive[0]);
  },
};

PG.freeze = {
  name: "Freeze!", line: "Dance like mad. Then don't move.", min: 2,
  how: ["Prop the device up and turn the volume right up.", "Dance the way it tells you while the music plays.", "When it freezes, you freeze. Anyone who wobbles is out. Last dancer wins."],
  play(v) {
    let alive = v ? here(folk(v.alive)) : mix(pls()), r = v?.r || 0, lastOut = v ? folk(v.last) : [];
    if (v && alive.length < 2) return finish("freeze", `${(alive[0] || pls()[0]).n} wins the dance floor`, { [(alive[0] || pls()[0]).id]: 3 });
    const mem = (froze) => keep("freeze", { alive: ids(alive), r, last: ids(lastOut), froze });
    const dance = () => {
      mem(); r++; stage("freeze", `<p class="say">Round ${r}. ${alive.length} dancing</p><div class="huge pop" id="mv">${deal("move", MOVES)}</div><div class="plist dance" style="gap:18px">${alive.map((p) => pface(p, "l")).join("")}</div>`, {}, { color: any(["#A3248C", "#6B2FC4", "#1A5FD0", "#B51E57", "#0F7049"]) });
      Snd.play(THEMES[theme].tunes[(r - 1) % THEMES[theme].tunes.length], 150 + Math.min(80, r * 13));
      every(4200, () => { const e = $("#mv"); e.textContent = deal("move", MOVES); e.classList.remove("pop"); void e.offsetWidth; e.classList.add("pop"); document.body.style.setProperty("--gc", any(["#A3248C", "#6B2FC4", "#1A5FD0", "#B51E57", "#0F7049", "#B8480F"])); });
      after(5000 + Math.random() * 10500, stop);
    };
    const stop = () => {
      const sel = new Set(); mem(true);
      stage("freeze", `<div class="heroart">${ico("freeze")}</div><div class="huge">FREEZE!</div><p class="say">Who moved? Tap them out.</p>${faces(alive, "t")}<button class="btn primary big wbtn" id="fz" data-p="go">Nobody! Keep dancing</button>`, {
        t(id, b) { sel.has(id) ? sel.delete(id) : sel.add(id); b.classList.toggle("on", sel.has(id)); $("#fz").textContent = sel.size ? `${sel.size} out. Next!` : "Nobody! Keep dancing"; },
        go() {
          if (sel.size) lastOut = alive.filter((p) => sel.has(p.id));
          const left = alive.filter((p) => !sel.has(p.id));
          if (left.length > 1) { alive = left; if (sel.size) Snd.no(); return count3("freeze", dance, "DANCE!"); }
          const w = left.length ? left : lastOut; // if everyone wobbles together, they share it
          const pts = {}; if (left.length) lastOut.forEach((p) => (pts[p.id] = 1)); w.forEach((p) => (pts[p.id] = 3));
          finish("freeze", `${joinN(w.map((p) => p.n))} ${w.length > 1 ? "win" : "wins"} the dance floor`, pts);
        },
      }, { cls: "ice", color: "#BDEBFF" });
      Snd.freeze(); buzz(200);
    };
    v?.froze ? stop() : count3("freeze", dance, "DANCE!");
  },
};

// Choose two to four people who will share the screen.
function racers(k, go, v) {
  if (v) { // somebody stepped out? the others race on, or choose again if only one is left
    const k2 = v.ps.map((id, i) => (byId(id)?.away ? -1 : i)).filter((i) => i >= 0);
    if (k2.length > 1) { for (const f of ["ps", "pos", "s"]) if (v[f]) v[f] = k2.map((i) => v[f][i]); return go(folk(v.ps)); }
    for (const f of ["pos", "s", "r"]) delete v[f];
  }
  if (pls().length <= 4) return go(seat());
  let sel = [];
  const draw = () => stage(k, `<div class="bigt">Who is up?</div><p class="say">Tap two, three or four people. Then put the device flat in the middle.</p>${faces(pls(), "t", (p) => sel.includes(p.id))}<div class="row wbtn"><button class="btn big" data-p="rnd">Random four</button><button class="btn primary big" data-p="go" ${sel.length < 2 ? "disabled" : ""}>Ready</button></div>`, {
    t(id) { sel = sel.includes(id) ? sel.filter((x) => x !== id) : [...sel, id].slice(-4); draw(); }, rnd() { sel = mix(pls()).slice(0, 4).map((p) => p.id); draw(); }, go: () => go(sel.map(byId)),
  });
  draw();
}
const padsHtml = (ps, mid, tag) => { // one pad per person, with the top row turned round to face the people sitting there
  if (PT.solo) return `<div class="pads alone"><div class="rivals">${ps.slice(1).map((p, i) => `<div class="rv" data-rv="${i + 1}" style="--c:${COLORS[p.c]}">${pface(p)}<b>${esc(p.n)}</b><span id="ps${i + 1}">${tag}</span></div>`).join("")}</div><div class="mid2">${mid}</div><button class="padb" style="--c:${COLORS[ps[0].c]}" data-pad="0">${pface(ps[0])}<span id="ps0">${tag}</span><span class="key">Space bar</span></button></div>`;
  const cut = ps.length > 2 ? 2 : 1, b = (p, i) => `<button class="padb ${i < cut ? "top" : ""}" style="--c:${COLORS[p.c]};${ps.length === 3 && i === 2 ? "grid-column:1/-1" : ""}" data-pad="${i}">${pface(p)}<span>${esc(p.n)}</span><span id="ps${i}">${tag}</span><span class="key">${KEYS[i].toUpperCase()} key</span></button>`;
  return `<div class="pads ${ps.length > 2 ? "four" : ""}">${ps.slice(0, cut).map(b).join("")}<div class="mid2">${mid}</div>${ps.slice(cut).map((p, i) => b(p, i + cut)).join("")}</div>`;
};

const padEl = (i) => $(`[data-pad="${i}"],[data-rv="${i}"]`);
PG.rush = {
  get name() { return skin("rush"); }, get line() { return skin("rush", 1); }, min: 2,
  get how() { return ["Lay the device flat. Two to four people each get their own corner.", `Tap your pad as fast as you can to move your ${RACER[theme][1]}.`, "When the light goes red, stop! Every tap on red drags you back."]; },
  play(v) {
    racers("rush", (ps) => count3("rush", () => {
      const pos = v?.pos || ps.map(() => 0), GOAL = 55, mem = () => keep("rush", { ps: ids(ps), pos }); let green = true, since = performance.now(), done = false;
      const slow = ps.map(() => 0), press = (i) => acts.pad(i), look = () => ps.forEach((p, i) => p.bot && (slow[i] = Bots.react(PT.lv))); // a computer needs a moment to notice the light, like anybody
      stage("rush", padsHtml(ps, `<div class="lamp go" id="lamp">GO GO GO</div>${ps.map((p, i) => `<div class="lane" style="margin:0"><span class="run" id="rn${i}" style="--p:${pos[i] / GOAL}">${ico("rush")}${pface(p)}</span></div>`).join("")}`, ""), {
        pad(i) {
          if (done) return;
          if (green) { pos[i]++; if (!ps[i].bot) Snd.tap(); }
          else { if (performance.now() - since < 260) return; pos[i] = Math.max(0, pos[i] - 4); if (!ps[i].bot) { Snd.no(); buzz(60); } const b = padEl(i); b.classList.add("out"); setTimeout(() => b.classList.remove("out"), 350); }
          $("#rn" + i).style.setProperty("--p", pos[i] / GOAL);
          if (pos[i] >= GOAL) {
            done = true; Snd.hit(); const rank = ps.map((p, j) => [p, pos[j]]).sort((a, b) => b[1] - a[1]);
            finish("rush", `${rank[0][0].n} ${RACER[theme][2]}!`, { [rank[0][0].id]: 3, [rank[1][0].id]: 1 });
          }
        },
      }, { raw: true });
      ps.forEach((p, i) => { if (!p.bot) return; look(); const go = () => { const t = performance.now() - since; if (green ? t > slow[i] : t < slow[i]) press(i); if (!done) after(Bots.tapGap(PT.lv), go); }; after(slow[i], go); });
      mem(); const flip = () => { mem(); green = !green; look(); since = performance.now(); const l = $("#lamp"); l.className = "lamp " + (green ? "go" : ""); l.textContent = green ? "GO GO GO" : "HANDS OFF"; green ? Snd.beep(0) : Snd.buzz(1); after(green ? 1800 + Math.random() * 2800 : 900 + Math.random() * 1300, flip); };
      after(2600 + Math.random() * 1500, flip);
    }), v);
  },
};

const SNAPS = { xmas: ["🎅", "Santa", ["🤶", "🧔", "🧙", "🦌", "⛄", "🎄", "👴", "🧑‍🎄"]], ny: ["🎆", "the big firework", ["🎇", "✨", "🌠", "🌟", "💥", "🪩", "🎉"]], bday: ["🎂", "the birthday cake", ["🧁", "🍰", "🥧", "🍮", "🎁", "🎈", "🍩"]], any: ["🦁", "the lion", ["🐯", "🐻", "🐱", "🌻", "🦊", "🐵", "🐶"]] };
PG.snap = {
  get name() { return skin("snap"); }, line: "Slap it the second you see it.", min: 2,
  get how() { return ["Lay the device flat. Two to four people each get a corner.", `Pictures flash past. Slap your pad only when you see ${SNAPS[theme][1]} ${SNAPS[theme][0]}`, "First slap scores. Fall for a fake and you lose a point. First to 5 wins."]; },
  play(v) {
    const [hit, , fakes] = SNAPS[theme];
    racers("snap", (ps) => count3("snap", () => {
      const s = v?.s || ps.map(() => 0), mem = () => keep("snap", { ps: ids(ps), s }); let cur = "", open = false, dry = 0, off = null, done = false;
      let card = 0; const show = () => {
        const real = dry >= 2 && (Math.random() < 0.3 || dry > 8); dry = real ? 0 : dry + 1;
        cur = real ? hit : any(fakes.filter((f) => f !== cur)); open = true;
        const e = $("#em"); e.textContent = cur; e.classList.remove("zip"); void e.offsetWidth; e.classList.add("zip"); Snd.tick();
        const mine = ++card; ps.forEach((p, i) => { const ms = p.bot && Bots.slap(PT.lv, real, Math.max(...s)); if (ms) after(ms, () => { if (mine === card) acts.pad(i); }); });
        off = after(Math.max(480, 980 - Math.max(...s) * 90 - Math.random() * 180), show);
      };
      stage("snap", padsHtml(ps, `<div class="bigemo" id="em" style="text-align:center">${hit}</div>`, "0"), {
        // Scores are written in below, because a game that was interrupted does not start from zero.
        pad(i) {
          if (!open || done) return; const b = padEl(i), e = $("#em");
          if (cur === hit) {
            s[i]++; open = false; off?.(); $("#ps" + i).textContent = s[i]; Snd.ding(); const r = b.getBoundingClientRect(); Pop.burst(40, r.left + r.width / 2, r.top + r.height / 2);
            if (s[i] < 5) mem(); // the last point goes straight to the finish
            if (s[i] >= 5) { done = true; const rank = ps.map((p, j) => [p, s[j]]).sort((a, b) => b[1] - a[1]); return after(500, () => finish("snap", `${ps[i].n} has lightning hands`, { [rank[0][0].id]: 3, ...(rank[1][1] > 0 ? { [rank[1][0].id]: 1 } : {}) })); }
            e.innerHTML = `<span class="huge">${esc(ps[i].n)}!</span>`; dry = 0; after(1100, show);
          } else { s[i] = Math.max(0, s[i] - 1); mem(); $("#ps" + i).textContent = s[i]; if (!ps[i].bot) { Snd.no(); buzz(80); } b.classList.add("out"); setTimeout(() => b.classList.remove("out"), 400); }
        },
      }, { raw: true });
      s.forEach((n, i) => ($("#ps" + i).textContent = n)); mem(); after(700, show);
    }), v);
  },
};
