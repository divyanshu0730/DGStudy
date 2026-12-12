import { createClient } from "@supabase/supabase-js";

// Bina cookies ka client. Sirf public data padhne ke liye.
// Guests pehle bhi anon key se hi data padhte the, to RLS wahi rahegi.
export const publicSupabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  { auth: { persistSession: false, autoRefreshToken: false } }
);