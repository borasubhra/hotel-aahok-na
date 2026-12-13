/* Hotel Aahok Na — cinematic arrival intro
   Earth → Assam → Guwahati → (real road) → Nagaon → Kaziranga → Dergaon → Hotel Aahok Na

   Comfort rules used throughout:
   • the camera never chases or spins along the road — north stays up while driving
   • one smooth eased move per phase, followed by a short rest so the eye can settle
   • the whole route is shown faintly before it is drawn, so nothing surprises the viewer
   • imagery for every stop is fetched before the camera arrives (no tiles popping in)
   • captions fade only (no sliding / blurring) and stay up long enough to read          */
(() => {
  "use strict";

  const HOTEL = [93.9395466, 26.6916445];
  const STOPS = {
    guwahati: { at: [91.7362, 26.1445], name: "Guwahati" },
    nagaon:   { at: [92.6840, 26.3464], name: "Nagaon" },
    kaziranga:{ at: [93.4124, 26.5895], name: "Kaziranga" },   // Kohora gate, on NH-715
    dergaon:  { at: [93.9667, 26.7000], name: "Dergaon" },
  };
  const ROAD_KM = 280;               // road distance Guwahati → Aahok Na via Nagaon (OSRM)
  const ESRI = "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile";
  const SAT_MAXZOOM = 16;
  // On high-density (retina / phone) screens use one zoom level more detail so imagery stays crisp
  const HI_DPI = (window.devicePixelRatio || 1) >= 1.5;
  const TILE = HI_DPI ? 128 : 256;
  const ZB = HI_DPI ? 1 : 0;            // rural imagery beyond z16 is patchy, so we overzoom instead

  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const ease = (x) => -(Math.cos(Math.PI * x) - 1) / 2;          // easeInOutSine — softest start/stop
  const lerp = (a, b, k) => a + (b - a) * k;
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  let map = null, run = 0, onDone = null, finished = true;
  const alive = (id) => id === run && map;

  /* ---------- small helpers ---------- */
  function caption(kicker, title, meta = "") {
    const card = $("#introCard");
    card.classList.remove("show");
    caption.busy = true;
    setTimeout(() => {
      caption.busy = false;
      $("#introKicker").textContent = kicker;
      $("#introTitle").textContent = title;
      $("#introMeta").textContent = meta;
      card.classList.add("show");
    }, 280);
  }
  function step(name, progress) {
    let passed = !!name;
    $$("#introSteps li").forEach((li) => {
      const on = li.dataset.step === name;
      if (on) passed = false;
      li.classList.toggle("on", on);
      li.classList.toggle("done", passed && !on);
    });
    if (progress !== undefined) $("#introBar").style.width = `${progress * 100}%`;
  }
  function haversine(a, b) {
    const R = 6371, t = Math.PI / 180;
    const dLat = (b[1] - a[1]) * t, dLon = (b[0] - a[0]) * t;
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[1] * t) * Math.cos(b[1] * t) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }
  function animate(ms, fn, id) {
    return new Promise((resolve) => {
      const t0 = performance.now();
      const tick = (now) => {
        if (!alive(id)) return resolve();
        const p = Math.min(1, (now - t0) / ms);
        fn(p);
        p < 1 ? requestAnimationFrame(tick) : resolve();
      };
      requestAnimationFrame(tick);
    });
  }
  function fly(opts, id) {
    return new Promise((resolve) => {
      if (!alive(id)) return resolve();
      const done = () => { clearTimeout(t); resolve(); };
      const t = setTimeout(done, opts.duration + 1500);
      map.once("moveend", done);
      map.flyTo({ easing: ease, essential: true, ...opts });
    });
  }
  // wait until visible tiles are loaded (but never longer than `max`)
  function settle(id, max = 2500) {
    return new Promise((resolve) => {
      if (!alive(id) || map.areTilesLoaded()) return resolve();
      const done = () => { clearTimeout(t); resolve(); };
      const t = setTimeout(done, max);
      map.once("idle", done);
    });
  }

  /* ---------- tile warm-up: fetch imagery before the camera gets there ---------- */
  const warmed = new Set();
  function tileXY(lon, lat, z) {
    const n = 2 ** z, r = (lat * Math.PI) / 180;
    return [Math.floor(((lon + 180) / 360) * n), Math.floor(((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * n)];
  }
  function warm([w, s, e, n], zmin, zmax) {
    zmin = Math.min(zmin + ZB, SAT_MAXZOOM); zmax = Math.min(zmax + ZB, SAT_MAXZOOM);
    for (let z = zmin; z <= zmax; z++) {
      const [x0, y0] = tileXY(w, n, z), [x1, y1] = tileXY(e, s, z);
      for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) {
        const url = `${ESRI}/${z}/${y}/${x}`;
        if (warmed.has(url)) continue;
        warmed.add(url);
        const img = new Image(); img.decoding = "async"; img.src = url;
      }
    }
  }
  function warmAll(bounds) {
    warm(bounds, 5, 9);                                                           // the drive overview
    warm([HOTEL[0] - 0.12, HOTEL[1] - 0.06, HOTEL[0] + 0.12, HOTEL[1] + 0.06], 10, 12); // descent
    warm([HOTEL[0] - 0.03, HOTEL[1] - 0.015, HOTEL[0] + 0.03, HOTEL[1] + 0.02], 13, 15);
    warm([HOTEL[0] - 0.008, HOTEL[1] - 0.004, HOTEL[0] + 0.008, HOTEL[1] + 0.006], 16, 16);
  }

  /* ---------- map ---------- */
  function buildMap(center, zoom) {
    map = new maplibregl.Map({
      container: "globe",
      interactive: false,
      attributionControl: { compact: true },
      center, zoom, pitch: 0, bearing: 0, maxPitch: 70,
      fadeDuration: 300,
      canvasContextAttributes: { antialias: true },
      style: {
        version: 8,
        projection: { type: "globe" },
        sky: {
          "atmosphere-blend": ["interpolate", ["linear"], ["zoom"], 0, 1, 4, 0.9, 7, 0],
          "sky-color": "#0a1630", "horizon-color": "#6f93d6", "fog-color": "#b9cdf0",
          "sky-horizon-blend": 0.5, "horizon-fog-blend": 0.7, "fog-ground-blend": 0.4,
        },
        sources: {
          sat: { type: "raster", tileSize: TILE, maxzoom: SAT_MAXZOOM, tiles: [`${ESRI}/{z}/{y}/{x}`],
                 attribution: "Imagery © Esri, Maxar, Earthstar Geographics · Road © OpenStreetMap" },
        },
        layers: [{ id: "sat", type: "raster", source: "sat", paint: { "raster-fade-duration": 350, "raster-saturation": -0.08, "raster-contrast": -0.04 } }],
      },
    });
  }

  function addRouteLayers(route) {
    const line = (coords) => ({ type: "Feature", geometry: { type: "LineString", coordinates: coords } });
    map.addSource("ghost", { type: "geojson", data: line(route) });
    map.addSource("road", { type: "geojson", data: line([route[0], route[0]]) });
    map.addSource("car", { type: "geojson", data: { type: "Feature", geometry: { type: "Point", coordinates: route[0] } } });
    const round = { "line-cap": "round", "line-join": "round" };
    map.addLayer({ id: "ghost", type: "line", source: "ghost", layout: round,
      paint: { "line-color": "#fff6e6", "line-width": 2.6, "line-opacity": 0, "line-dasharray": [1.2, 1.8], "line-opacity-transition": { duration: 1200 } } });
    map.addLayer({ id: "road-glow", type: "line", source: "road", layout: round,
      paint: { "line-color": "#f0a04b", "line-width": 12, "line-blur": 9, "line-opacity": 0.45 } });
    map.addLayer({ id: "road", type: "line", source: "road", layout: round,
      paint: { "line-color": "#ffe1a6", "line-width": 3.5 } });
    map.addLayer({ id: "car-halo", type: "circle", source: "car",
      paint: { "circle-radius": 16, "circle-color": "#f0a04b", "circle-opacity": 0, "circle-blur": 1 } });
    map.addLayer({ id: "car", type: "circle", source: "car",
      paint: { "circle-radius": 5.5, "circle-color": "#fff8ec", "circle-stroke-color": "#e7703a", "circle-stroke-width": 2.5, "circle-opacity": 0, "circle-stroke-opacity": 0 } });
  }

  function addPins() {
    const pins = {};
    for (const [k, s] of Object.entries(STOPS)) {
      const wrap = document.createElement("div");
      wrap.innerHTML = `<div class="stop-pin"><i></i><span>${s.name}</span></div>`;
      pins[k] = wrap.firstChild;
      new maplibregl.Marker({ element: wrap, anchor: k === "dergaon" ? "left" : "bottom-left", offset: [-7, 7] }).setLngLat(s.at).addTo(map);
    }
    const wrap = document.createElement("div");
    wrap.innerHTML = `<div class="hotel-pin"><i></i><b><img src="assets/img/logo-256.png" alt="">Hotel Aahok Na <span class="as">· আহক না</span></b></div>`;
    pins.hotel = wrap.firstChild;
    new maplibregl.Marker({ element: wrap }).setLngLat(HOTEL).addTo(map);
    return pins;
  }

  /* ---------- welcome tap: browsers only allow sound after one tap, so the
     journey opens with a "Begin" button that also starts the music.  The map
     keeps loading in the background while the visitor reads the welcome.  ---------- */
  let gestureGiven = false;
  async function gate(id) {
    const music = () => window.AahokMusic;            // looked up when needed (music.js loads after this file)
    if (gestureGiven) { if (music()) music().begin(); return; }   // replay button: that click counts
    // wait (briefly) for the page's scripts to finish so we can ask whether sound is already allowed
    if (document.readyState === "loading") await new Promise((r) => document.addEventListener("DOMContentLoaded", r, { once: true }));
    const forceGate = /[?&]gate\b/.test(location.search);   // ?gate in the link always shows the Begin button (for testing)
    if (!forceGate && music() && music().tryAutoplay()) {           // this browser already allows sound
      if (window.AahokTrack) window.AahokTrack.journeyBegin();
      return;
    }
    const intro = $("#intro"), btn = $("#beginBtn");
    intro.classList.add("gate");
    btn.focus({ preventScroll: true });
    await new Promise((resolve) => {
      const go = () => {
        btn.removeEventListener("click", go);
        if (music()) music().begin();                 // start sound inside the tap itself
        resolve();
      };
      btn.addEventListener("click", go);
    });
    intro.classList.remove("gate");
  }

  /* ---------- the show (north-up on landscape screens) ---------- */
  async function play(id) {
    const route = window.AAHOK_ROUTE || [STOPS.guwahati.at, STOPS.nagaon.at, HOTEL];
    const cum = [0];
    for (let i = 1; i < route.length; i++) cum.push(cum[i - 1] + haversine(route[i - 1], route[i]));
    const k = ROAD_KM / cum[cum.length - 1];
    for (let i = 0; i < cum.length; i++) cum[i] *= k;
    const nearest = (pt) => route.reduce((b, p, i) => (haversine(p, pt) < haversine(route[b], pt) ? i : b), 0);
    const nagaonKm = cum[nearest(STOPS.nagaon.at)];
    const kazirangaKm = cum[nearest(STOPS.kaziranga.at)];
    const pointAt = (km) => {
      let lo = 0, hi = cum.length - 1;
      while (lo < hi - 1) { const m = (lo + hi) >> 1; cum[m] <= km ? (lo = m) : (hi = m); }
      const f = (km - cum[lo]) / (cum[hi] - cum[lo] || 1);
      return { i: lo, pt: [lerp(route[lo][0], route[hi][0], f), lerp(route[lo][1], route[hi][1], f)] };
    };
    const lons = route.map((p) => p[0]), lats = route.map((p) => p[1]);
    const bounds = [Math.min(...lons), Math.min(...lats), Math.max(...lons), Math.max(...lats)];
    warmAll(bounds);

    buildMap([62, 16], innerWidth < 700 ? 1.15 : 1.5);
    const loaded = new Promise((r) => map.once("load", () => r(true)));
    await gate(id);
    if (id !== run) return;
    const ok = await Promise.race([loaded, sleep(9000).then(() => false)]);
    if (!alive(id)) return;
    if (!ok) return finish(id);
    map.on("error", () => {});                 // a single missing tile must never stop the show
    addRouteLayers(route);
    const pins = addPins();
    await settle(id, 3000);
    $("#introLoading").classList.add("hide");
    $("#intro").classList.add("ready");

    // Overview framing of the whole drive, responsive to screen shape
    // On portrait screens the map is turned once (before the drive) so the road runs bottom → top.
    const portrait = innerHeight > innerWidth * 1.1;
    const ovBearing = portrait ? 66 : 0;
    const pad = portrait ? { top: 110, bottom: 280, left: 50, right: 50 } : { top: 150, bottom: 240, left: 140, right: 140 };
    const ov = map.cameraForBounds([[bounds[0], bounds[1]], [bounds[2], bounds[3]]], { padding: pad, bearing: ovBearing });
    const ovZoom = ov.zoom - (portrait ? 0.15 : 0.25), ovPitch = portrait ? 24 : 32;
    const ovCenter = [ov.center.lng ?? ov.center[0], ov.center.lat ?? ov.center[1]];

    /* 1 · Earth — a slow, quiet turn of the globe */
    step("earth", 0.02);
    caption("From anywhere on earth", "A table is waiting for you", "Hotel Aahok Na · Assam, India");
    const z0 = map.getZoom();
    await animate(2800, (p) => map.jumpTo({ center: [lerp(62, 86, ease(p)), lerp(16, 22, ease(p))], zoom: z0 + 0.35 * ease(p) }), id);

    /* 2 · One smooth descent to the whole route */
    caption("Northeast India", "Into the Brahmaputra valley", "Assam — land of tea, rivers and warm welcomes");
    await fly({ center: ovCenter, zoom: ovZoom, pitch: ovPitch, bearing: ovBearing, duration: 3800, curve: 1.3 }, id);
    if (!alive(id)) return;
    map.setPaintProperty("ghost", "line-opacity", 0.7);
    $("#intro").classList.add("pins");        // preview the whole road first
    await settle(id, 1200);

    /* 3 · Guwahati — the start */
    step("guwahati", 0.2);
    pins.guwahati.classList.add("lit");
    caption("Start", "Guwahati", `${ROAD_KM} km to Aahok Na · about 3½ hours by road`);
    map.setPaintProperty("car", "circle-opacity", 1);
    map.setPaintProperty("car", "circle-stroke-opacity", 1);
    map.setPaintProperty("car-halo", "circle-opacity", 0.55);
    await sleep(1100);

    /* 4 · The drive — the line draws itself while the camera drifts gently, north-up */
    const road = map.getSource("road"), car = map.getSource("car");
    let cam = { lng: ovCenter[0], lat: ovCenter[1] };
    const drive = (fromKm, toKm, ms, z0, z1) => animate(ms, (p) => {
      const km = lerp(fromKm, toKm, ease(p));
      const { i, pt } = pointAt(km);
      road.setData({ type: "Feature", geometry: { type: "LineString", coordinates: [...route.slice(0, i + 1), pt] } });
      car.setData({ type: "Feature", geometry: { type: "Point", coordinates: pt } });
      // camera: a soft 22 % lean toward the car, heavily damped — never a hard follow
      const tx = lerp(ovCenter[0], pt[0], 0.22), ty = lerp(ovCenter[1], pt[1], 0.22);
      cam.lng += (tx - cam.lng) * 0.05; cam.lat += (ty - cam.lat) * 0.05;
      map.jumpTo({ center: [cam.lng, cam.lat], zoom: lerp(z0, z1, ease(p)), pitch: ovPitch, bearing: ovBearing });
      $("#introBar").style.width = `${(0.2 + 0.55 * (km / ROAD_KM)) * 100}%`;
      if (!caption.busy) $("#introKicker").textContent = `${Math.round(km)} km from Guwahati`;
    }, id);

    caption("0 km from Guwahati", "Heading east on the highway", "Through paddy fields and river country");
    await drive(0, nagaonKm, 3600, ovZoom, ovZoom + 0.15);
    if (!alive(id)) return;

    step("nagaon");
    pins.nagaon.classList.add("lit");
    caption(`${Math.round(nagaonKm)} km`, "Nagaon", "A good place to stretch — halfway there");
    await sleep(450);

    caption(`${Math.round(nagaonKm)} km from Guwahati`, "Towards Kaziranga", "Tea gardens and paddy fields on both sides");
    await drive(nagaonKm, kazirangaKm, 2800, ovZoom + 0.15, ovZoom + 0.22);
    if (!alive(id)) return;

    step("kaziranga");
    pins.kaziranga.classList.add("lit");
    caption(`${Math.round(kazirangaKm)} km`, "Kaziranga National Park", "Home of the one-horned rhino — the highway runs along the park");
    await sleep(550);

    caption(`${Math.round(kazirangaKm)} km from Guwahati`, "Towards Upper Assam", "Along the park's edge, on to Dergaon");
    await drive(kazirangaKm, ROAD_KM, 2400, ovZoom + 0.22, ovZoom + 0.3);
    if (!alive(id)) return;

    step("dergaon", 0.78);
    pins.dergaon.classList.add("lit");
    caption("Almost there", "Dergaon", "Hotel Aahok Na is just before town, on the highway");
    map.setPaintProperty("car-halo", "circle-opacity", 0);
    await sleep(700);

    /* 5 · Arrival — one long, gentle descent; then a very slow quarter-turn */
    pins.hotel.classList.add("near");
    const b0 = ovBearing - 12;
    await fly({ center: HOTEL, zoom: 15.6, pitch: 52, bearing: b0, duration: 4600, curve: 1.4 }, id);
    if (!alive(id)) return;
    step("hotel", 1);
    pins.hotel.classList.add("show");
    caption(`${ROAD_KM} km from Guwahati`, "Welcome to Hotel Aahok Na", "আহক না — do come in");
    await animate(2400, (p) => map.jumpTo({ bearing: lerp(b0, b0 + 8, ease(p)), zoom: lerp(15.6, 15.75, ease(p)) }), id);
    finish(id);
  }

  /* Reduced-motion version: calm cross-fades between still frames, no flying */
  async function playStill(id) {
    const route = window.AAHOK_ROUTE;
    const lons = route.map((p) => p[0]), lats = route.map((p) => p[1]);
    buildMap([92.8, 26.45], 6.8);
    const loaded = new Promise((r) => map.once("load", () => r(true)));
    await gate(id);
    if (id !== run) return;
    const ok = await Promise.race([loaded, sleep(8000).then(() => false)]);
    if (!alive(id) || !ok) return finish(id);
    addRouteLayers(route);
    const pins = addPins();
    map.getSource("road").setData({ type: "Feature", geometry: { type: "LineString", coordinates: route } });
    map.fitBounds([[Math.min(...lons), Math.min(...lats)], [Math.max(...lons), Math.max(...lats)]], { padding: 80, duration: 0 });
    Object.values(pins).forEach((p) => p.classList.add("lit"));
    $("#intro").classList.add("pins");
    await settle(id, 4000);
    $("#introLoading").classList.add("hide");
    $("#intro").classList.add("ready");
    step("dergaon", 0.7);
    caption("The road from Guwahati", "Guwahati → Nagaon → Kaziranga → Dergaon", `${ROAD_KM} km · about 3½ hours`);
    await sleep(3800);
    if (!alive(id)) return;
    $("#globe").classList.add("dip");
    await sleep(700);
    map.jumpTo({ center: HOTEL, zoom: 15.6, pitch: 0 });
    pins.hotel.classList.add("show");
    await settle(id, 3000);
    $("#globe").classList.remove("dip");
    step("hotel", 1);
    caption("Welcome", "Hotel Aahok Na", "আহক না — do come in");
    await sleep(3200);
    finish(id);
  }

  /* ---------- lifecycle ---------- */
  function reset() {
    if (map) { map.remove(); map = null; }
    $("#globe").innerHTML = "";
    $("#globe").classList.remove("dip");
    $("#intro").classList.remove("ready", "gone", "pins", "gate");
    $("#introLoading").classList.remove("hide");
    $("#introCard").classList.remove("show");
    $("#introBar").style.width = "0%";
    step("");
  }
  function finish(id) {
    if (id !== undefined && id !== run) return;
    if (finished) return;
    finished = true;
    run++;
    $("#intro").classList.add("gone");
    $("#intro").classList.remove("gate");
    document.body.classList.remove("is-intro");
    if (window.AahokMusic) window.AahokMusic.endJourney();     // music fades out as we arrive
    if (id !== undefined && window.AahokTrack) window.AahokTrack.journeyComplete();   // reached the hotel (not skipped)
    if (onDone) onDone();
    setTimeout(() => { if (finished && map) { map.remove(); map = null; } }, 1800);
  }
  function start(cb, opts = {}) {
    onDone = cb;
    gestureGiven = !!opts.gesture;
    reset();
    finished = false;
    const id = ++run;
    document.body.classList.add("is-intro");
    if (!window.maplibregl) return finish(id);
    try { (reduceMotion ? playStill : play)(id).catch(() => finish(id)); }
    catch (e) { finish(id); }
  }

  $("#skipIntro").addEventListener("click", () => finish());
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !finished) finish(); });

  window.AahokIntro = { start, skip: () => finish(), get done() { return finished; } };
})();
