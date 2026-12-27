// Tonight: finishing positions in every game earn points that carry across the whole evening.
// Top three score tiers get 3, 2 and 1. Ties share a tier.
const tiers = (scores, high = true) => {
  const vals = [...new Set(Object.values(scores))].sort((a, b) => (high ? b - a : a - b)), out = {};
  for (const [id, v] of Object.entries(scores)) {
    const t = vals.indexOf(v);
    if (t < 3 && !(high && v <= 0)) out[id] = 3 - t;
  }
  return out;
};

export class Night {
  award() {
    const s = this.s, g = s.game;
    const score = { mlt: () => s.mlt.tot, imp: () => s.imp.pts, wwi: () => s.wwi.pts, spec: () => s.spec.pts, mem: () => s.mem.pts, clock: () => s.clock.pts, pick: () => s.pick.alone, act: () => s.act.pts, rush: () => s.rush.pts, quiz: () => s.quiz.pts, fib: () => s.fib.pts, clash: () => s.clash.pts, doodle: () => s.doodle.pts, brawl: () => s.brawl.pts, snakes: () => s.snakes.pos, tycoon: () => Boards.tycoon.score(s.tycoon), tally: () => s.tally.pts }[g];
    let gain = {};
    if (score) gain = tiers(score());
    else if (g === "bomb") gain = tiers(s.bomb.hits, false);
    else if (g === "mind") { if (s.over === "won") for (const id of this.ids()) gain[id] = 2; }
    else if (g === "mafia") { for (const id of this.ids()) if ((s.over === "town") === (s.mf.roles[id] !== "mafia")) gain[id] = 2; }
    s.night = s.night || {};
    for (const [id, p] of Object.entries(gain)) s.night[id] = (s.night[id] || 0) + p;
    s.gain = gain; s.nightAt = Date.now();
  }
}
