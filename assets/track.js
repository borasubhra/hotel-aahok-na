/* Hotel Aahok Na — anonymous visit counter (feeds the owner's "Visitors" tab).
   No cookies, no names, no IP addresses. Each browser gets a random code that
   changes every day, so nobody can be followed from one day to the next.
   Visits from the owner's own browser (after signing in to the admin) are not counted. */
(() => {
  "use strict";
  const C = window.AAHOK_CONFIG || {};
  if (!C.supabaseUrl || !C.supabaseAnonKey) return;
  const store = (() => { try { return window.localStorage; } catch { return null; } })();
  if (navigator.webdriver || (store && store.getItem("aahok_owner") === "1") || /[?&]notrack\b/.test(location.search)) return;

  const endpoint = C.supabaseUrl.replace(/\/$/, "") + "/rest/v1/visits";
  const headers = { apikey: C.supabaseAnonKey, Authorization: `Bearer ${C.supabaseAnonKey}`, "Content-Type": "application/json", Prefer: "return=minimal" };

  // random code for today only
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  let visitor = "";
  try {
    const saved = JSON.parse(store.getItem("aahok_v") || "null");
    if (saved && saved.d === today) visitor = saved.id;
  } catch {}
  if (!visitor) {
    visitor = (crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now().toString(36)).slice(0, 36);
    try { store.setItem("aahok_v", JSON.stringify({ d: today, id: visitor })); } catch {}
  }

  const ua = navigator.userAgent || "";
  const device = /iPad|Tablet/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua)) ? "Tablet"
    : /Mobi|iPhone|Android/i.test(ua) ? "Phone" : "Computer";

  function source() {
    const p = new URLSearchParams(location.search);
    const utm = (p.get("utm_source") || p.get("ref") || "").toLowerCase();
    const ref = (() => { try { return new URL(document.referrer).hostname.replace(/^www\./, ""); } catch { return ""; } })();
    const s = utm || ref;
    if (/whatsapp|wa\.me/.test(s) || /WhatsApp/i.test(ua)) return "WhatsApp";
    if (/instagram/.test(s) || /Instagram/i.test(ua)) return "Instagram";
    if (/facebook|fb\.|m\.facebook|l\.facebook/.test(s) || /FBAN|FBAV|FB_IAB/i.test(ua)) return "Facebook";
    if (/google/.test(s)) return /maps/.test(s) ? "Google Maps" : "Google";
    if (/bing/.test(s)) return "Bing";
    if (/duckduckgo/.test(s)) return "DuckDuckGo";
    if (/yahoo/.test(s)) return "Yahoo";
    if (/chatgpt|openai/.test(s)) return "ChatGPT";
    if (/perplexity/.test(s)) return "Perplexity";
    if (/youtube|youtu\.be/.test(s)) return "YouTube";
    if (/t\.co|twitter|x\.com/.test(s)) return "X (Twitter)";
    if (/hotelahokna\.com|github\.io|localhost/.test(s)) return "Direct";
    if (s) return s.slice(0, 40);
    return "Direct";               // typed in, bookmark, or shared in an app that hides the link source
  }
  const src = source();

  const sent = new Set();
  function send(event, detail = "", once = true) {
    const k = event + ":" + detail;
    if (once && sent.has(k)) return;
    sent.add(k);
    const body = JSON.stringify({ visitor, event, detail: String(detail).slice(0, 40), source: src, device });
    try { fetch(endpoint, { method: "POST", headers, body, keepalive: true }).catch(() => {}); } catch {}
  }

  // 1 · the visit itself (once per page load)
  send("visit");

  // 2 · which parts of the page people actually look at
  const SECTIONS = { story: "Our story", experiences: "Experiences", menu: "Menu", "full-menu": "Full menu & prices", reels: "Videos", stay: "Rooms", gallery: "Gallery", reviews: "Reviews", invite: "Welcome banner", visit: "Directions & contact" };
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { send("section", SECTIONS[e.target.id]); io.unobserve(e.target); }
  }), { threshold: 0.35 });
  Object.keys(SECTIONS).forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });

  // 3 · taps that matter to the business
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a, button");
    if (!a) return;
    const href = a.getAttribute("href") || "";
    let what = "";
    if (href.startsWith("tel:")) what = "Call";
    else if (/wa\.me/.test(href)) what = "WhatsApp";
    else if (/google\.com\/maps/.test(href)) what = "Directions";
    else if (/instagram\.com/.test(href)) what = "Instagram";
    else if (/facebook\.com/.test(href)) what = "Facebook";
    else if (/netlify\.app/.test(href)) what = "Digital menu";
    else if (a.id === "beginBtn") return send("journey_begin");
    else if (a.id === "skipIntro") return send("journey_skip");
    else if (a.id === "replayJourney") what = "Replay journey";
    if (what) send("tap", what, false);
  }, true);

  // 4 · the journey: started without a tap (sound allowed) / watched to the end
  window.AahokTrack = {
    journeyBegin: () => send("journey_begin"),
    journeyComplete: () => send("journey_complete"),
  };
})();
