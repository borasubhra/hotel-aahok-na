/* Owner backend connection (Supabase).
   Leave both values empty and the site runs on its built-in content.
   After setting up Supabase (see backend/OWNER-SETUP.md), paste the two values
   from Supabase → Project Settings → API. The "anon public" key is meant to be
   public — the database rules decide what visitors may read or write.         */
window.AAHOK_CONFIG = {
  supabaseUrl: "https://csghnaqxjwmkgbtmpyxm.supabase.co",
  supabaseAnonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNzZ2huYXF4andta2didG1weXhtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU5NDc5MzAsImV4cCI6MjExMTUyMzkzMH0.TQ_jc6lCXyGUcCoJAUlZD9FPRfGuxLYQKnUnr5cG-wM",
  bucket: "media",
};
