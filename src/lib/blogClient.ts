import { createClient } from "@supabase/supabase-js";
import { createBlogClient, SupabaseDatabaseAdapter } from "@zwantum/blog/core";
import { SupabaseStorageAdapter } from "@zwantum/blog/storage";

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder.supabase.co";
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "placeholder-anon-key";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export const blogClient = createBlogClient({
  db: new SupabaseDatabaseAdapter(
    supabase as unknown as ConstructorParameters<typeof SupabaseDatabaseAdapter>[0]
  ),
  storage: new SupabaseStorageAdapter(
    supabase as unknown as ConstructorParameters<typeof SupabaseStorageAdapter>[0],
    { defaultBucket: "media" }
  ),
});
