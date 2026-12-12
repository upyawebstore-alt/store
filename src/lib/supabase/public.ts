import { createClient } from "@supabase/supabase-js";

// Cliente anónimo, sem cookies: o catálogo é público e pode ser servido em cache.
export function createPublicClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false } },
  );
}
