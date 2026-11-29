/* Hotel Aahok Na — loads the owner's live content from Supabase (if configured).
   Everything degrades gracefully: on any error the built-in content stays.   */
(() => {
  "use strict";
  const C = window.AAHOK_CONFIG || {};
  if (!C.supabaseUrl || !C.supabaseAnonKey || !window.AahokSite) return;

  const base = C.supabaseUrl.replace(/\/$/, "") + "/rest/v1/";
  const headers = { apikey: C.supabaseAnonKey, Authorization: `Bearer ${C.supabaseAnonKey}` };
  const get = (path) => fetch(base + path, { headers }).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); });

  // Reviews API used by app.js
  window.AahokDB = {
    approvedReviews: () => get("reviews?select=name,kind,rating,text,reply,created_at&status=eq.approved&order=created_at.desc&limit=200"),
    submitReview: (rev) => fetch(base + "reviews", {
      method: "POST",
      headers: { ...headers, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify({ name: rev.name.slice(0, 40), kind: rev.kind.slice(0, 40), rating: rev.rating, text: rev.text.slice(0, 600) }),
    }).then((r) => { if (!r.ok) throw new Error(r.status); }),
  };
  window.AahokSite.refreshReviews();

  const S = window.AahokSite;
  Promise.allSettled([
    get("site_settings?select=key,value"),
    get("media?select=collection,slot,sort,url,poster,title,subtitle,category&order=sort.asc,id.asc"),
    get("menu_categories?select=id,name,as_name,blurb,sort&order=sort.asc"),
    get("menu_items?select=category_id,name,price1,price2,note,diet,signature,available,sort&available=eq.true&order=sort.asc,id.asc"),
  ]).then(([set, media, cats, items]) => {
    if (set.status === "fulfilled" && set.value.length) {
      S.applySettings(Object.fromEntries(set.value.map((r) => [r.key, r.value ?? ""])));
    }
    if (media.status === "fulfilled" && media.value.length) {
      const by = (c) => media.value.filter((m) => m.collection === c && m.url);
      const hero = by("hero"); if (hero.length) S.setChapters(hero);
      const dishes = by("dishes"); if (dishes.length) S.renderDishes(dishes);
      const reels = by("reels"); if (reels.length) S.renderReels(reels);
      const gallery = by("gallery"); if (gallery.length) S.renderGallery(gallery);
      S.setSlots(Object.fromEntries(by("slot").map((m) => [m.slot, m])));
    }
    if (cats.status === "fulfilled" && items.status === "fulfilled" && cats.value.length && window.AahokMenu) {
      const menu = cats.value.map((c) => ({
        id: c.id, name: c.name, as: c.as_name || "", blurb: c.blurb || "",
        items: items.value.filter((i) => i.category_id === c.id).map((i) => [
          i.name,
          i.price1 == null ? null : (i.price2 != null ? [i.price1, i.price2] : i.price1),
          i.note || "",
          i.signature ? "sig" : (i.diet === "veg" || i.diet === "nv" ? i.diet : ""),
        ]),
      })).filter((c) => c.items.length);
      if (menu.length) window.AahokMenu.render(menu);
    }
  });
})();
