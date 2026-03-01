import { createClient } from "@supabase/supabase-js";
import { config } from "./config.js";

if (!config.supabaseUrl || !config.supabaseServiceRoleKey) {
  console.warn("Supabase credentials are missing. API calls touching DB will fail until configured.");
}

export const supabase = createClient(config.supabaseUrl, config.supabaseServiceRoleKey, {
  auth: { persistSession: false }
});
