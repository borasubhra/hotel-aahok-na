/* Hotel Aahok Na — full menu (prices in ₹).
   Item: [name, price | [p1, p2], note?, flags?]
   flags: "sig" = house signature, "veg" / "nv" to override automatic detection */
window.AAHOK_MENU = [
  { id: "thali", name: "Thali", as: "থালী", blurb: "The full Assamese spread on one plate", items: [
    ["Aahok Na Special Thali", 359, "Chef's special", "sig"],
    ["Veg Thali", 90],
    ["Egg Thali", 150],
    ["Fish Thali", [150, 190], "Salani / Local"],
    ["Chicken Thali", [190, 290], "Broiler / Local"],
    ["Duck Thali", 290],
    ["Mutton Thali", 290],
    ["Pork Thali", 190],
  ]},
  { id: "gravy", name: "Gravy", as: "আঞ্জা", blurb: "Home-style curries — Assamese and North Indian", items: [
    ["Til Chicken", [170, 320], "Half / Full", "sig"],
    ["Chicken Butter Masala", 280, "Half plate"],
    ["Assamese Chicken Curry", 150, "Half plate"],
    ["Assamese Chicken Boil", 140, "Half plate"],
    ["Local Chicken Curry", 400, "Full plate"],
    ["Duck Gravy", 400, "Full plate"],
    ["Duck Masala", 430, "Full plate"],
    ["Assamese Mutton Curry", [200, 400], "Half / Full"],
    ["Mutton Gravy", 400, "Full plate"],
    ["Fish Curry", 120, "Local fish"],
    ["Fish Masala", 140, "Local fish"],
    ["Fish Fry", [70, 100], "Salani / Local"],
    ["Assamese Style Pork Curry", 300, "Full plate"],
    ["Pork Gravy", [170, 330], "Half / Full"],
    ["Pork Boil", [150, 300], "Half / Full"],
    ["Pork Til", [170, 320], "Half / Full"],
    ["Pork (BS)", [170, 320], "Half / Full"],
  ]},
  { id: "tandoor", name: "Tandoor", as: "তন্দুৰ", blurb: "Straight off the coals", items: [
    ["Aahok Na Special Tandoor Chicken", [270, 500], "Half / Full", "sig"],
    ["Tandoor Chicken Tikka", 220, "6 pieces"],
    ["Paneer Tikka", [200, 390], "Half / Full"],
  ]},
  { id: "nvfry", name: "Non-Veg Fry", as: "ভাজি", blurb: "Dry, spicy and made for sharing", items: [
    ["Chicken Dry Fry", [170, 340], "Half / Full"],
    ["Chilli Chicken", [190, 370], "Half / Full"],
    ["Pork Dry Fry", [170, 340], "Half / Full"],
    ["Chilli Pork", [190, 370], "Half / Full"],
    ["Pork (BS)", [170, 340], "Half / Full"],
    ["Duck Dry Fry", [250, 420], "Half / Full"],
  ]},
  { id: "veg", name: "Veg", as: "নিৰামিষ", blurb: "Dals and paneer favourites", items: [
    ["Plain Dal Bati", 60],
    ["Dal Fry", 90],
    ["Dal Tadka", 80],
    ["Dal Makhni", 180],
    ["Mixed Veg", 90],
    ["Matar Paneer", 150],
    ["Palak Paneer", 180],
    ["Paneer Butter Masala", 200],
    ["Kadai Paneer", 180],
  ]},
  { id: "rice", name: "Rice & Biryani", as: "ভাত", blurb: "Fragrant rice and slow-cooked biryani", items: [
    ["Plain Rice", 70, "Full plate"],
    ["Jeera Rice", 120, "Full plate"],
    ["Chicken Hyderabadi Biryani", [140, 280], "Half / Full"],
    ["Paneer Biryani", [140, 280], "Half / Full"],
    ["Mutton Biryani", [190, 340], "Half / Full"],
  ]},
  { id: "roti", name: "Roti & Paratha", as: "ৰুটি", blurb: "From the tawa and the tandoor", items: [
    ["Plain Roti Plate", 80, "3 pieces"],
    ["Tadka Roti", 120, "3 pieces"],
    ["Tawa Roti", 15, "Per piece"],
    ["Tawa Butter Roti", 25, "Per piece"],
    ["Plain Paratha", 50],
    ["Aloo Paratha", 70],
    ["Lachha Paratha", 80],
    ["Tandoori Roti", 25],
    ["Tandoori Butter Roti", 35],
    ["Plain Naan", 70],
    ["Butter Naan", 90],
    ["Garlic Naan", 100],
    ["Cheese Garlic Naan", 120],
  ]},
  { id: "starters", name: "Starters", as: "আৰম্ভণি", blurb: "Something to nibble while you wait", items: [
    ["French Fries", 110],
    ["Chilli Baby Corn", 180],
    ["Peanut Masala", 180],
    ["American Corn", 150],
    ["Badam Fry", 90],
    ["But Fry", 70],
    ["Kaju Fry", 250],
    ["Green Salad", 70],
  ]},
  { id: "fast", name: "Fast Food", as: "ফাষ্ট ফুড", blurb: "Chowmein, rolls, momos and more", items: [
    ["Veg Chowmein", 80],
    ["Egg Chowmein", 100],
    ["Chicken Chowmein", 140],
    ["Paneer Chowmein", 130],
    ["Mix Chowmein", 180, "", "nv"],
    ["Veg Pulao", 100],
    ["Chicken Pulao", 140],
    ["Paneer Pulao", 130],
    ["Veg Roll", 80],
    ["Egg Roll", 100],
    ["Chicken Roll", 120],
    ["Paneer Roll", 130],
    ["Egg Fried Rice", 110],
    ["Paneer Fried Rice", 130],
    ["Chicken Fried Rice", 130],
    ["Chicken Pakora", [150, 250], "Half / Full"],
    ["KFC-Style Chicken Fry", 180, "6 pieces"],
    ["Chicken Lollipop", 120],
    ["Chicken Momo", 70],
    ["Fried Chicken Momo", 90],
    ["Cheese Burger", 80],
    ["Paneer Burger", 90],
    ["Chicken Burger", 90],
    ["Plain Maggi", 40],
    ["Egg Maggi", 60],
    ["Chicken Maggi", 80],
  ]},
  { id: "extra", name: "Extras", as: "অতিৰিক্ত", blurb: "Papad on the side", items: [
    ["Masala Papad", 40],
    ["Roasted Papad", 15],
    ["Fry Papad", 20],
  ]},
  { id: "drinks", name: "Drinks", as: "পানীয়", blurb: "Including our clay-pot matka chai", items: [
    ["Matka Special", 25, "Clay-pot chai", "sig"],
    ["Tea", 10],
    ["Coffee", 40],
    ["Cold Coffee", 70],
    ["Cold Drinks", null, "Ask for pricing"],
  ]},
];

