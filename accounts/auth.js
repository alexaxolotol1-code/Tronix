import {SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY} from '../core/config.js';
let clientPromise=null;
export function supabase(){if(!clientPromise)clientPromise=import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm').then(m=>m.createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY));return clientPromise}
export async function signUp(email,password){const s=await supabase();return s.auth.signUp({email,password,options:{emailRedirectTo:'https://alexaxolotol1-code.github.io/Tronix/'}})}
export async function signIn(email,password){const s=await supabase();return s.auth.signInWithPassword({email,password})}
export async function resetPassword(email){const s=await supabase();return s.auth.resetPasswordForEmail(email,{redirectTo:'https://alexaxolotol1-code.github.io/Tronix/'})}
export async function signOut(){const s=await supabase();return s.auth.signOut()}
export async function session(){const s=await supabase();return s.auth.getSession()}
