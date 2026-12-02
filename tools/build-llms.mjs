// Builds llms.txt (the summary AI assistants read) from the owner's live admin data:
// contact details, opening hours and the full current menu with prices.
// Runs every morning via .github/workflows/llms.yml — or by hand: node tools/build-llms.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const cfg = readFileSync(join(root, "assets/config.js"), "utf8");
const url = cfg.match(/supabaseUrl:\s*"([^"]+)"/)?.[1];
const key = cfg.match(/supabaseAnonKey:\s*"([^"]+)"/)?.[1];
if (!url || !key) { console.error("Backend not configured in assets/config.js"); process.exit(1); }

const get = async (path) => {
  const r = await fetch(`${url.replace(/\/$/, "")}/rest/v1/${path}`, { headers: { apikey: key, Authorization: `Bearer ${key}` } });
  if (!r.ok) throw new Error(`${path}: HTTP ${r.status}`);
  return r.json();
};

const [settingsRows, cats, items] = await Promise.all([
  get("site_settings?select=key,value"),
  get("menu_categories?select=id,name,sort&order=sort.asc"),
  get("menu_items?select=category_id,name,price1,price2,note,signature,sort,id&available=eq.true&order=sort.asc,id.asc"),
]);
const S = Object.fromEntries(settingsRows.map((r) => [r.key, (r.value || "").trim()]));
if (!cats.length || !items.length) { console.error("Menu came back empty — keeping the existing llms.txt"); process.exit(1); }

const site = "https://hotelahokna.com";
const rs = (n) => `₹${n}`;
const price = (i) => {
  if (i.price1 == null) return i.note || "ask for price";
  if (i.price2 != null) {
    const labels = (i.note || "").includes("/") ? i.note.split("/").map((s) => s.trim()) : ["", ""];
    return `${labels[0] ? labels[0] + " " : ""}${rs(i.price1)} / ${labels[1] ? labels[1] + " " : ""}${rs(i.price2)}`;
  }
  return `${rs(i.price1)}${i.note ? ` (${i.note})` : ""}`;
};
const phone = S.phone, wa = (S.whatsapp || "").replace(/\D/g, "");
const waLink = wa ? `https://wa.me/${wa.length === 10 ? "91" + wa : wa}` : "";
const allPrices = items.flatMap((i) => [i.price1, i.price2]).filter((n) => typeof n === "number" && n > 0);
const lo = Math.min(...allPrices), hi = Math.max(...allPrices);
const signature = items.filter((i) => i.signature);
const today = new Date().toISOString().slice(0, 10);

const lines = [
  "# Hotel Aahok Na (হোটেল আহক না)",
  "",
  "> Roadside restaurant and hotel on the highway just before Dergaon, Golaghat district, Assam, India. Established 2022. Serves Assamese thalis, home-style curries (duck, pork, mutton, fish, chicken), tandoor and fast food, with courtyard and bonfire seating and simple guest rooms for highway travellers. \"Aahok na\" means \"do come in\" in Assamese. Motto: Good Food… Good Mood.",
  "",
  "## Contact and opening hours",
  "",
  phone ? `- Phone: ${phone}${/^\d{10}$/.test(phone) ? ` (+91 ${phone})` : ""}` : null,
  wa ? `- WhatsApp: ${S.whatsapp} — ${waLink}` : null,
  S.hours ? `- Opening hours: ${S.hours}` : null,
  S.announcement ? `- Current announcement: ${S.announcement}` : null,
  `- Website: ${site}/`,
  "- Directions: https://www.google.com/maps/dir/?api=1&destination=26.6916445,93.9395466",
  S.instagram ? `- Instagram: ${S.instagram}` : null,
  S.facebook ? `- Facebook: ${S.facebook}` : null,
  "",
  "## Key facts",
  "",
  "- Name: Hotel Aahok Na (also written Hotel Ahok Na; Assamese: হোটেল আহক না)",
  "- Type: Restaurant with guest rooms (Assamese and North Indian food)",
  "- Established: 2022",
  "- Location: On the highway about 3 km before Dergaon town, Assam, India (coordinates 26.6916445, 93.9395466)",
  "- Distance: about 280 km / 3½ hours by road from Guwahati via Nagaon (about 156 km / 2 hours from Nagaon)",
  "- Seating: indoor dining hall, open courtyard, bonfire area in the evenings",
  "- Rooms: clean, simple rooms with fresh linen and a sitting corner, for travellers on the Guwahati – Jorhat route",
  `- Prices: Indian rupees; dishes from ${rs(lo)} to ${rs(hi)}, many in half / full portions`,
  signature.length ? `- Signature dishes: ${signature.map((i) => `${i.name} — ${price(i)}`).join("; ")}` : null,
  "",
  `## Full menu (current prices, updated ${today})`,
  "",
  ...cats.flatMap((c) => {
    const list = items.filter((i) => i.category_id === c.id);
    if (!list.length) return [];
    return [`### ${c.name}`, "", ...list.map((i) => `- ${i.name}: ${price(i)}`), ""];
  }),
  "## Pages",
  "",
  `- [Home and arrival film](${site}/): the journey from Guwahati to the hotel, and videos of the entrance, courtyard, kitchen and dining`,
  `- [Our story](${site}/#story): about the hotel`,
  `- [Full menu with prices](${site}/#full-menu): every dish, searchable, with veg / non-veg filter`,
  `- [Rooms](${site}/#stay): stay the night`,
  `- [Gallery](${site}/#gallery): food, the place, rooms and happy guests`,
  `- [Guest reviews](${site}/#reviews): published guest reviews and replies from the hotel`,
  `- [How to reach us](${site}/#visit): directions, map and contact`,
  S.digital_menu_url ? `- [Digital menu (QR)](${S.digital_menu_url}): the menu guests scan at the table` : null,
  "",
].filter((l) => l !== null);

writeFileSync(join(root, "llms.txt"), lines.join("\n"));
console.log(`llms.txt written: ${items.length} dishes in ${cats.length} categories; phone=${phone ? "yes" : "no"}, hours=${S.hours ? "yes" : "no"}`);
