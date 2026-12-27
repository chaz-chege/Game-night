// Most Likely To: vote for the person who fits the prompt. Rounds climb three levels and have twists.
import { shuffle, fresh } from "./util.js";
import { themed } from "./themed.js";

const TIERS = [
  ["be late to their own wedding", "survive a week without their phone", "argue with a matatu conductor and win", "cry at a movie and deny it",
    "eat the last piece of chicken without asking", "fall asleep at a party", "text the wrong person", "hide a snack and forget where"],
  ["become famous by accident", "get lost with the map open", "start a business that actually works", "forget someone's birthday",
    "chat to a stranger for an hour on a bus", "keep arguing after being proven wrong", "break the family WhatsApp group", "become the boss of everybody"],
  ["say they are on the way while still at home", "start a fight over the last piece of meat", "go viral for the wrong reason", "lose an argument to a child",
    "be caught talking to themselves", "be the first one dancing at the party", "give the best advice", "cook something that surprises everyone"],
];
const TIER_NAMES = ["Warm-up", "Bold", "No mercy"];
const TW = [null, null, null, "rev", null, "x2"]; // round 4 is a reverse round, round 6 counts double

export class MostLikelyTo {
  mltStart() {
    const s = this.s, tot = {}, own = fresh(s, "mlt" + s.theme, [...new Set([...themed(s.theme, "mlt"), ...(s.theme !== "any" && BANK.points[s.theme] || [])])], 3);
    // One prompt per level comes from the occasion, when there is one.
    const p = TIERS.flatMap((t, l) => fresh(s, "mlt" + l, [...new Set([...t, ...BANK.points.all.filter((_, i) => i % 3 === l && !TIERS.flat().includes(BANK.points.all[i]))])], 2).map((x, i) => (i === 0 && own.pop()) || x));
    for (const id of this.ids()) tot[id] = 0;
    s.mlt = { r: 0, prompts: p, votes: {}, res: null, tot, rev: false };
    this.mltRound();
  }
  mltRound() {
    const s = this.s, m = s.mlt, t = Math.floor(m.r / 2);
    m.votes = {}; m.res = null; m.rev = TW[m.r] === "rev";
    s.lv = `Level ${t + 1}: ${TIER_NAMES[t]}`;
    s.tw = m.rev ? "Reverse round" : TW[m.r] === "x2" ? "Double points" : null;
    s.phase = "play"; this.alarmIn = 25000;
  }
  mltVote(pid, to) {
    const s = this.s, m = s.mlt;
    if (s.phase !== "play" || !s.players[to] || to === pid || m.votes[pid]) return;
    m.votes[pid] = to;
    if (this.ids().every((id) => m.votes[id])) this.mltReveal();
  }
  mltReveal() {
    const s = this.s, m = s.mlt, t = {}, mult = TW[m.r] === "x2" ? 2 : 1;
    for (const v of Object.values(m.votes)) t[v] = (t[v] || 0) + 1;
    const top = Math.max(0, ...Object.values(t));
    m.res = { t, w: Object.keys(t).filter((k) => t[k] === top) };
    for (const k of Object.keys(t)) m.tot[k] = (m.tot[k] || 0) + t[k] * mult;
    s.phase = "reveal"; this.alarmIn = 6500;
  }
}
