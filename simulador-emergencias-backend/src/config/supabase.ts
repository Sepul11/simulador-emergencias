import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export function getSupabaseConfig() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("El servidor no tiene configuradas las variables SUPABASE_URL y SUPABASE_PUBLISHABLE_KEY.");
  return { url, key };
}

export function createUserSupabaseClient(accessToken: string): SupabaseClient {
  const { url, key } = getSupabaseConfig();
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { headers: { Authorization: `Bearer ${accessToken}` } },
  });
}

export function verifySupabaseConfiguration() {
  const { url, key } = getSupabaseConfig();
  const parsed = new URL(url);
  if (process.env.NODE_ENV === "production" && parsed.protocol !== "https:") throw new Error("SUPABASE_URL debe usar HTTPS en producción.");
  if (process.env.NODE_ENV !== "production" && parsed.protocol !== "https:" && parsed.hostname !== "localhost") throw new Error("SUPABASE_URL debe usar HTTPS fuera del entorno local.");
  let jwtRole = "";
  try { jwtRole = JSON.parse(Buffer.from(key.split(".")[1] ?? "", "base64url").toString("utf8")).role ?? ""; } catch { /* publishable keys need not be JWTs */ }
  if (/service[_-]?role/i.test(key) || jwtRole === "service_role") throw new Error("SUPABASE_PUBLISHABLE_KEY debe ser una clave publicable, nunca una service role key.");
  return { url: parsed.origin };
}

export async function checkSupabaseConnectivity() {
  try {
    const { url, key } = getSupabaseConfig();
    const response = await fetch(`${url.replace(/\/$/, "")}/rest/v1/`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(4000),
    });
    return response.ok;
  } catch { return false; }
}