/* ---------- Interactive menu board ---------- */
(() => {
  "use strict";
  const root = document.getElementById("menuBoard");
  if (!root || !window.AAHOK_MENU) return;
  const NV = /chicken|egg|mutton|fish|pork|duck|lollipop|kfc|tandoor chicken|thali/i;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const isVeg = (it) => it[3] === "veg" ? true : it[3] === "nv" ? false : !(NV.test(it[0]) && !/^veg thali$/i.test(it[0]));
  const rs = (n) => `₹${n}`;

  function priceHTML(it) {
    const [, p, note] = it;
    if (p == null) return `<span class="mp-ask">Ask us</span>`;
    if (Array.isArray(p)) {
      const labels = (note && note.includes("/")) ? note.split("/").map((s) => s.trim()) : ["", ""];
      return p.map((v, i) => `<span class="mp-var">${labels[i] ? `<small>${esc(labels[i])}</small>` : ""}${rs(v)}</span>`).join("");
    }
    return `<span class="mp-one">${rs(p)}</span>`;
  }
  function itemHTML(it) {
    const veg = isVeg(it);
    const note = it[2] && !(Array.isArray(it[1]) && it[2].includes("/")) ? `<small class="mi-note">${esc(it[2])}</small>` : "";
    return `<li class="mi${it[3] === "sig" ? " sig" : ""}" data-veg="${veg ? 1 : 0}" data-name="${esc(it[0].toLowerCase())}">
      <span class="diet ${veg ? "v" : "n"}" title="${veg ? "Vegetarian" : "Non-vegetarian"}" aria-label="${veg ? "Vegetarian" : "Non-vegetarian"}"></span>
      <span class="mi-name">${esc(it[0])}${it[3] === "sig" ? ' <em class="sig-tag">Signature</em>' : ""}${note}</span>
      <span class="mi-dots" aria-hidden="true"></span>
      <span class="mi-price">${priceHTML(it)}</span>
    </li>`;
  }

  function render(MENU) {
  if (!MENU || !MENU.length) return;
  root.innerHTML = `
    <div class="mb-tools">
      <label class="mb-search"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 2a8 8 0 0 1 6.3 12.9l5.4 5.4-1.4 1.4-5.4-5.4A8 8 0 1 1 10 2Zm0 2a6 6 0 1 0 0 12 6 6 0 0 0 0-12Z"/></svg>
        <input type="search" id="mbSearch" placeholder="Search dishes — pork, paneer, thali…" aria-label="Search the menu"></label>
      <div class="mb-diet" role="group" aria-label="Diet">
        <button class="on" data-d="all">All</button>
        <button data-d="1"><span class="diet v"></span>Veg</button>
        <button data-d="0"><span class="diet n"></span>Non-veg</button>
      </div>
    </div>
    <nav class="mb-cats" aria-label="Menu categories">
      <button data-c="all">Everything <b>${MENU.reduce((n, c) => n + c.items.length, 0)}</b></button>
      ${MENU.map((c, i) => `<button${i === 0 ? ' class="on"' : ""} data-c="${c.id}">${esc(c.name)} <b>${c.items.length}</b></button>`).join("")}
    </nav>
    <div class="mb-paper">
      <div class="mb-grid" id="mbGrid">
        ${MENU.map((c) => `<section class="mc" data-c="${c.id}">
          <header><h3>${esc(c.name)} <span class="as">${esc(c.as)}</span></h3><p>${esc(c.blurb)}</p></header>
          <ul>${c.items.map(itemHTML).join("")}</ul>
        </section>`).join("")}
      </div>
      <p class="mb-empty" id="mbEmpty" hidden>No dishes match that — try “chicken”, “dal” or “naan”.</p>
      <footer class="mb-foot">
        <span><span class="diet v"></span> Veg &nbsp; <span class="diet n"></span> Non-veg &nbsp;·&nbsp; Half / Full and Salani / Local prices shown side by side</span>
        <span>Prices in ₹ and may change · Ask our staff for today's specials</span>
      </footer>
    </div>`;

  const state = { c: MENU[0].id, d: "all", q: "" };
  const grid = root.querySelector("#mbGrid");
  function apply() {
    const q = state.q.trim().toLowerCase();
    let shown = 0;
    grid.classList.toggle("single", state.c !== "all");
    root.querySelectorAll(".mc").forEach((sec) => {
      let n = 0;
      sec.querySelectorAll(".mi").forEach((li) => {
        const ok = (state.d === "all" || li.dataset.veg === state.d) && (!q || li.dataset.name.includes(q));
        li.hidden = !ok; if (ok) n++;
      });
      const showSec = (state.c === "all" || sec.dataset.c === state.c) && n > 0;
      sec.hidden = !showSec; if (showSec) shown += n;
    });
    root.querySelector("#mbEmpty").hidden = shown > 0;
  }
  root.querySelector(".mb-cats").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    state.c = b.dataset.c;
    root.querySelectorAll(".mb-cats button").forEach((x) => x.classList.toggle("on", x === b));
    b.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
    apply();
  });
  root.querySelector(".mb-diet").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    state.d = b.dataset.d;
    root.querySelectorAll(".mb-diet button").forEach((x) => x.classList.toggle("on", x === b));
    apply();
  });
  root.querySelector("#mbSearch").addEventListener("input", (e) => {
    state.q = e.target.value;
    if (state.q && state.c !== "all") root.querySelector('.mb-cats button[data-c="all"]').click();
    else apply();
  });
  apply();
  }
  render(window.AAHOK_MENU);
  window.AahokMenu = { render };
})();
