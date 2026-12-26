// Games about people: Five Seconds, Showdown, Imposter, Point! and the Secret Santa draw.

PG.five = {
  name: "Five Seconds", line: "Easy question. Not enough time.", min: 2, pick: [["5", "5 seconds"], ["8", "8 seconds, for little ones"]],
  how: ["One at a time. You get something easy, like <b>name three yellow things</b>.", "You have five seconds. Your brain will go completely blank.", "The room decides if it counts. Three turns each."],
  play(v) {
    const q = v ? folk(v.q) : mix(pls()), s = v?.s || Object.fromEntries(q.map((p) => [p.id, 0])), total = q.length * (q.length > 8 ? 2 : 3); let n = v?.n || 0;
    const turn = () => {
      while (n < total && q[n % q.length].away) n++;
      if (n >= total) { const w = leaders(s); return finish("five", w.length ? `${joinN(w)} ${w.length > 1 ? "think" : "thinks"} fastest` : "Nobody could think at all", places(s)); }
      const p = q[n % q.length]; keep("five", { q: ids(q), s, n });
      stage("five", `<p class="say">Turn ${n + 1} of ${total}</p><div class="wob">${pface(p, "xl")}</div><div class="huge">${esc(p.n)}</div><p class="say">Look up. Deep breath. Somebody else reads it out.</p><button class="btn primary big wbtn" data-p="go">Hit me</button>`, { go: () => read(p, nextOf("three", THREES)) });
    };
    const read = (p, t) => { Snd.whoosh(); stage("five", `<p class="say">${esc(p.n)}, name three</p><div class="huge">${esc(t)}</div>`); after(1700, () => run(p, t)); };
    const run = (p, t) => {
      const judge = () => stage("five", `<p class="say">Three ${esc(t)}?</p><div class="bigt">Did ${esc(p.n)} do it?</div><div class="row wbtn"><button class="btn bad big" data-p="no">No way</button><button class="btn good big" data-p="yes">Yes!</button></div>`, { yes() { s[p.id]++; n++; Snd.ding(); Pop.burst(70); turn(); }, no() { n++; Snd.no(); turn(); } });
      Snd.beep(0); stage("five", `${TM}<p class="say">Name three</p><div class="bigt">${esc(t)}</div><div class="huge" id="tn" style="font-size:min(44vmin,300px)"></div><button class="btn good big wbtn" data-p="ok">Done!</button>`, { ok: judge });
      clock(+(PG.five.opt || 5), () => { Snd.buzz(1); buzz(300); judge(); }, { hot: 9 });
    };
    turn();
  },
};

// Listens only to how loud the room is, only while the meter is on screen. Nothing is recorded or sent anywhere.
const Ear = {
  st: null, ac: null, an: null,
  async open() {
    if (this.an) return true;
    try { this.st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); this.ac = new (window.AudioContext || window.webkitAudioContext)(); this.an = this.ac.createAnalyser(); this.an.fftSize = 1024; this.ac.createMediaStreamSource(this.st).connect(this.an); return true; } catch { this.shut(); return false; }
  },
  level() { const d = new Uint8Array(this.an.fftSize); this.an.getByteTimeDomainData(d); let s = 0; for (const v of d) s += ((v - 128) / 128) ** 2; return Math.sqrt(s / d.length); },
  shut() { this.st?.getTracks().forEach((t) => t.stop()); this.ac?.close().catch(() => {}); this.st = this.ac = this.an = null; },
};

