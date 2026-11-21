// Secret Santa: a private draw. Each phone only ever learns its own person, and the server forgets the draw when finished.
import { shuffle } from "./util.js";

export class Santa {
  santaStart() {
    const s = this.s, ids = shuffle(this.ids()), to = {};
    ids.forEach((id, i) => { to[id] = ids[(i + 1) % ids.length]; }); // one big loop, so nobody draws themselves
    s.santa = { id: Date.now(), to, seen: {} };
    s.phase = "play";
  }
  // Host override for a stalled draw: drop everyone who is offline and draw again.
  santaRedraw() {
    const s = this.s;
    for (const [id, p] of Object.entries(s.players)) if (!p.on) delete s.players[id];
    if (this.ids().length >= 2) this.santaStart();
  }
  santaSeen(pid) { if (this.s.phase === "play") this.s.santa.seen[pid] = true; }
  santaDone(pid) {
    const s = this.s, m = s.santa;
    if (pid !== s.host || s.phase !== "play" || !this.ids().every((id) => m.seen[id])) return;
    m.to = {}; // forget who got whom
    s.phase = "over"; s.over = "done";
  }
}
