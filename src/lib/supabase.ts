import { createClient } from "@supabase/supabase-js";
import { SUPABASE_KEY } from "@env";

const supabaseUrl = "https://zirjpwtpcypzfsyxxffv.supabase.co";
const supabaseAnonkey = SUPABASE_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonkey as string);
