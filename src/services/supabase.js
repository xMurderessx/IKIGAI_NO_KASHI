import { createClient } from '@supabase/supabase-js';
const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
export const supabase = url && key ? createClient(url, key) : null;
export function requireSupabase() {
  if (!supabase) throw new Error('Conecta Supabase para utilizar cuentas reales. Consulta README.md.');
  return supabase;
}
export const auth = {
  register: (email, password, name) => requireSupabase().auth.signUp({email, password, options: {data: {name}}}),
  login: (email, password) => requireSupabase().auth.signInWithPassword({email, password}),
  logout: () => requireSupabase().auth.signOut(),
  recover: email => requireSupabase().auth.resetPasswordForEmail(email, {redirectTo: location.href.split('#')[0] + '#password'}),
};
