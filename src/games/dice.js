// Liar's Dice: secret dice, rising bids, call liar. The loser of each challenge loses a die.
import { shuffle } from "./util.js";

export class LiarsDice {
  diceStart() {
    const s = this.s, order = shuffle(this.ids()), n = {};
    for (const id of order) n[id] = 5;
    s.dice = { order, n, hands: {}, turn: 0, bid: null, res: null, winner: null };
    this.diceRoll(null);
  }
  diceAlive() { const m = this.s.dice; return m.order.filter((id) => m.n[id] > 0); }
  diceRoll(first) {
    const s = this.s, m = s.dice, al = this.diceAlive();
    m.hands = {};
    for (const id of al) m.hands[id] = Array.from({ length: m.n[id] }, () => 1 + Math.floor(Math.random() * 6));
    m.turn = Math.max(0, al.indexOf(first)); m.bid = null; m.res = null;
    s.phase = "play"; this.alarmIn = 30000;
  }
  diceBid(pid, q, f) {
    const s = this.s, m = s.dice, al = this.diceAlive(), total = al.reduce((a, id) => a + m.n[id], 0);
    q = +q; f = +f;
    if (s.phase !== "play" || al[m.turn] !== pid || !(q >= 1 && q <= total && f >= 1 && f <= 6)) return;
    if (m.bid && !(q > m.bid.q || (q === m.bid.q && f > m.bid.f))) return;
    m.bid = { q, f, by: pid }; m.turn = (m.turn + 1) % al.length; this.alarmIn = 30000;
  }
  diceLiar(pid) {
    const s = this.s, m = s.dice;
    if (s.phase === "play" && m.bid && this.diceAlive()[m.turn] === pid) this.diceReveal(pid);
  }
  diceReveal(caller) {
    const s = this.s, m = s.dice, b = m.bid, count = Object.values(m.hands).flat().filter((d) => d === b.f).length;
    const loser = count >= b.q ? caller : b.by;
    m.n[loser]--;
    m.res = { caller, bidder: b.by, bid: b, count, loser, hands: m.hands };
    s.phase = "reveal"; this.alarmIn = 9000;
  }
  diceTick() {
    const s = this.s, m = s.dice, al = this.diceAlive();
    if (s.phase === "play") {
      const who = al[m.turn];
      if (m.bid) this.diceReveal(who); // out of time: forced challenge
      else { m.bid = { q: 1, f: 1, by: who }; m.turn = (m.turn + 1) % al.length; this.alarmIn = 30000; }
    } else if (s.phase === "reveal") {
      if (al.length <= 1) { m.winner = al[0]; s.phase = "over"; s.over = "done"; } else this.diceRoll(m.res.loser);
    }
  }
}
