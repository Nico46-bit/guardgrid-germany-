import { createClient } from "@supabase/supabase-js";

declare global {
  interface ImportMetaEnv {
    readonly VITE_SUPABASE_URL?: string;
    readonly VITE_SUPABASE_ANON_KEY?: string;
  }
}

const supabaseUrl = (
  import.meta.env.VITE_SUPABASE_URL ||
  "https://buxytqdhwzkjshqmssvv.supabase.co"
).trim();
const supabaseKey = (
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJ1eHl0cWRod3pranNocW1zc3Z2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTg0NzU3ODUsImV4cCI6MjExNDA1MTc4NX0.jvkpOjB8wWAzb905dBPKOjm0bTMYsTWUuHe1KPFoFT0"
).trim();

export const supabase = createClient(supabaseUrl, supabaseKey);