PG.duel = {
  name: "Showdown", line: "Two people. One ridiculous challenge.", min: 3,
  how: ["The wheel picks two people and something silly to do.", "Both do it at the same time while the clock runs.", "The room cheers for each one. The loudest cheer wins the point."],
  play(v) {
    const rounds = Math.min(6, Math.max(3, Math.ceil(pls().length / 2))), s = v?.s || Object.fromEntries(pls().map((p) => [p.id, 0])); let r = v?.r || 0, line = v ? folk(v.line) : [];
    const mem = () => keep("duel", { s, r, line: ids(line) });
    const draw2 = () => { line = here(line); while (line.length < 2) line = [...line, ...mix(pls().filter((p) => !line.includes(p)))]; return [line.shift(), line.shift()]; };
    const spin = () => {
      if (r >= rounds) { Ear.shut(); const w = leaders(s); return finish("duel", `${joinN(w)} ${w.length > 1 ? "own" : "owns"} the room`, places(s)); }
      mem(); const [a, b] = draw2(), d = nextOf("duel", DUELS); let i = 0, gap = 60;
      stage("duel", `<p class="say">Round ${r + 1} of ${rounds}</p><div class="vs"><div id="fa"></div><div class="huge">VS</div><div id="fb"></div></div><div class="bigt" id="dr">...</div><p class="say" id="dh">&nbsp;</p><button class="btn primary big wbtn" id="gg" data-p="go" style="visibility:hidden">We're ready</button>`, { go: () => count3("duel", () => run(a, b, d)) });
      const put = (x, y, t) => { $("#fa").innerHTML = pface(x, "l") + esc(x.n); $("#fb").innerHTML = pface(y, "l") + esc(y.n); $("#dr").textContent = t; };
      const hop = () => { if (i++ > 15) { put(a, b, d[0]); $("#dh").textContent = d[1]; $("#gg").style.visibility = ""; Snd.hit(); Pop.burst(50); return; } const two = mix(pls()); put(two[0], two[1], any(DUELS.all)[0]); Snd.tick(); after((gap *= 1.14), hop); };
      hop();
    };
    const run = (a, b, d) => {
      stage("duel", `${TM}<div class="bigt">${esc(d[0])}</div><div class="vs dance">${pface(a, "l")}${pface(b, "l")}</div><div class="huge" id="tn"></div><p class="say">${esc(d[1])}</p><button class="btn wbtn" data-p="end">They're done</button>`, { end: () => vote(a, b) });
      clock(d[2], () => { Snd.buzz(0); vote(a, b); });
    };
    const won = (p) => { s[p.id] = (s[p.id] || 0) + 1; r++; mem(); stage("duel", `<div class="trophy">${pface(p, "xl")}</div><div class="huge">${esc(p.n)}!</div><button class="btn primary big wbtn" data-p="go">${r >= rounds ? "Final result" : "Next showdown"}</button>`, { go: spin }); Snd.fanfare(); Pop.party(); };
    const vote = (a, b) => stage("duel", `<div class="bigt">Who won that?</div><div class="vs">${[a, b].map((p, i) => `<button data-p="w" data-x="${i}">${pface(p, "xl")}${esc(p.n)}</button>`).join("")}</div><p class="say">Tap the winner, or let the noise decide.</p><button class="btn primary big wbtn" data-p="mic">Measure the cheering</button>`, {
      w: (i) => won([a, b][i]),
      async mic() { const b1 = $('[data-p="mic"]'); if (await Ear.open()) { if (b1?.isConnected) cheerFor(a, b, []); else Ear.shut(); } else toast("The microphone is not available here. Tap the winner."); },
    });
    const cheerFor = (a, b, got) => {
      const p = got.length ? b : a, log = [];
      stage("duel", `<p class="say">Make some noise for</p>${pface(p, "xl")}<div class="huge">${esc(p.n)}</div><div class="meter"><i id="mt"></i></div>${TM}`, {});
      every(50, () => { if (!Ear.an) return; const v = Ear.level(); log.push(v); $("#mt").style.width = Math.min(100, v * 260) + "%"; });
      clock(4, () => {
        const top = log.sort((x, y) => y - x).slice(0, Math.ceil(log.length / 2)); got.push(top.reduce((x, y) => x + y, 0) / (top.length || 1));
        if (got.length < 2) { stage("duel", '<div class="huge">Hush...</div><p class="say">And now the other one</p>'); return after(1600, () => cheerFor(a, b, got)); }
        Ear.shut(); stage("duel", '<div class="bigt">The noise has spoken...</div>'); Snd.roll(1.6); after(1800, () => won(got[0] >= got[1] ? a : b));
      }, { hot: 0 });
    };
    spin();
  },
};

