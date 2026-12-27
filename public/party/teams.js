// Team games: Forehead Frenzy, Triple Trouble, Scribble and Buzzer Battle.

// Tilt the phone down for yes and up for skip. iPhones report gravity the other way round and must be asked first.
const askTilt = () => { try { window.DeviceMotionEvent?.requestPermission?.().catch(() => {}); } catch {} };
function onTilt(yes, no) {
  const flip = typeof window.DeviceMotionEvent?.requestPermission === "function" ? -1 : 1; let armed = false;
  const f = (e) => { const g = e.accelerationIncludingGravity?.z; if (g == null) return; const z = g * flip; if (Math.abs(z) < 4) armed = true; else if (armed && z < -7) { armed = false; yes(); } else if (armed && z > 7) { armed = false; no(); } };
  addEventListener("devicemotion", f); onStop(() => removeEventListener("devicemotion", f));
}

PG.guess = {
  name: "Forehead Frenzy", line: "You wear the word. They yell the clues.", min: 4, teams: true, get pick() { return deckPicks(); },
  how: ["Hold the phone on your forehead, screen facing your team.", "They shout clues and act it out. No saying the word!", "Got it? Tilt the phone <b>down</b>. Skip? Tilt it <b>up</b>. Or use the buttons."],
  play(v) {
    const s = v?.s || [0, 0], next = turns(v?.nx), total = 4; let n = v?.n || 0;
    const mem = () => keep("guess", { s, n, nx: next.at() });
    const turn = () => {
      if (n >= total) return finishTeams("guess", s); mem();
      const t = n % 2, p = next(t);
      passTo("guess", p, `${tname(t)} are guessing. ${n >= 2 ? "Last go for this team!" : "Put it on your forehead."}`, () => { askTilt(); count3("guess", () => run(t)); });
    };
    const run = (t) => {
      const log = []; let w = nextWord(PG.guess.opt), wait = false;
      const mark = (ok) => {
        if (wait) return; wait = true; log.push([w, ok]); if (ok) s[t]++;
        ok ? Snd.ding() : Snd.no(); buzz(ok ? [40, 30, 40] : 120);
        const e = $("#wd"); e.textContent = ok ? "YES!" : "Skip"; document.body.style.setProperty("--gc", ok ? "#14804C" : "#B4232F");
        after(550, () => { wait = false; w = nextWord(PG.guess.opt); e.textContent = w; document.body.style.setProperty("--gc", GC.guess); });
      };
      stage("guess", `${TM}<div class="huge" id="wd" style="flex:1;display:grid;place-items:center">${esc(w)}</div><div class="row" style="width:100%"><button class="btn bad big" data-p="no">Skip</button><button class="btn good big" data-p="ok">Got it</button></div>`, { ok: () => mark(true), no: () => mark(false) });
      onTilt(() => mark(true), () => mark(false));
      clock(60, () => {
        Snd.buzz(1); n++; mem(); const got = log.filter((l) => l[1]).length;
        stage("guess", `<p class="say">${tname(t)} got</p><div class="huge">${got}</div><div class="plist">${log.map(([x, ok]) => `<span class="chip" style="${ok ? "" : "opacity:.55;text-decoration:line-through"}">${esc(x)}</span>`).join("")}</div>${score2(s)}<button class="btn primary big wbtn" data-p="go">${n >= total ? "See who won" : "Next team"}</button>`, { go: turn });
        if (got > 4) Pop.burst(90);
      }, { hot: 10 });
    };
    turn();
  },
};

