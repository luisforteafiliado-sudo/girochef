
import { supabase } from '../supabaseClient';

export const dbVerification = {
  async checkConnection() {
    try {
      const { data, error } = await supabase.from('companies').select('count', { count: 'exact', head: true });
      if (error) {
        console.error("Erro ao conectar ao Supabase:", error);
        return { success: false, message: error.message };
      }
      return { success: true, message: "Conexão com Supabase estabelecida com sucesso!" };
    } catch (err: any) {
      console.error("Erro inesperado ao verificar banco de dados:", err);
      return { success: false, message: err.message };
    }
  }
};
