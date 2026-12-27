// Google Analytics, on the real address only. It gets page views and which game was started, never names or room codes.
// Room codes sit after the # in the address, so the address is sent without that part. No advertising features.
const GA = "G-DLBV66Z5SK";
let gaOff = false; try { gaOff = !!localStorage.getItem("nogoogle"); } catch {}
const gaOn = location.hostname === "naninext.neatkitapp.com" && parent === window && !gaOff;
window.dataLayer = window.dataLayer || [];
function gtag() { window.dataLayer.push(arguments); }
if (gaOn) {
  const no = { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" };
  gtag("consent", "default", { ...no, analytics_storage: "granted" });
  // These countries want a yes before any cookie. We don't ask, so there is no cookie.
  gtag("consent", "default", { ...no, analytics_storage: "denied", region: "AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO GB CH".split(" ") });
  gtag("js", new Date());
  gtag("config", GA, { page_location: location.origin + location.pathname + location.search, allow_google_signals: false, allow_ad_personalization_signals: false, cookie_domain: location.hostname });
  const s = document.createElement("script"); s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + GA; document.head.append(s);
}
const gaPlay = (game, mode) => { if (gaOn) gtag("event", "game_start", { game, mode }); };
