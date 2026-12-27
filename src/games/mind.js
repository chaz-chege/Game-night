// Silent Cards: the silent card game. Deal, play lowest card, burn skipped cards.
export class Mind {
  deal(level, fresh) {
    const s = this.s, ids = this.ids(), n = ids.length;
    if (fresh) {
      s.lives = s.ml = Math.max(3, n); // more players means denser cards, so more lives
      s.max = Math.min(10, Math.floor(100 / n));
      s.over = null;
      for (const p of Object.values(s.players)) p.out = false;
    }
    s.level = level;
    const deck = Array.from({ length: 100 }, (_, i) => i + 1);
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    for (const id of ids) s.players[id].hand = s.players[id].out ? [] : deck.splice(0, level).sort((a, b) => a - b);
    s.top = null; s.log = []; s.reveal = null; s.phase = "play";
  }

  play(pid) {
    const s = this.s, me = s.players[pid];
    if (s.phase !== "play" || !me.hand.length) return;
    s.note = null;
    const card = me.hand.shift(); // you always play your lowest card
    s.top = card;
    s.log = [...s.log, { pid, card }].slice(-6);
    const burned = [];
    for (const [id, p] of Object.entries(s.players)) {
      while (p.hand.length && p.hand[0] < card) burned.push({ pid: id, card: p.hand.shift() });
    }
    if (burned.length) {
      s.lives--;
      s.reveal = { pid, card, burned };
      s.phase = "reveal";
      this.alarmNeeded = true; // auto-continue so nobody waits on a button
    } else if (this.empty()) this.advance();
  }

  advance() {
    const s = this.s;
    if (s.lives <= 0) { s.phase = "over"; s.over = "lost"; return; }
    if (this.empty()) {
      if (s.level >= s.max) { s.phase = "over"; s.over = "won"; return; }
      if ([3, 6, 9].includes(s.level + 1)) { s.lives++; s.ml++; s.note = "Extra life earned"; }
      return this.deal(s.level + 1, false);
    }
    s.reveal = null;
    s.phase = "play";
  }

  // A player who stays offline loses their cards (no life lost) so the others can keep playing.
  sweep() {
    const s = this.s, gone = [];
    for (const p of Object.values(s.players)) if (!p.on && p.hand.length) { p.hand = []; p.out = true; gone.push(p.name); }
    if (!gone.length) return false;
    s.note = gone.join(", ") + " dropped out, so their cards were removed.";
    if (this.empty()) this.advance();
    return true;
  }

  // Called on every commit. If someone is offline while holding cards, schedule one sweep for 20 seconds later.
  armSweep() {
    const s = this.s;
    const off = s.phase === "play" && Object.values(s.players).some((p) => !p.on && p.hand.length);
    if (!off) s.sweepAt = null; else if (!s.sweepAt) s.sweepAt = Date.now() + 20000;
  }
}
