import { createClient } from "@supabase/supabase-js";

const supabaseUrl = (
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  "https://buxytqdhwzkjshqmssvv.supabase.co"
).trim();
const supabaseKey = (
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "sb_publishable_4KfEwhAC4gU0ElyTreGMcg_UmFlwECm"
).trim();

export const supabase = createClient(supabaseUrl, supabaseKey);
