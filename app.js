/* Hotel Aahok Na — site script */
(() => {
  "use strict";

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const D = window.AAHOK_DEFAULT;

  /* ================================================================
     INTRO (see intro.js) — then the arrival film
     ================================================================ */
  let introDone = false;
  const playIntro = () => {
    introDone = false;
    window.AahokIntro.start(() => { introDone = true; startFilm(0); });
  };
  $("#replayJourney").addEventListener("click", () => {
    pauseFilm();
    document.documentElement.style.scrollBehavior = "auto";
    window.scrollTo(0, 0);
    document.documentElement.style.scrollBehavior = "";
    playIntro();
  });

  /* ================================================================
     HERO FILM — arrival → entrance → inside → food → happy guests
     ================================================================ */
  const film = $("#heroFilm"), filmBg = $("#heroBg"), journey = $("#journey");
  const fixedStops = $$("li", journey).length;          // Guwahati · Nagaon · Dergaon
  let CHAPTERS = [], chapter = 0, journeyItems = [];

  function setChapters(list) {
    if (!list || !list.length) return;
    const same = JSON.stringify(list.map((c) => c.url)) === JSON.stringify(CHAPTERS.map((c) => c.url));
    CHAPTERS = list;
    $$("li[data-ch]", journey).forEach((li) => li.remove());
    CHAPTERS.forEach((c, i) => {
      const li = document.createElement("li");
      li.dataset.ch = i;
      li.innerHTML = `<b>${esc(c.subtitle || `Part ${i + 1}`)}</b><small>Ch. ${i + 1}</small>`;
      li.addEventListener("click", () => startFilm(i));
      journey.appendChild(li);
    });
    journeyItems = $$("li", journey);
    if (chapter >= CHAPTERS.length) chapter = 0;
    paintJourney();
    if (!same && introDone) startFilm(chapter);
  }
  function paintJourney() {
    const active = fixedStops + chapter;
    journeyItems.forEach((li, i) => { li.classList.toggle("done", i < active); li.classList.toggle("on", i === active); });
    journey.style.setProperty("--prog", `${(active / Math.max(1, journeyItems.length - 1)) * 100}%`);
  }
  function startFilm(i) {
    if (!CHAPTERS.length) return;
    chapter = (i + CHAPTERS.length) % CHAPTERS.length;
    const c = CHAPTERS[chapter];
    film.classList.add("fade");
    setTimeout(() => {
      film.poster = filmBg.poster = c.poster || "";
      film.src = filmBg.src = c.url;
      $("#filmChapter").textContent = `Chapter ${chapter + 1} of ${CHAPTERS.length}`;
      $("#filmTitle").textContent = c.title || "";
      paintJourney();
      Promise.all([film.play(), filmBg.play()]).catch(() => {});
      film.classList.remove("fade");
      const nx = CHAPTERS[(chapter + 1) % CHAPTERS.length];
      const pre = document.createElement("link"); pre.rel = "prefetch"; pre.href = nx.url; document.head.appendChild(pre);
    }, film.src ? 450 : 0);
  }
  function pauseFilm() { film.pause(); filmBg.pause(); }
  film.addEventListener("ended", () => startFilm(chapter + 1));
  film.addEventListener("timeupdate", () => { if (Math.abs(filmBg.currentTime - film.currentTime) > 0.4) filmBg.currentTime = film.currentTime; });
  const soundBtn = $("#filmSound");
  soundBtn.classList.add("muted");
  soundBtn.addEventListener("click", () => {
    film.muted = !film.muted;
    soundBtn.classList.toggle("muted", film.muted);
    soundBtn.setAttribute("aria-label", film.muted ? "Turn sound on" : "Turn sound off");
  });
  new IntersectionObserver(([e]) => {
    if (!introDone) return;
    e.isIntersecting ? film.play().then(() => filmBg.play()).catch(() => {}) : pauseFilm();
  }, { threshold: 0.15 }).observe($(".hero"));

  /* ================================================================
     NAV, REVEAL, RAILS, REELS
     ================================================================ */
  const nav = $("#nav");
  const onScroll = () => nav.classList.toggle("solid", scrollY > 40);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  const burger = $("#burger"), links = $("#navLinks");
  burger.addEventListener("click", () => {
    const open = burger.getAttribute("aria-expanded") !== "true";
    burger.setAttribute("aria-expanded", open); links.classList.toggle("open", open);
  });
  links.addEventListener("click", (e) => { if (e.target.tagName === "A") { burger.setAttribute("aria-expanded", "false"); links.classList.remove("open"); } });

  const revealIO = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("in"); revealIO.unobserve(e.target); }
  }), { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  const observeReveal = (root = document) => $$(".reveal:not(.in)", root).forEach((el, i) => { el.style.transitionDelay = `${(i % 4) * 80}ms`; revealIO.observe(el); });
  observeReveal();

  $$(".rail-nav button").forEach((b) => b.addEventListener("click", () => {
    const rail = $("#dishRail");
    rail.scrollBy({ left: Number(b.dataset.dir) * rail.clientWidth * 0.8, behavior: "smooth" });
  }));

  function renderDishes(list) {
    if (!list || !list.length) return;
    const rail = $("#dishRail");
    rail.innerHTML = list.map((d) => `<figure class="dish reveal"><img src="${esc(d.url)}" alt="${esc(d.title)}" loading="lazy"><figcaption><b>${esc(d.title)}</b><span>${esc(d.subtitle || "")}</span></figcaption></figure>`).join("");
    observeReveal(rail);
  }

  const reelIO = new IntersectionObserver((es) => es.forEach((e) => {
    const v = e.target;
    if (e.isIntersecting) { v.preload = "auto"; v.play().catch(() => {}); } else v.pause();
  }), { threshold: 0.35 });
  function renderReels(list) {
    if (!list || !list.length) return;
    const grid = $("#reelGrid");
    $$("video", grid).forEach((v) => reelIO.unobserve(v));
    grid.innerHTML = list.map((r) => `<figure class="reel reveal"><video src="${esc(r.url)}" poster="${esc(r.poster || "")}" muted loop playsinline preload="none"></video><figcaption>${esc(r.title || "")}</figcaption></figure>`).join("");
    $$("video", grid).forEach((v) => reelIO.observe(v));
    observeReveal(grid);
  }
  $$(".reel video").forEach((v) => reelIO.observe(v));

  /* ---------- single photos, texts and links ---------- */
  function setSlots(map) {
    for (const [key, item] of Object.entries(map || {})) {
      if (!item || !item.url) continue;
      $$(`[data-slot="${key}"]`).forEach((img) => { img.src = item.url; });
      $$(`[data-slot-bg="${key}"]`).forEach((el) => el.style.setProperty("--bg", `url("${item.url}")`));
    }
  }
  function applySettings(s) {
    if (!s) return;
    $$("[data-edit]").forEach((el) => {
      const v = s[el.dataset.edit];
      if (typeof v === "string" && v.trim()) el.textContent = v.trim();
    });
    const a = $("#announce"); a.hidden = !(s.announcement || "").trim();
    const digits = (v) => String(v || "").replace(/[^\d+]/g, "");
    const phone = digits(s.phone), wa = digits(s.whatsapp).replace(/^\+/, "");
    const waUrl = wa ? `https://wa.me/${wa.length === 10 ? "91" + wa : wa}?text=${encodeURIComponent("Hello Hotel Aahok Na! ")}` : "";
    const call = $("#callLink"); call.hidden = !phone;
    if (phone) { call.href = `tel:${phone}`; $("span", call).textContent = s.phone; }
    for (const el of [$("#waLink"), $("#waFloat")]) { el.hidden = !wa; if (wa) el.href = waUrl; }
    $("#hoursLine").hidden = !(s.hours || "").trim();
    $("#contactRow").hidden = !(phone || wa || (s.hours || "").trim());
    $$("[data-link]").forEach((el) => {
      const k = el.dataset.link;
      if (k === "rooms_contact") { el.href = waUrl || s.instagram || el.href; return; }
      if (s[k]) el.href = s[k];
    });
    if (s.digital_menu_url) $$('a[href^="https://hotelaahokna.netlify.app"]').forEach((el) => { el.href = s.digital_menu_url; });
  }

  /* ================================================================
     GALLERY + LIGHTBOX
     ================================================================ */
  const masonry = $("#masonry");
  function renderGallery(list) {
    if (!list || !list.length) return;
    masonry.innerHTML = list.map((g) =>
      `<figure data-cat="${esc(g.category || "place")}" class="reveal"><img src="${esc(g.url)}" alt="${esc(g.title || "")}" loading="lazy" data-lightbox data-gallery></figure>`).join("");
    const on = $(".filters button.on");
    if (on && on.dataset.f !== "all") $$("figure", masonry).forEach((fig) => fig.classList.toggle("hide", fig.dataset.cat !== on.dataset.f));
    observeReveal(masonry);
  }
  $$(".filters button").forEach((b) => b.addEventListener("click", () => {
    $$(".filters button").forEach((x) => x.classList.toggle("on", x === b));
    $$("figure", masonry).forEach((fig) => fig.classList.toggle("hide", b.dataset.f !== "all" && fig.dataset.cat !== b.dataset.f));
  }));

  const lb = $("#lightbox"), lbImg = $("img", lb), lbCap = $(".lb-cap", lb);
  let lbSet = [], lbIdx = 0;
  const lbShow = (i) => { lbIdx = (i + lbSet.length) % lbSet.length; lbImg.src = lbSet[lbIdx].src; lbImg.alt = lbSet[lbIdx].alt; lbCap.textContent = lbSet[lbIdx].alt; };
  document.addEventListener("click", (e) => {
    const img = e.target.closest("[data-lightbox]");
    if (!img) return;
    lbSet = img.hasAttribute("data-gallery")
      ? $$("figure:not(.hide) img", masonry)
      : $$("[data-lightbox]:not([data-gallery])");
    lb.hidden = false; document.body.style.overflow = "hidden";
    lbShow(lbSet.indexOf(img));
  });
  const lbClose = () => { lb.hidden = true; document.body.style.overflow = ""; };
  $(".lb-close", lb).addEventListener("click", lbClose);
  $(".lb-prev", lb).addEventListener("click", () => lbShow(lbIdx - 1));
  $(".lb-next", lb).addEventListener("click", () => lbShow(lbIdx + 1));
  lb.addEventListener("click", (e) => { if (e.target === lb) lbClose(); });
  document.addEventListener("keydown", (e) => {
    if (lb.hidden) return;
    if (e.key === "Escape") lbClose();
    if (e.key === "ArrowLeft") lbShow(lbIdx - 1);
    if (e.key === "ArrowRight") lbShow(lbIdx + 1);
  });

  /* ================================================================
     REVIEWS — stored in the owner backend when connected
     (window.AahokDB is provided by live.js); otherwise kept in this browser only.
     ================================================================ */
  const KEY = "aahokna_reviews_v1";
  const starStr = (n) => "★★★★★".split("").map((s, i) => `<span class="${i < Math.round(n) ? "" : "off"}">★</span>`).join("");
  function readLocal() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } }
  function writeLocal(list) { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch {} }
  async function loadReviews() {
    if (window.AahokDB) { try { return await window.AahokDB.approvedReviews(); } catch {} }
    return readLocal();
  }
  function renderReviews(list) {
    const n = list.length;
    const avg = n ? list.reduce((s, r) => s + r.rating, 0) / n : 0;
    $("#avgScore").textContent = n ? avg.toFixed(1) : "–";
    $("#avgStars").innerHTML = starStr(avg);
    $("#revCount").textContent = n ? `${n} review${n > 1 ? "s" : ""}` : "No reviews yet — be the first";
    $("#revBars").innerHTML = [5, 4, 3, 2, 1].map((s) => {
      const c = list.filter((r) => r.rating === s).length;
      return `<div><span>${s}★</span><i><b style="width:${n ? (c / n) * 100 : 0}%"></b></i><span>${c}</span></div>`;
    }).join("");
    const when = (d) => new Date(d).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
    $("#revList").innerHTML = n
      ? list.map((r) => `<article class="rev-card"><header><span class="av">${esc((r.name.trim()[0] || "?").toUpperCase())}</span><div><h4>${esc(r.name)}</h4><small>${esc(r.kind)} · ${when(r.date || r.created_at)}</small></div></header><div class="stars">${starStr(r.rating)}</div><p>${esc(r.text)}</p>${r.reply ? `<div class="rev-reply"><b>Reply from Hotel Aahok Na</b><p>${esc(r.reply)}</p></div>` : ""}</article>`).join("")
      : `<p class="rev-empty">Your review will appear here. Tell the next traveller what to order!</p>`;
  }
  const refreshReviews = () => loadReviews().then(renderReviews);
  refreshReviews();
  $("#revForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.target, msg = $("#formMsg"), btn = $("button[type=submit]", f);
    if (f.website && f.website.value) return;                 // spam trap (hidden field)
    const rating = Number((f.querySelector("input[name=rating]:checked") || {}).value || 0);
    const name = f.name.value.trim(), text = f.text.value.trim();
    msg.classList.add("err");
    if (!rating) return (msg.textContent = "Please choose a star rating.");
    if (name.length < 2) return (msg.textContent = "Please add your name.");
    if (text.length < 10) return (msg.textContent = "Tell us a little more (at least 10 characters).");
    const rev = { rating, name, kind: f.kind.value, text };
    btn.disabled = true;
    try {
      if (window.AahokDB) {
        await window.AahokDB.submitReview(rev);
        msg.classList.remove("err");
        msg.textContent = "Thank you! Your review has been sent and will appear here once the hotel publishes it. ধন্যবাদ!";
      } else {
        writeLocal([{ ...rev, date: new Date().toISOString() }, ...readLocal()]);
        msg.classList.remove("err");
        msg.textContent = "Thank you! Your review has been posted. ধন্যবাদ!";
        refreshReviews();
      }
      f.reset();
    } catch (err) {
      msg.textContent = "Sorry, we couldn't send your review just now. Please try again in a minute.";
    } finally { btn.disabled = false; }
  });

  $("#yr").textContent = new Date().getFullYear();

  /* ================================================================
     Public hooks used by live.js to swap in the owner's content
     ================================================================ */
  window.AahokSite = { setChapters, renderDishes, renderReels, renderGallery, setSlots, applySettings, refreshReviews };

  /* ================================================================
     GO — built-in content first; live.js updates it if the backend is connected
     ================================================================ */
  setChapters(D.hero);
  renderGallery(D.gallery);
  applySettings(D.settings);
  if (!window.AahokIntro || (location.hash && location.hash !== "#home")) {
    document.body.classList.remove("is-intro");
    $("#intro").classList.add("gone");
    introDone = true; startFilm(0);
  } else playIntro();
})();