PG.rumble = {
  name: "Triple Trouble", line: "Same words, three rounds, zero dignity.", min: 4, teams: true, get pick() { return deckPicks(); },
  how: ["<b>Round 1:</b> describe the word without saying it.", "<b>Round 2:</b> the same words, but you get one word only.", "<b>Round 3:</b> the same words again. No talking. Act them out."],
  play(v) {
    const s = v?.s || [0, 0], next = turns(v?.nx), words = v?.words || Array.from(new Set(Array.from({ length: 40 }, () => nextWord(PG.rumble.opt)))).slice(0, 14);
    const R = [["Say anything", "Describe it. Just never say the word."], ["One word only", "One single word per card. Choose well."], ["Not a sound", "Act it out. No noises, no mouthing."]];
    let r = v?.r || 0, t = v?.t ?? Math.floor(Math.random() * 2), bag = v?.bag || mix(words);
    const mem = (fresh) => keep("rumble", { s, nx: next.at(), words, r, t, bag, fresh }), on = () => { if (++r > 2) return finishTeams("rumble", s); bag = mix(words); intro(); };
    const intro = () => { mem(true); Snd.whoosh(); stage("rumble", `<p class="say">Round ${r + 1} of 3</p><div class="huge">${R[r][0]}</div><p class="say">${R[r][1]}</p>${score2(s)}<button class="btn primary big wbtn" data-p="go">Start round ${r + 1}</button>`, { go: turn }); };
    const turn = () => { mem(); passTo("rumble", next(t), `Everyone else in ${tname(t)} is guessing. ${bag.length} words left in the bowl.`, () => count3("rumble", run)); };
    const run = () => {
      let got = 0;
      const show = () => ($("#wd").textContent = bag[0]);
      const end = (empty) => {
        const w = t; t = 1 - t; Snd.buzz(0); if (!empty) bag = mix(bag); mem();
        stage("rumble", `<p class="say">${empty ? "The bowl is empty!" : "Time is up!"}</p><div class="huge">${tname(w)} got ${got}</div>${score2(s)}<button class="btn primary big wbtn" data-p="go">${empty ? (r === 2 ? "See who won" : "Next round") : "Next team"}</button>`, { go() { empty ? on() : turn(); } });
        if (got > 3) Pop.burst(80);
      };
      stage("rumble", `${TM}<p class="say">${R[r][0]}</p><div class="huge" id="wd" style="flex:1;display:grid;place-items:center"></div><div class="row" style="width:100%"><button class="btn bad big" data-p="no">Skip</button><button class="btn good big" data-p="ok">Got it</button></div>`, {
        ok() { got++; s[t]++; bag.shift(); Snd.ding(); if (!bag.length) return end(true); show(); },
        no() { bag.push(bag.shift()); Snd.no(); show(); },
      });
      show(); clock(45, () => end(false), { hot: 8 });
    };
    !v || v.fresh ? intro() : bag.length ? turn() : on();
  },
};

PG.draw = {
  name: "Scribble", line: "Terrible drawings, brilliant guesses.", min: 4, teams: true, get pick() { return deckPicks(); },
  how: ["The artist peeks at a secret word, then draws it with a finger.", "No letters, no numbers, no talking.", "Guess in the first half of the time for a bonus point."],
  play(v) {
    const s = v?.s || [0, 0], next = turns(v?.nx), total = 6; let n = v?.n || 0;
    const mem = () => keep("draw", { s, n, nx: next.at() });
    const turn = () => {
      if (n >= total) return finishTeams("draw", s); mem();
      const t = n % 2, p = next(t);
      passTo("draw", p, `You are drawing for ${tname(t)}. Hide the screen from them!`, () => look(t, p, nextWord(PG.draw.opt)));
    };
    const look = (t, p, w) => {
      stage("draw", `<p class="say">Only ${esc(p.n)} may look</p>${PEEK("draw")}<div class="row"><button class="btn" data-p="swap">Different word</button><button class="btn primary" id="rdy" data-p="go" disabled>Start drawing</button></div>`, { swap: () => look(t, p, nextWord(PG.draw.opt)), go: () => paper(t, p, w) });
      peek(`${esc(w)}<small>Let go to hide it</small>`, () => ($("#rdy").disabled = false));
    };
    const paper = (t, p, w) => {
      const inks = ["#221B45", "#E0343F", "#1E9E63", "#2F7BEA", "#F0A000", "#FFFFFF"], t0 = pnow(); let ink = inks[0];
      const done = (got) => {
        n++; const quick = pnow() - t0 < 30000, add = got ? (quick ? 2 : 1) : 0; s[t] += add; mem(); got ? Snd.ding() : Snd.buzz(1);
        const pic = $("canvas.pic")?.toDataURL();
        stage("draw", `<p class="say">It was</p><div class="huge">${esc(w)}</div>${pic ? `<img src="${pic}" alt="What ${esc(p.n)} drew" style="max-width:min(88%,460px);max-height:36vh;border-radius:22px;rotate:-2deg;border:8px solid #fff">` : ""}<p class="say">${got ? `+${add} for ${tname(t)}${quick ? ", with a speed bonus" : ""}` : "Nobody got it. Look at it, though."}</p>${score2(s)}<button class="btn primary big wbtn" data-p="go">${n >= total ? "See who won" : "Next artist"}</button>`, { go: turn });
        if (got) Pop.burst(80);
      };
      stage("draw", `${TM}<canvas class="pic"></canvas><div class="inks">${inks.map((c, i) => `<button style="--c:${c}" class="${i ? "" : "on"}" data-p="ink" data-x="${c}" aria-label="${["Dark", "Red", "Green", "Blue", "Orange", "Eraser"][i]}"></button>`).join("")}<button class="btn" style="width:auto;height:46px;border:0;border-radius:16px;background:#fff;padding:0 16px" data-p="wipe">Clear</button></div><button class="btn good big wbtn" data-p="ok">They got it!</button>`, {
        ink(c, b) { ink = c; document.querySelectorAll(".inks button").forEach((x) => x.classList.toggle("on", x === b)); }, wipe: () => blank(), ok: () => done(true),
      });
      const c = $("canvas.pic"), x = c.getContext("2d"), box = c.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1);
      c.width = box.width * k; c.height = box.height * k; c.style.height = box.height + "px"; c.style.flex = "none";
      const blank = () => { x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); }; blank();
      const at = (e) => { const b = c.getBoundingClientRect(); return [((e.clientX - b.left) / b.width) * c.width, ((e.clientY - b.top) / b.height) * c.height]; };
      let last = null; x.lineCap = x.lineJoin = "round";
      const line = (e) => { if (!last) return; for (const v of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) { const q = at(v); x.strokeStyle = ink; x.lineWidth = (ink === "#FFFFFF" ? 34 : 8) * k; x.beginPath(); x.moveTo(...last); x.lineTo(...q); x.stroke(); last = q; } };
      c.onpointerdown = (e) => { c.setPointerCapture(e.pointerId); last = at(e); line(e); }; c.onpointermove = line; c.onpointerup = c.onpointercancel = () => (last = null);
      clock(60, () => done(false), { hot: 8 });
    };
    turn();
  },
};