PG.imp = {
  name: "Imposter", line: "Everyone knows the word. Except one.", min: 3,
  how: ["Pass the device round. Everyone secretly sees the same word, but one person is the imposter.", "Take turns saying one clue word about it. Not too obvious!", "On three, point at the imposter. If you catch them, they get one guess at the word."],
  play(v) {
    if (v && !v.out && folk(v.order).some((p) => p.away)) { v = null; if (pls().length < 3) return ptIntro("imp"); toast("Somebody stepped out, so here is a new word"); }
    const x = SPYX[theme], cats = Object.entries(SPY); if (x && Math.random() < 0.5) cats.splice(0, cats.length, x);
    const [cat, words] = v ? [v.cat] : any(cats), word = v?.word || deal("spy" + cat, words), order = v ? folk(v.order) : mix(pls()), bad = v ? byId(v.bad) : any(order); let i = v?.i || 0;
    const mem = (out) => keep("imp", { cat, word, order: ids(order), bad: bad.id, i, out });
    const next = () => { mem(); if (i >= order.length) return talk(); const p = order[i++]; passTo("imp", p, "Nobody else look!", () => look(p)); };
    const look = (p) => {
      stage("imp", `<p class="say">For ${esc(p.n)}'s eyes only</p>${PEEK("imp")}<button class="btn primary big wbtn" id="rdy" data-p="go" disabled>Got it. Pass it on</button>`, { go: next });
      peek(p === bad ? `<small>${esc(cat)}</small>You are the imposter!<small>Bluff. Blend in.</small>` : `<small>${esc(cat)}</small>${esc(word)}<small>Let go to hide it</small>`, () => ($("#rdy").disabled = false));
    };
    const talk = () => { const first = any(order); stage("imp", `${TM}<p class="say">The topic is</p><div class="huge">${esc(cat)}</div><p class="say">${esc(first.n)} starts. One clue word each, then argue about it.</p><button class="btn primary big wbtn" data-p="go">Time to point</button>`, { go: () => point() }); clock(150, point, { hot: 10 }); };
    const point = () => count3("imp", () => stage("imp", `<div class="bigt">Who got the most fingers?</div>${faces(order, "t")}`, { t: (id) => drama(byId(id)) }), "POINT!");
    const drama = (p) => { mem(p.id); stage("imp", `<div class="wob">${pface(p, "xl")}</div><div class="bigt">${esc(p.n)} is...</div>`); Snd.roll(2.2); after(2500, () => (p === bad ? caught() : away(p))); };
    const all = (n) => Object.fromEntries(order.filter((p) => p !== bad).map((p) => [p.id, n]));
    const caught = () => { stage("imp", `<div class="huge">THE IMPOSTER!</div>${pface(bad, "xl")}<p class="say">${esc(bad.n)}, one last chance. What was the word?</p><p class="say">The word was hidden here:</p>${PEEK("imp")}<div class="row wbtn"><button class="btn bad big" data-p="no">Wrong guess</button><button class="btn good big" data-p="yes">Guessed it!</button></div>`, { no: () => finish("imp", `Busted! The word was ${word}`, all(2)), yes: () => finish("imp", `${bad.n} steals it with ${word}`, { [bad.id]: 2 }) }); peek(`${esc(word)}<small>Everyone but ${esc(bad.n)} can check</small>`); Snd.hit(); Pop.burst(100); };
    const away = (p) => { stage("imp", `<div class="huge">Innocent!</div><p class="say">Poor ${esc(p.n)}. The real imposter was</p>${pface(bad, "xl")}<div class="huge">${esc(bad.n)}</div><button class="btn primary big wbtn" data-p="go">Unbelievable</button>`, { go: () => finish("imp", `${bad.n} fooled you all`, { [bad.id]: 3 }) }); Snd.no(); };
    v?.out ? drama(byId(v.out)) : next();
  },
};

