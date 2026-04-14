import { createClient } from '@supabase/supabase-client';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Se as variáveis não existirem, o cliente não será criado, 
// o que é o comportamento esperado por segurança.
export const supabase = createClient(supabaseUrl, supabaseAnonKey);
