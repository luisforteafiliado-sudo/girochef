
-- ==========================================
-- 1. TABELA DE LOGS DE WEBHOOK
-- ==========================================
CREATE TABLE IF NOT EXISTS public.webhook_logs (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  source text, -- 'brendi', 'standard', etc
  payload jsonb,
  status text DEFAULT 'success',
  processed_amount numeric(10,2) DEFAULT 0,
  order_id text,
  error_message text
);

-- Habilitar RLS
ALTER TABLE public.webhook_logs ENABLE ROW LEVEL SECURITY;

-- Políticas de RLS
CREATE POLICY "Usuários podem ver seus próprios logs" ON public.webhook_logs
  FOR SELECT USING (auth.uid() = user_id);

-- ==========================================
-- 2. CÓDIGO DA EDGE FUNCTION (Deno / TypeScript)
-- ==========================================
/*
  Instruções:
  1. Crie uma nova Edge Function no Supabase chamada 'girochef-webhook'.
  2. Cole o código abaixo.

  import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

  Deno.serve(async (req) => {
    const { searchParams } = new URL(req.url)
    const userId = searchParams.get('user_id')

    if (!userId) {
      return new Response(JSON.stringify({ error: 'user_id is required' }), { status: 400 })
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    try {
      const payload = await req.json()
      let source = 'standard'
      let orderId = payload.id || payload.order_id || Math.random().toString(36).substr(2, 9)
      let totalAmount = 0
      let items = []

      // MAPEADOR DE CAMPOS (Brendi vs Standard)
      if (payload.brendi_order_id || payload.external_id) {
        source = 'brendi'
        totalAmount = payload.total_price || payload.amount || 0
        items = payload.items || []
      } else {
        totalAmount = payload.total || payload.amount || 0
        items = payload.items || []
      }

      // 1. REGISTRAR TRANSAÇÃO DE ENTRADA (VENDA)
      const { error: transError } = await supabase
        .from('transactions')
        .insert({
          user_id: userId,
          date: new Date().toISOString().split('T')[0],
          type: 'Entrada',
          category: 'Vendas (Webhook)',
          amount: totalAmount,
          description: `Pedido #${orderId} via ${source}`,
          company_id: payload.company_id || null
        })

      if (transError) throw transError

      // 2. PROCESSAMENTO DE ENGENHARIA DE CARDÁPIO (ABATIMENTO DE ESTOQUE)
      for (const item of items) {
        const itemName = item.name || item.title
        const itemQty = item.quantity || 1

        // Buscar ficha técnica (menu_items)
        const { data: menuItem, error: menuError } = await supabase
          .from('menu_items')
          .select('*')
          .eq('name', itemName)
          .single()

        if (!menuError && menuItem) {
          // Se encontrou o prato, registrar a saída de insumos (product_outputs)
          // Aqui simplificamos registrando a saída do prato como um todo ou seus componentes
          await supabase
            .from('product_outputs')
            .insert({
              user_id: userId,
              date: new Date().toISOString().split('T')[0],
              product_id: menuItem.id, // Ou os IDs dos insumos da ficha técnica
              quantity: itemQty,
              reason: 'Venda via Webhook',
              company_id: menuItem.company_id
            })
        }
      }

      // 3. REGISTRAR LOG DE WEBHOOK
      const { error: logError } = await supabase
        .from('webhook_logs')
        .insert({
          user_id: userId,
          source: source,
          payload: payload,
          processed_amount: totalAmount,
          order_id: orderId.toString(),
          status: 'success'
        })

      if (logError) throw logError

      // LÓGICA DE ATUALIZAÇÃO DE INDICADORES (Exemplo)
      // Em um cenário real, você buscaria os produtos na tabela 'menu_items'
      // e criaria registros na tabela 'transactions' ou 'product_outputs'.

      return new Response(JSON.stringify({ message: 'Webhook processed successfully', order_id: orderId }), { 
        status: 200,
        headers: { "Content-Type": "application/json" }
      })

    } catch (error) {
      return new Response(JSON.stringify({ error: error.message }), { status: 500 })
    }
  })
*/

-- ==========================================
-- 3. TABELA DE EMPRESAS E CONTROLE DE ASSINATURA / TRIAL (7 DIAS R$ 47)
-- ==========================================
CREATE TABLE IF NOT EXISTS public.companies (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  category text,
  logo text,
  description text,
  plan_status text DEFAULT 'trial', -- 'trial', 'active', 'expired'
  trial_end_date timestamptz DEFAULT (now() + interval '7 days')
);

-- Se a tabela já existir, aqui garantimos a injeção migração das colunas:
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='companies' AND column_name='plan_status') THEN
        ALTER TABLE public.companies ADD COLUMN plan_status text DEFAULT 'trial';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='companies' AND column_name='trial_end_date') THEN
        ALTER TABLE public.companies ADD COLUMN trial_end_date timestamptz DEFAULT (now() + interval '7 days');
    END IF;
END $$;
