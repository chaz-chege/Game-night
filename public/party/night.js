// Mafia on one device. Two ways to play the night: eyes closed while the device narrates, or passed from hand to hand.
const MFR = { mafia: ["Mafia", "At night, choose who to get rid of. By day, lie."], doctor: ["Doctor", "At night, choose one person to protect. It can be you."], detective: ["Detective", "At night, choose one person and learn if they are mafia."], villager: ["Villager", "You have no powers. Watch faces and trust nobody."] };
PG.mafia = {
  name: "Mafia", line: "Close your eyes. Somebody is lying.", min: 5, pick: [["", "Eyes closed, device narrates"], ["pass", "Pass it round at night"]],
  how: ["Pass the device round once. Each person holds the screen to see their secret role.", "Each night the <b>mafia</b> pick a victim, the <b>doctor</b> protects someone and the <b>detective</b> checks someone.", "Each day everyone argues, then points. Catch every mafia before they match the town in numbers."],
  play(v) {
    if (v?.at === "deal" && folk(v.ps).some((p) => p.away)) { if (pls().length < 5) return ptIntro("mafia"); v = null; toast("Somebody stepped out, so the roles are dealt again"); }
    const ps = v ? folk(v.ps) : mix(pls()), nm = ps.length >= 10 ? 3 : ps.length >= 6 ? 2 : 1, role = v?.role || {}, voice = PG.mafia.opt !== "pass"; let alive = v ? folk(v.alive) : mix(ps), rnd = v?.rnd || 0;
    // at = where to carry on from: deal, night, pass, dawn, day or out
    const mem = (at, more) => keep("mafia", { ps: ids(ps), role, alive: ids(alive), rnd, order: ids(order), i, at, ...more }), pack = (got) => ({ kill: got.kill?.id, save: got.save?.id }), unpack = (g) => ({ kill: g.kill ? byId(g.kill) : null, save: g.save ? byId(g.save) : null });
    if (!v) ps.forEach((p, i) => (role[p.id] = i < nm ? "mafia" : i === nm ? "doctor" : i === nm + 1 ? "detective" : "villager"));
    const dark = { color: "#120E33" }, is = (p, r) => role[p.id] === r, badge = (r) => `<div class="card mini" style="font-size:52px">${rolIco(r)}</div>`;
    const speak = (t, then) => { const id = tell(t, () => { if (ok) then(); }); let ok = true; onStop(() => { ok = false; clearTimeout(id); window.speechSynthesis?.cancel(); }); };
    const order = v ? folk(v.order) : mix(pls()); let i = v?.i || 0;
    const deal1 = () => {
      if (i >= order.length) return night(); mem("deal"); const p = order[i++], r = role[p.id], pals = ps.filter((q) => q !== p && is(q, "mafia"));
      passTo("mafia", p, "Nobody else look!", () => { stage("mafia", `<p class="say">For ${esc(p.n)}'s eyes only</p>${PEEK("mafia")}<button class="btn primary big wbtn" id="rdy" data-p="go" disabled>Got it. Pass it on</button>`, { go: deal1 }); peek(`${rolIco(r)}${MFR[r][0]}<small>${MFR[r][1]}</small>${r === "mafia" && pals.length ? `<small>With you: ${pals.map((q) => esc(q.n)).join(", ")}</small>` : ""}`, () => ($("#rdy").disabled = false)); });
    };
    const night = () => {
      mem("night"); rnd++; const got = { kill: null, save: null };
      stage("mafia", `<div class="heroart wob">${ico("mafia")}</div><div class="huge">Night ${rnd}</div><p class="say">${voice ? "Put the device in the middle and turn the sound up. When you tap Start, everybody closes their eyes." : "Everyone picks somebody in secret. Villagers too, so nobody can tell who is who."}</p><button class="btn primary big wbtn" data-p="go">Start the night</button>`, { go: () => (voice ? eyes(got) : pass(got)) }, dark);
    };
    // Eyes closed. Roles that are out are still called, so nobody can work out who has gone.
    const eyes = (got) => {
      const scene1 = (t, html = "", a = {}) => stage("mafia", `<div class="bigt">${t}</div>${html}`, { hush: true, ...a }, dark), gap = (ms, f) => after(ms, f);
      const wake = (r, ask, pool, pickd, next) => {
        const on = alive.some((p) => is(p, r)); scene1(`${MFR[r][0]}, wake up`);
        speak(`${MFR[r][0]}, open your eyes. ${ask}`, () => {
          let used = false; const shut = () => { scene1("Eyes closed"); speak(`${MFR[r][0]}, close your eyes.`, () => gap(1800, next)); };
          scene1(ask, on ? faces(pool, "t") : "", { t(id, b) { if (used) return; used = true; b.classList.add("on"); const w = pickd(byId(id)); if (w) { gap(500, () => { scene1(w); gap(2600, shut); }); } else gap(900, shut); } });
          if (!on) gap(4000 + Math.random() * 5000, shut);
        });
      };
      scene1("Everybody, close your eyes"); Snd.whoosh();
      speak("Night falls. Everybody, close your eyes.", () => gap(2500, () => wake("mafia", "Silently choose who to get rid of.", alive.filter((p) => !is(p, "mafia")), (p) => { got.kill = p; }, () =>
        wake("doctor", "Tap who you want to protect.", alive, (p) => { got.save = p; }, () => wake("detective", "Tap who you want to check.", alive.filter((p) => !is(p, "detective")), (p) => (is(p, "mafia") ? `${esc(p.n)} is MAFIA` : `${esc(p.n)} is not mafia`), () => { scene1("Everybody, open your eyes"); speak("The sun is up. Everybody, open your eyes.", () => dawn(got)); })))));
    };
    const pass = (got, o) => {
      const q = o ? folk(o.q) : mix(alive), votes = o?.votes || {}; let j = o?.j || 0;
      const next = () => {
        mem("pass", { got: pack(got), q: ids(q), votes, j });
        if (j >= q.length) { const v = Object.entries(votes).sort((a, b) => b[1] - a[1])[0]; got.kill = v ? byId(v[0]) : null; return dawn(got); }
        const p = q[j++], r = role[p.id], pool = r === "mafia" ? alive.filter((x) => !is(x, "mafia")) : r === "doctor" ? alive : alive.filter((x) => x !== p);
        passTo("mafia", p, "It is your turn in the dark.", () => stage("mafia", `<p class="say">You are the ${MFR[r][0]}</p><div class="bigt">${{ mafia: "Who has to go?", doctor: "Who will you protect?", detective: "Who will you check?", villager: "Who do you suspect?" }[r]}</div>${faces(pool, "t")}`, {
          t(id) { const x = byId(id); if (r === "mafia") votes[id] = (votes[id] || 0) + 1; if (r === "doctor") got.save = x; stage("mafia", `<div class="bigt">${r === "detective" ? `${esc(x.n)} is ${is(x, "mafia") ? "MAFIA" : "not mafia"}` : "Noted."}</div><p class="say">Keep a straight face and pass it on.</p><button class="btn primary big wbtn" data-p="go">Done</button>`, { go: next, hush: true }, dark); },
        }, dark));
      };
      next();
    };
    const winner = () => { const bad = alive.filter((p) => is(p, "mafia")).length; return !bad ? "town" : bad >= alive.length - bad ? "mafia" : null; };
    const check = (go) => {
      const w = winner(); if (!w) return go(); const pts = Object.fromEntries(ps.filter((p) => is(p, "mafia") === (w === "mafia")).map((p) => [p.id, w === "mafia" ? 3 : 2]));
      finish("mafia", w === "town" ? "The town wins!" : "The mafia wins!", pts, ps.map((p) => [p, MFR[role[p.id]][0]]));
    };
    const dawn = (got) => {
      mem("dawn", { got: pack(got) }); const k = got.kill, saved = k && k === got.save; stage("mafia", '<div class="bigt">The sun comes up...</div>', {}, { color: "#8A4A00" }); Snd.roll(2);
      after(2300, () => {
        const dead = k && !saved ? k : null; if (dead) alive = alive.filter((p) => p !== dead);
        stage("mafia", dead ? `<div class="wob">${pface(dead, "xl")}</div><div class="huge">${esc(dead.n)}</div><p class="say">did not make it through the night. Not a word from you now!</p><button class="btn primary big wbtn" data-p="go">Who did this?</button>` : `<div class="heroart">${ico("cup")}</div><div class="bigt">${saved ? "The doctor saved somebody!" : "Everybody survived"}</div><button class="btn primary big wbtn" data-p="go">Let's talk</button>`, { go: () => check(day) }, { color: "#8A4A00" });
        dead ? Snd.hit() : Snd.ding();
      });
    };
    const day = () => {
      mem("day");
      stage("mafia", `${TM}<div class="bigt">Who is the mafia?</div><p class="say">${alive.length} left. Accuse. Defend. Cry if it helps.</p><div class="plist">${alive.map((p) => chipP(p)).join("")}</div><button class="btn primary big wbtn" data-p="go">Time to point</button>`, { go: () => point() }, { color: "#8A4A00" }); clock(180, () => point(), { hot: 10 });
    };
    const point = () => count3("mafia", () => stage("mafia", `<div class="bigt">Who got the most fingers?</div>${faces(alive, "t")}<button class="btn wbtn" data-p="none">It is a tie. Nobody goes</button>`, { none: () => check(night), t: (id) => out(byId(id)) }), "POINT!");
    const out = (p) => {
      mem("out", { p: p.id });
      stage("mafia", `<div class="wob">${pface(p, "xl")}</div><div class="bigt">${esc(p.n)} was...</div>`); Snd.roll(2.2);
      after(2500, () => { alive = alive.filter((x) => x !== p); const bad = is(p, "mafia"); stage("mafia", `${badge(role[p.id])}<div class="huge">${bad ? "MAFIA!" : MFR[role[p.id]][0]}</div><p class="say">${bad ? "Got one!" : "Oh dear. An innocent person."}</p><button class="btn primary big wbtn" data-p="go">Carry on</button>`, { go: () => check(night) }, { color: bad ? "#14754B" : "#8E1829" }); bad ? (Snd.ding(), Pop.burst(100)) : Snd.no(); });
    };
    if (v && v.at !== "deal" && alive.some((p) => p.away)) { // stepping out means leaving town for the rest of this game
      alive = here(alive); const next = { day, dawn: day, night, out: night, pass: () => { rnd--; night(); } }[v.at];
      return check(v.at === "out" && !byId(v.p).away ? () => out(byId(v.p)) : next);
    }
    ({ night, day, pass: () => pass(unpack(v.got), v), dawn: () => dawn(unpack(v.got)), out: () => out(byId(v.p)) }[v?.at] || deal1)();
  },
};
