import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://fake-project.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'fake-key';

// Fallback para evitar tela preta na Vercel caso variáveis de ambiente não estejam configuradas
export const supabase = createClient(supabaseUrl, supabaseAnonKey);
