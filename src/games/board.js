// Board games on phones. The rules live in public/games/boards.js, which one-device games use as well.
import "../../public/games/boards.js";
const WAIT = 40000, BACK = 25000; // a full turn, and the wait for somebody who has only just gone
export class Board {
  boardStart(g) { const s = this.s; s[g] = Boards[g].make(this.ids()); s.phase = "play"; this.boardClock(g); }
  // Somebody who has wandered off gets a move made for them, quickly if their phone has gone.
  boardClock(g) { const s = this.s, t = Boards[g].turn(s[g]); if (t) this.alarmIn = s.players[t]?.on ? WAIT : !s.players[t]?.left && Date.now() - (s.players[t]?.off || 0) < 60000 ? BACK : 3500; }
  boardDo(g, id, m) {
    const s = this.s; if (s.phase !== "play" || !s[g] || !Boards[g].act(s[g], id, m)) return;
    if (Boards[g].over(s[g])) { s.phase = "over"; s.over = "done"; } else this.boardClock(g);
  }
  boardTick(g) { const s = this.s, t = Boards[g].turn(s[g]); if (s.phase === "play" && t) this.boardDo(g, t, Boards[g].auto(s[g])); }
  snakesStart() { this.boardStart("snakes"); }
  tycoonStart() { this.boardStart("tycoon"); }
  tallyStart() { this.boardStart("tally"); }
  snakesTick() { this.boardTick("snakes"); }
  tycoonTick() { this.boardTick("tycoon"); }
  tallyTick() {}
  snakesMsg(pid, m) { if (m.t === "bd") this.boardDo("snakes", pid, m); }
  tycoonMsg(pid, m) { if (m.t === "bd") this.boardDo("tycoon", pid, m); }
  tallyMsg(pid, m) { const s = this.s; if (m.t === "bd") this.boardDo("tally", pid, m); else if (m.t === "done" && pid === s.host && s.phase === "play") { s.tally.done = true; s.phase = "over"; s.over = "done"; } }
  snakesView() { return this.s.snakes; }
  tycoonView() { return this.s.tycoon; }
  tallyView() { return this.s.tally; }
}
