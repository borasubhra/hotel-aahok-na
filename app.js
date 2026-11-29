/* Hotel Aahok Na — site script */
(() => {
  "use strict";

  // Optional: set to a JSON endpoint (GET → array, POST → saves one review) to share reviews across visitors.
  const REVIEW_API = "";

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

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
  const CHAPTERS = [
    { src: "vid02", label: "Arrival",   title: "Off the highway, to our gate" },
    { src: "vid05", label: "Courtyard", title: "Lantern-lit huts & open kitchen" },
    { src: "vid01", label: "Inside",    title: "Our sign, the grill & the bonfire" },
    { src: "vid04", label: "Kitchen",   title: "Today's fresh catch" },
    { src: "vid06", label: "Dining",    title: "Happy tables" },
    { src: "vid03", label: "Guests",    title: "Friends from far away" },
  ];
  const film = $("#heroFilm"), filmBg = $("#heroBg"), journey = $("#journey");
  let chapter = 0;

  CHAPTERS.forEach((c, i) => {
    const li = document.createElement("li");
    li.dataset.ch = i;
    li.innerHTML = `<b>${c.label}</b><small>Ch. ${i + 1}</small>`;
    li.addEventListener("click", () => startFilm(i));
    journey.appendChild(li);
  });
  const journeyItems = $$("li", journey);
  const fixedStops = journeyItems.length - CHAPTERS.length;

  function paintJourney() {
    const active = fixedStops + chapter;
    journeyItems.forEach((li, i) => { li.classList.toggle("done", i < active); li.classList.toggle("on", i === active); });
    journey.style.setProperty("--prog", `${(active / (journeyItems.length - 1)) * 100}%`);
  }
  function startFilm(i) {
    chapter = (i + CHAPTERS.length) % CHAPTERS.length;
    const c = CHAPTERS[chapter];
    film.classList.add("fade");
    setTimeout(() => {
      film.poster = filmBg.poster = `assets/video/${c.src}.jpg`;
      film.src = filmBg.src = `assets/video/${c.src}.mp4`;
      $("#filmChapter").textContent = `Chapter ${chapter + 1} of ${CHAPTERS.length}`;
      $("#filmTitle").textContent = c.title;
      paintJourney();
      Promise.all([film.play(), filmBg.play()]).catch(() => {});
      film.classList.remove("fade");
      // warm the next clip
      const nx = CHAPTERS[(chapter + 1) % CHAPTERS.length];
      const pre = document.createElement("link"); pre.rel = "prefetch"; pre.href = `assets/video/${nx.src}.mp4`; document.head.appendChild(pre);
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
  // pause the hero film when scrolled away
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

  const reelIO = new IntersectionObserver((es) => es.forEach((e) => {
    const v = e.target;
    if (e.isIntersecting) { v.preload = "auto"; v.play().catch(() => {}); } else v.pause();
  }), { threshold: 0.35 });
  $$(".reel video").forEach((v) => reelIO.observe(v));

  /* ================================================================
     GALLERY + LIGHTBOX
     ================================================================ */
  const G = [
    ["img02", "food", "Aahok Na thali"], ["img03", "guests", "Guests from abroad"], ["img29", "place", "Courtyard umbrella tables at dusk"],
    ["img17", "food", "Tandoori chicken"], ["img20", "guests", "Friends, food and laughter"], ["img30", "rooms", "Guest room"],
    ["img06", "food", "Assamese thali on banana leaf"], ["img01", "place", "Bonfire in the courtyard"], ["img05", "guests", "Family lunch"],
    ["img14", "food", "Charcoal-grilled skewers"], ["img27", "guests", "A night out at Aahok Na"], ["img33", "rooms", "Room with red rug"],
    ["img16", "food", "Momos with chutney"], ["img26", "place", "Lunch under the trees"], ["img19", "guests", "Smiles in the dining hall"],
    ["img22", "food", "Tikka platter"], ["img21", "place", "Estd. 2022"], ["img24", "guests", "Winter evening, warm hearts"],
    ["img08", "food", "Grilled mushroom"], ["img18", "guests", "Young foodie approved"], ["img32", "rooms", "Bright and clean"],
    ["img25", "food", "Rolls"], ["img04", "guests", "Welcome at the gate"], ["img23", "food", "Chef's starter"],
    ["img28", "rooms", "Sitting corner"], ["img07", "food", "Fresh salad"], ["img31", "rooms", "Room entrance"],
    ["img10", "food", "Aloo paratha with dahi"], ["img13", "food", "Kochu pitika special"], ["img09", "food", "Mahalaya special"],
    ["img34", "rooms", "Twin chairs and table"], ["img11", "food", "Fast food menu"], ["menu-card", "food", "Our menu — scan the QR"], ["banner", "place", "Local flavours, pure Assamese hospitality"],
    ["img35", "guests", "A group visit, all smiles"], ["img41", "food", "Paneer butter masala"], ["img36", "guests", "Friends around the table"],
    ["img37", "guests", "Lunch with the team"], ["img12", "food", "Fast food menu card"], ["img38", "guests", "A family meal"],
    ["img39", "guests", "Second helpings coming up"], ["img40", "guests", "See you again soon"],
  ];
  const masonry = $("#masonry");
  masonry.innerHTML = G.map(([f, cat, cap]) =>
    `<figure data-cat="${cat}" class="reveal"><img src="assets/img/${f}.jpg" alt="${cap}" loading="lazy" data-lightbox data-gallery></figure>`).join("");
  observeReveal(masonry);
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
     REVIEWS
     ================================================================ */
  const KEY = "aahokna_reviews_v1";
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const starStr = (n) => "★★★★★".split("").map((s, i) => `<span class="${i < Math.round(n) ? "" : "off"}">★</span>`).join("");
  function readLocal() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } }
  function writeLocal(list) { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch {} }
  async function loadReviews() {
    if (REVIEW_API) { try { const r = await fetch(REVIEW_API); if (r.ok) return await r.json(); } catch {} }
    return readLocal();
  }
  async function saveReview(rev) {
    if (REVIEW_API) { try { const r = await fetch(REVIEW_API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(rev) }); if (r.ok) return; } catch {} }
    writeLocal([rev, ...readLocal()]);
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
    $("#revList").innerHTML = n
      ? list.map((r) => `<article class="rev-card"><header><span class="av">${esc(r.name.trim()[0] || "?").toUpperCase()}</span><div><h4>${esc(r.name)}</h4><small>${esc(r.kind)} · ${new Date(r.date).toLocaleDateString(undefined, { month: "short", year: "numeric" })}</small></div></header><div class="stars">${starStr(r.rating)}</div><p>${esc(r.text)}</p></article>`).join("")
      : `<p class="rev-empty">Your review will appear here. Tell the next traveller what to order!</p>`;
  }
  loadReviews().then(renderReviews);
  $("#revForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.target, msg = $("#formMsg");
    const rating = Number((f.querySelector("input[name=rating]:checked") || {}).value || 0);
    const name = f.name.value.trim(), text = f.text.value.trim();
    msg.classList.add("err");
    if (!rating) return (msg.textContent = "Please choose a star rating.");
    if (name.length < 2) return (msg.textContent = "Please add your name.");
    if (text.length < 10) return (msg.textContent = "Tell us a little more (at least 10 characters).");
    await saveReview({ rating, name, kind: f.kind.value, text, date: new Date().toISOString() });
    msg.classList.remove("err");
    msg.textContent = "Thank you! Your review has been posted. ধন্যবাদ!";
    f.reset();
    renderReviews(await loadReviews());
  });

  $("#yr").textContent = new Date().getFullYear();

  /* ================================================================
     GO
     ================================================================ */
  paintJourney();
  if (!window.AahokIntro || (location.hash && location.hash !== "#home")) {
    document.body.classList.remove("is-intro");
    $("#intro").classList.add("gone");
    introDone = true; startFilm(0);
  } else playIntro();
})();
