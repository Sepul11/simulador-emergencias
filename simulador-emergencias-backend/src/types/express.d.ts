import type { SupabaseClient, User } from "@supabase/supabase-js";

declare global {
  namespace Express {
    interface Request {
      authUser?: User;
      db?: SupabaseClient;
      profile?: { id: string; email: string; role: "administrator" | "facilitator"; status: "pending" | "active" | "disabled"; display_name: string | null };
    }
  }
}

export {};
