/* Owner backend connection (Supabase).
   Leave both values empty and the site runs on its built-in content.
   After setting up Supabase (see backend/OWNER-SETUP.md), paste the two values
   from Supabase → Project Settings → API. The "anon public" key is meant to be
   public — the database rules decide what visitors may read or write.         */
window.AAHOK_CONFIG = {
  supabaseUrl: "",
  supabaseAnonKey: "",
  bucket: "media",
};
