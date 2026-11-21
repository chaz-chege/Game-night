// Most Likely To: vote for the person who fits the prompt.
import { shuffle } from "./util.js";
const PROMPTS = [
  "be late to their own wedding", "survive a week without their phone", "argue with a matatu conductor and win",
  "cry at a movie and deny it", "become famous by accident", "get lost with the map open",
  "eat the last piece of chicken without asking", "start a business that actually works", "fall asleep at a party",
  "forget someone's birthday", "chat to a stranger for an hour on a bus", "keep arguing after being proven wrong",
  "text the wrong person", "cook something that surprises everyone", "become the boss of everybody",
  "say they are on the way while still at home", "give the best advice", "break the family WhatsApp group",
  "hide a snack and forget where", "be the first one dancing at the party",
];

export class MostLikelyTo {
  mltStart() {
    const s = this.s, p = shuffle([...PROMPTS]).slice(0, 6), tot = {};
    for (const id of this.ids()) tot[id] = 0;
    s.mlt = { r: 0, prompts: p, votes: {}, res: null, tot };
    this.mltRound();
  }
  mltRound() { const m = this.s.mlt; m.votes = {}; m.res = null; this.s.phase = "play"; this.alarmIn = 25000; }
  mltVote(pid, to) {
    const s = this.s, m = s.mlt;
    if (s.phase !== "play" || !s.players[to] || to === pid || m.votes[pid]) return;
    m.votes[pid] = to;
    if (this.ids().every((id) => m.votes[id])) this.mltReveal();
  }
  mltReveal() {
    const s = this.s, m = s.mlt, t = {};
    for (const v of Object.values(m.votes)) t[v] = (t[v] || 0) + 1;
    const top = Math.max(0, ...Object.values(t));
    m.res = { t, w: Object.keys(t).filter((k) => t[k] === top) };
    for (const k of Object.keys(t)) m.tot[k] = (m.tot[k] || 0) + t[k];
    s.phase = "reveal"; this.alarmIn = 6500;
  }

}
