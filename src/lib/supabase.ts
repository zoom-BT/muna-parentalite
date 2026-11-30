import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Client navigateur (clé publique « anon » uniquement ; la sécurité repose sur
// les règles RLS de supabase/schema.sql). Sans les variables d'environnement,
// les comptes sont désactivés et Muna fonctionne en mode invité, comme avant.
const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const CLE = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const comptesActifs = Boolean(URL && CLE);

let client: SupabaseClient | null = null;

export function supabase(): SupabaseClient | null {
  if (!comptesActifs || typeof window === "undefined") return null;
  if (!client) {
    client = createClient(URL!, CLE!, {
      auth: { persistSession: true, autoRefreshToken: true, storageKey: "muna:session" },
    });
  }
  return client;
}
