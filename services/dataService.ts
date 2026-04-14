import { Transaction, ManualShoppingList, ManualShoppingItem, Company } from '../types';
import { supabase } from '../supabaseClient';

// Utilitário para lidar com o LocalStorage (Fallback)
const storage = {
  get: <T>(key: string, defaultValue: T): T => {
    const data = localStorage.getItem(`girochef_db_${key}`);
    return data ? JSON.parse(data) : defaultValue;
  },
  set: (key: string, value: any) => {
    localStorage.setItem(`girochef_db_${key}`, JSON.stringify(value));
  }
};

export const dataService = {
  async getMyCompanies(): Promise<Company[]> {
    try {
      const { data: authData } = await supabase.auth.getUser();
      if (authData.user) {
        // Busca o perfil para ver se tem empresa vinculada
        const { data: profile } = await supabase.from('profiles')
          .select('company_id')
          .eq('id', authData.user.id)
          .single();

        if (profile?.company_id) {
          const { data: company } = await supabase.from('companies')
            .select('*')
            .eq('id', profile.company_id)
            .single();
          if (company) return [company as Company];
        }
      }

      // Fallback: Busca via RLS (caso o usuário tenha acesso a múltiplas empresas)
      const { data, error } = await supabase.from('companies').select('*');
      if (error) throw error;
      if (data && data.length > 0) return data as Company[];
    } catch (err) {
      console.warn("Supabase error fetching companies:", err);
    }
    return storage.get('companies', []);
  },

  async getTransactions(companyId: string): Promise<Transaction[]> {
    try {
      const { data, error } = await supabase
        .from('transactions')
        .select('*')
        .eq('company_id', companyId)
        .order('date', { ascending: false });
      if (error) throw error;
      if (data) return data as Transaction[];
    } catch (err) {
      console.warn("Supabase error, falling back to local storage:", err);
    }
    const all = storage.get<Record<string, Transaction[]>>('transactions', {});
    return all[companyId] || [];
  },

  async getShoppingLists(companyId: string): Promise<ManualShoppingList[]> {
    try {
      const { data, error } = await supabase
        .from('shopping_lists')
        .select('*')
        .eq('company_id', companyId)
        .order('date', { ascending: false });
      if (error) throw error;
      if (data) return data as ManualShoppingList[];
    } catch (err) {
      console.warn("Supabase error, falling back to local storage:", err);
    }
    const all = storage.get<Record<string, ManualShoppingList[]>>('shopping_lists', {});
    return all[companyId] || [];
  },

  // Cadastro de Usuário via Supabase Auth
  async signUpUser(email: string, pass: string, chefName: string, deliveryName: string) {
    console.log("LOG: Realizando cadastro no Supabase Auth...");
    
    // 1. Cadastro no Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password: pass,
      options: {
        emailRedirectTo: window.location.origin
      }
    });

    if (authError) throw authError;

    if (authData.user) {
      // 2. Criar a empresa inicial para o novo usuário com 7 dias de trial
      const trialEndDate = new Date();
      trialEndDate.setDate(trialEndDate.getDate() + 7);

      const { data: companyData, error: companyError } = await supabase.from('companies').insert([
        { 
          name: deliveryName, 
          category: 'Delivery Gastronômico', 
          logo: `https://picsum.photos/seed/${deliveryName.replace(/\s+/g, '')}/200`,
          plan_status: 'trial',
          trial_end_date: trialEndDate.toISOString()
        }
      ]).select().single();

      if (companyError) {
        console.warn("Erro ao criar empresa inicial:", companyError.message);
      }

      if (companyData) {
        // 3. Vincular a empresa ao perfil do usuário
        // O perfil já deve ter sido criado pelo trigger handle_new_user no banco
        const { error: profileError } = await supabase.from('profiles')
          .update({ 
            company_id: companyData.id,
            chef_name: chefName 
          })
          .eq('id', authData.user.id);
        
        if (profileError) {
          console.warn("Erro ao vincular empresa ao perfil:", profileError.message);
        }
      }
      
      return { id: authData.user.id, email: authData.user.email };
    }
    
    return null;
  },

  async signInUser(email: string, pass: string) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password: pass,
    });

    if (error) throw error;
    return data.user;
  },

  async getProfile(email: string) {
    try {
      const { data, error } = await supabase.from('profiles').select('*').eq('email', email).single();
      if (!error && data) return data;
    } catch (err) {
      console.warn("Supabase profile fetch failed:", err);
    }
    const profiles = storage.get<any[]>('profiles', []);
    return profiles.find(p => p.email === email) || null;
  },

  async saveCashClosure(companyId: string, sales: number, expenses: number, description: string) {
    const newRecords: Transaction[] = [];
    const date = new Date().toISOString().split('T')[0];

    if (sales > 0) {
      newRecords.push({
        id: Math.random().toString(36).substr(2, 9),
        date,
        type: 'Entrada',
        category: 'Vendas',
        amount: sales,
        description: `Fechamento: ${description}`,
        company_id: companyId // Adicionado para Supabase
      } as any);
    }
    if (expenses > 0) {
      newRecords.push({
        id: Math.random().toString(36).substr(2, 9),
        date,
        type: 'Saída',
        category: 'Despesas Gerais',
        amount: expenses,
        description: `Despesas Fechamento: ${description}`,
        company_id: companyId // Adicionado para Supabase
      } as any);
    }

    try {
      const { error } = await supabase.from('transactions').insert(newRecords);
      if (!error) return newRecords;
    } catch (err) {
      console.warn("Supabase save failed, using local storage:", err);
    }

    // Fallback Local
    const allTxs = storage.get<Record<string, Transaction[]>>('transactions', {});
    if (!allTxs[companyId]) allTxs[companyId] = [];
    allTxs[companyId] = [...newRecords, ...allTxs[companyId]];
    storage.set('transactions', allTxs);
    return newRecords;
  },

  async saveCompleteShoppingList(companyId: string, listName: string, items: ManualShoppingItem[]) {
    const total = items.reduce((acc, item) => acc + (item.quantity * item.estimatedCost), 0);
    const newList: ManualShoppingList = {
      id: Math.random().toString(36).substr(2, 9),
      name: listName,
      date: new Date().toISOString(),
      totalCost: total,
      items: items,
      company_id: companyId // Adicionado para Supabase
    } as any;

    try {
      const { error } = await supabase.from('shopping_lists').insert([newList]);
      if (!error) return newList;
    } catch (err) {
      console.warn("Supabase save failed, using local storage:", err);
    }

    // Fallback Local
    const allLists = storage.get<Record<string, ManualShoppingList[]>>('shopping_lists', {});
    if (!allLists[companyId]) allLists[companyId] = [];
    allLists[companyId] = [newList, ...allLists[companyId]];
    storage.set('shopping_lists', allLists);
    return newList;
  }
};

