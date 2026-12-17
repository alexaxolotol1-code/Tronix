import {SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY} from './config.js';let client;
export async function auth(){if(!SUPABASE_URL||!SUPABASE_PUBLISHABLE_KEY)return null;if(!client){const lib=await import('https://esm.sh/@supabase/supabase-js@2');client=lib.createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY)}return client}
