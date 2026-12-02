import "server-only";

import { createClient } from "@supabase/supabase-js";
import type { StudioStore } from "./types";

type Database = {
  public: {
    Tables: {
      studio_app_state: {
        Row: {
          id: string;
          payload: StudioStore;
          version: number;
          updated_at: string;
        };
        Insert: {
          id: string;
          payload: StudioStore;
          version?: number;
          updated_at?: string;
        };
        Update: {
          id?: string;
          payload?: StudioStore;
          version?: number;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      compare_and_swap_studio_state: {
        Args: { p_expected_version: number; p_payload: StudioStore };
        Returns: number;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

let client: ReturnType<typeof createClient<Database>> | undefined;

export function isSupabaseConfigured() {
  return Boolean(process.env.SUPABASE_URL && getServerKey());
}

function getServerKey() {
  return process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
}

export function getSupabaseAdmin() {
  const url = process.env.SUPABASE_URL;
  const serverKey = getServerKey();
  if (!url || !serverKey) {
    throw new Error("Supabase is not configured. Set SUPABASE_URL and SUPABASE_SECRET_KEY.");
  }

  client ??= createClient<Database>(url, serverKey, {
    auth: {
      autoRefreshToken: false,
      detectSessionInUrl: false,
      persistSession: false,
    },
  });
  return client;
}
