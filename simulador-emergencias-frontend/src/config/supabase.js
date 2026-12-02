import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Faltan VITE_SUPABASE_URL o VITE_SUPABASE_ANON_KEY. Configúralas en el entorno del frontend.')
}

let parsedSupabaseUrl
try { parsedSupabaseUrl = new URL(supabaseUrl) }
catch { throw new Error('VITE_SUPABASE_URL debe ser una URL válida.') }
if (import.meta.env.PROD && parsedSupabaseUrl.protocol !== 'https:') {
  throw new Error('VITE_SUPABASE_URL debe usar HTTPS en producción.')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
})
