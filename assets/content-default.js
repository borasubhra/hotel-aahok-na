/* Built-in content for Hotel Aahok Na.
   The site shows this when the owner backend is not connected (or not reachable).
   The same data seeds the database the first time the backend is set up.       */
window.AAHOK_DEFAULT = {
  settings: {
    announcement: "",
    hero_eyebrow: "Estd. 2022 · On the highway near Dergaon, Assam",
    hero_lede: "“Do come in.” Two words every Assamese home says at the door — and the promise we keep at every table, every plate, every bonfire night.",
    story_p1: "Hotel Aahok Na sits on the highway just before Dergaon — about three and a half hours from Guwahati, past Nagaon, where the road opens into the green heart of Upper Assam. Bamboo, thatch and warm lights mark the gate; a bonfire crackles in the courtyard; and inside, the kitchen is busy with thalis, tandoor and the day's fresh catch.",
    story_p2: "Travellers stop for a meal and stay for the conversation. Families come for weekend lunches. Friends from across the world have found their way here — and left with full plates and fuller hearts.",
    stay_text: "Bright, freshly-painted rooms with clean linen, a sitting corner and a warm meal just steps away. Perfect for travellers on the Guwahati – Jorhat stretch who would rather arrive rested.",
    visit_text: "Coming from Guwahati, take the highway east through Nagaon. About 280 km and roughly three and a half hours later, look for the bamboo gate and the glowing yellow sign just before you reach Dergaon.",
    phone: "",
    whatsapp: "",
    hours: "",
    instagram: "https://www.instagram.com/hotelaahokna",
    facebook: "https://www.facebook.com/hotelaahokna",
    digital_menu_url: "https://hotelaahokna.netlify.app/",
  },

  // Home-page film, played in this order
  hero: [
    { url: "assets/video/vid02.mp4", poster: "assets/video/vid02.jpg", subtitle: "Arrival",   title: "Off the highway, to our gate" },
    { url: "assets/video/vid05.mp4", poster: "assets/video/vid05.jpg", subtitle: "Courtyard", title: "Lantern-lit huts & open kitchen" },
    { url: "assets/video/vid01.mp4", poster: "assets/video/vid01.jpg", subtitle: "Inside",    title: "Our sign, the grill & the bonfire" },
    { url: "assets/video/vid04.mp4", poster: "assets/video/vid04.jpg", subtitle: "Kitchen",   title: "Today's fresh catch" },
    { url: "assets/video/vid06.mp4", poster: "assets/video/vid06.jpg", subtitle: "Dining",    title: "Happy tables" },
    { url: "assets/video/vid03.mp4", poster: "assets/video/vid03.jpg", subtitle: "Guests",    title: "Friends from far away" },
  ],

  // "Signature plates" slider
  dishes: [
    { url: "assets/img/img02.jpg", title: "Aahok Na Thali", subtitle: "Dal · bhaji · papad · chutney" },
    { url: "assets/img/img06.jpg", title: "Banana-leaf Thali", subtitle: "Traditional Assamese spread" },
    { url: "assets/img/img17.jpg", title: "Tandoori Chicken", subtitle: "Off the coals, with mint chutney" },
    { url: "assets/img/img14.jpg", title: "Seekh & Tikka Skewers", subtitle: "Charcoal grilled" },
    { url: "assets/img/img16.jpg", title: "Momos", subtitle: "Steamed, with fiery chutney" },
    { url: "assets/img/img22.jpg", title: "Tikka Platter", subtitle: "With pickled onions" },
    { url: "assets/img/img25.jpg", title: "Rolls", subtitle: "Wrapped and ready for the road" },
    { url: "assets/img/img08.jpg", title: "Grilled Mushroom", subtitle: "Smoky, herby, vegetarian" },
    { url: "assets/img/img23.jpg", title: "Chef's Starter", subtitle: "Crisp and plated to share" },
    { url: "assets/img/img07.jpg", title: "Fresh Salad", subtitle: "Cucumber · onion · lime · chilli" },
  ],

  // "Moments, as they happen" video clips
  reels: [
    { url: "assets/video/vid04.mp4", poster: "assets/video/vid04.jpg", title: "Fresh from the river" },
    { url: "assets/video/vid06.mp4", poster: "assets/video/vid06.jpg", title: "Full tables, full hearts" },
    { url: "assets/video/vid03.mp4", poster: "assets/video/vid03.jpg", title: "Friends from far away" },
    { url: "assets/video/vid01.mp4", poster: "assets/video/vid01.jpg", title: "Kitchen, courtyard & fire" },
  ],

  // Single photos in fixed places on the page
  slots: {
    story_1: { url: "assets/img/img29.jpg", title: "Our story — large photo" },
    story_2: { url: "assets/img/img01.jpg", title: "Our story — second photo" },
    story_3: { url: "assets/img/img06.jpg", title: "Our story — small round photo" },
    exp_1: { url: "assets/img/img06.jpg", title: "Experience card 1 — Assamese Thali" },
    exp_2: { url: "assets/img/img14.jpg", title: "Experience card 2 — Tandoor & Kebabs" },
    exp_3: { url: "assets/img/img01.jpg", title: "Experience card 3 — Bonfire Evenings" },
    exp_4: { url: "assets/img/img32.jpg", title: "Experience card 4 — Rest & Stay" },
    menu_card: { url: "assets/img/menu-card.jpg", title: "Menu QR card" },
    poster_1: { url: "assets/img/img09.jpg", title: "Specials board — poster 1" },
    poster_2: { url: "assets/img/img10.jpg", title: "Specials board — poster 2" },
    poster_3: { url: "assets/img/img13.jpg", title: "Specials board — poster 3" },
    poster_4: { url: "assets/img/img41.jpg", title: "Specials board — poster 4" },
    room_1: { url: "assets/img/img30.jpg", title: "Rooms — large photo" },
    room_2: { url: "assets/img/img33.jpg", title: "Rooms — photo 2" },
    room_3: { url: "assets/img/img34.jpg", title: "Rooms — photo 3" },
    room_4: { url: "assets/img/img31.jpg", title: "Rooms — photo 4" },
    banner: { url: "assets/img/banner.jpg", title: "Welcome banner" },
  },

  gallery: [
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
  ].map(([f, category, title]) => ({ url: `assets/img/${f}.jpg`, category, title })),
};
