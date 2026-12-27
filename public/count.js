// Tells the server that a visit or a game happened, so we can see which games people play. No cookies, names or room codes.
// The browser remembers the last day it was here, and that date never leaves the device.
const tellCount = (rows) => { if (parent !== window || !rows.length) return; try { navigator.sendBeacon("/api/count", JSON.stringify(rows)); } catch {} };
const cameFrom = () => {
  let h = ""; try { h = new URL(document.referrer).hostname; } catch {}
  if (!h || h === location.hostname) return "direct";
  const hit = [["google", /(^|\.)google\.|googlequicksearch/], ["search", /bing\.|duckduckgo|yahoo\.|yandex|ecosia|brave\./], ["tiktok", /tiktok/], ["youtube", /youtu/], ["instagram", /instagram/], ["facebook", /facebook|fb\./], ["whatsapp", /whatsapp|wa\.me/], ["x", /^t\.co$|twitter|(^|\.)x\.com$/], ["neatkit", /neatkitapp\.com$/]].find(([, re]) => re.test(h));
  return hit ? hit[0] : "other";
};
// True the first time today, and says whether there was an earlier day.
function firstToday(key) { const was = ls.get(key), now = new Date().toDateString(); if (was === now) return null; ls.set(key, now); return was ? "again" : "first"; }
function countVisit(pg) { const v = firstToday("visited"); if (v) tellCount([["visit", v === "again" ? "back" : "new"], ["page", pg], ["from", cameFrom()]]); }
function countGroup() { const g = firstToday("grouped"); return g ? [["group", g]] : []; }
// A one-device or solo game was started. Room games are counted by the server, once per room.
const countPlay = (k) => { gaPlay(k, PT.solo ? "solo" : "one device"); tellCount(PT.solo ? [["play", "solo:" + k]] : [["play", "one:" + k], ["people", "one", pls().length], ...countGroup()]); };