PG.mlt = {
  name: "Point!", line: "Three, two, one, point at them.", min: 3,
  how: ["The screen asks who is most likely to do something.", "It counts down from three. On <b>POINT!</b> everybody points at once.", "Tap whoever got the most fingers. Seven rounds, then somebody gets the crown."],
  play(v) {
    const s = v?.s || Object.fromEntries(pls().map((p) => [p.id, 0])), total = 7; let r = v?.r || 0;
    const ask = () => {
      keep("mlt", { s, r });
      if (r >= total) { const w = leaders(s); return finish("mlt", `${joinN(w)}: ${w.length > 1 ? "legends" : "legend"} of the night`, places(s)); }
      const t = nextOf("pt", POINTS);
      stage("mlt", `<p class="say">Round ${r + 1} of ${total}. Who is most likely to</p><div class="huge" style="font-size:clamp(42px,11vmin,110px)">${esc(t)}?</div><button class="btn primary big wbtn" data-p="go">Count us down</button><button class="btn ghost" data-p="skip">Different one</button>`, { skip: ask, go: () => count3("mlt", () => tally(t), "POINT!") });
    };
    const tally = (t) => stage("mlt", `<p class="say">Most likely to ${esc(t)}</p><div class="bigt">Who got the most fingers?</div>${faces(pls(), "t")}`, { t(id) { s[id] = (s[id] || 0) + 1; r++; keep("mlt", { s, r }); const p = byId(id); stage("mlt", `<div class="trophy">${pface(p, "xl")}</div><div class="huge">${esc(p.n)}!</div><p class="say">${any(["No surprises there.", "Defend yourself. You have ten seconds.", "The people have spoken.", "It is always you.", "Guilty as charged."])}</p><button class="btn primary big wbtn" data-p="go">${r >= total ? "Who gets the crown?" : "Next"}</button>`, { go: ask }); Snd.hit(); Pop.burst(80); } });
    ask();
  },
};

PG.santa = {
  get name() { return skin("santa"); }, get line() { return skin("santa", 1); }, min: 3,
  how: ["Pass the device round. Hold the present to see who you are buying for.", "Nobody can draw themselves.", "When the last person has looked, the names are forgotten."],
  play(v) {
    const ring = v ? folk(v.ring) : mix(pls()), order = v ? folk(v.order) : mix(pls()); let i = v?.i || 0;
    const next = () => {
      if (i >= order.length) { ring.length = 0; drop(); stage("santa", `<div class="heroart wob">${ico("santa")}</div><div class="bigt">All drawn. Not a word to anyone.</div><p class="say">The names are gone from this device now.</p><button class="btn primary big wbtn" data-p="shelf">Back to the games</button>`); Snd.fanfare(); Pop.party(); return; }
      keep("santa", { ring: ids(ring), order: ids(order), i }); // needed until the last person has looked, then wiped
      if (order[i].away && order.slice(i).some((p) => !p.away)) { order.push(order.splice(i, 1)[0]); return next(); } // they can look when they are back
      const p = order[i++], to = ring[(ring.indexOf(p) + 1) % ring.length];
      passTo("santa", p, "Take it somewhere nobody can see.", () => { stage("santa", `<p class="say">${esc(p.n)}, you are buying for</p>${PEEK("santa")}<button class="btn primary big wbtn" id="rdy" data-p="go" disabled>Remembered. Pass it on</button>`, { go: next }); peek(`${pface(to, "l")}${esc(to.n)}<small>Keep it to yourself</small>`, () => ($("#rdy").disabled = false)); });
    };
    next();
  },
};