PG.quiz = {
  name: "Buzzer Battle", line: "Two giant buzzers. One right answer.", min: 2, teams: true,
  how: ["Put the device between the two teams. Somebody reads the question out loud.", "Know it? Slam your team's buzzer, then say the answer within 7 seconds.", "Right: a point for you. Wrong: a point for them. First to 6 wins."],
  play(v) {
    const s = v?.s || [0, 0];
    const ask = () => {
      const w = s.findIndex((x) => x >= 6); if (w >= 0) return finishTeams("quiz", s); keep("quiz", { s });
      const [q, a] = theme === "xmas" && Math.random() < 0.4 && unseen("xf", XFACTS).length ? deal("xf", XFACTS) : deal("f", FACTS);
      const pad = (t) => `<button class="padb ${t ? "" : "top"}" style="--c:${t ? "#4BD594" : "#FF7A84"}" data-pad="${t}" ><span>${tname(t)}</span><span style="font-size:56px;line-height:1">${s[t]}</span><span class="key">${KEYS[t].toUpperCase()} key</span></button>`;
      stage("quiz", `<div class="pads">${pad(0)}<div class="mid2" style="padding:6px 0"><div class="bigt" style="text-align:center">${esc(q)}</div><button class="btn ghost" data-p="skip">Nobody knows</button></div>${pad(1)}</div>`, { pad: (t) => answer(t, q, a), skip: () => show(-1, q, a) }, { raw: true });
    };
    const answer = (t, q, a) => {
      Snd.buzz(t); buzz([60, 30, 60]);
      stage("quiz", `${TM}<div class="huge">${tname(t)}!</div><div class="bigt">${esc(q)}</div><p class="say">Say it out loud, now!</p><button class="btn primary big wbtn" data-p="go">Show the answer</button>`, { go: () => show(t, q, a) }, { color: t ? "#14754B" : "#C22B3A" });
      clock(7, () => { Snd.no(); show(t, q, a); });
    };
    const show = (t, q, a) => {
      const give = (w) => { s[w]++; w === t ? (Snd.ding(), Pop.burst(70)) : Snd.no(); ask(); };
      stage("quiz", `<p class="say">${esc(q)}</p><div class="huge">${esc(a)}</div>${score2(s, t)}${t < 0 ? `<button class="btn primary big wbtn" data-p="go">Next question</button>` : `<p class="say">Did ${tname(t)} get it?</p><div class="row wbtn"><button class="btn bad big" data-p="no">Nope</button><button class="btn good big" data-p="yes">Yes!</button></div>`}`, { go: ask, yes: () => give(t), no: () => give(1 - t) });
    };
    ask();
  },
};
