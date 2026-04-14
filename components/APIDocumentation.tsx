
import React from 'react';
import { Terminal, Code2, Copy, CheckCircle2, Globe, Lock, Cpu, Zap, ArrowLeft } from 'lucide-react';

interface APIDocumentationProps {
  onBack: () => void;
}

const APIDocumentation: React.FC<APIDocumentationProps> = ({ onBack }) => {
  const [copied, setCopied] = React.useState<string | null>(null);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  const jsonExample = `{
  "order_id": "12345",
  "total_price": 89.90,
  "items": [
    {
      "name": "Classic Burger",
      "quantity": 2,
      "price": 35.00
    },
    {
      "name": "Cheese Fries",
      "quantity": 1,
      "price": 19.90
    }
  ],
  "customer": {
    "name": "João Silva"
  }
}`;

  const curlExample = `curl -X POST https://tlfhddmerkrbdcpbsczv.supabase.co/functions/v1/girochef-webhook?user_id=SEU_USER_ID \\
-H "Content-Type: application/json" \\
-d '${jsonExample.replace(/\n/g, '')}'`;

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      <div className="flex items-center gap-4">
        <button 
          onClick={onBack}
          className="p-3 bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl text-slate-400 hover:text-[#D4AF37] hover:border-[#D4AF37]/30 transition-all group"
        >
          <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
        </button>
        <div className="flex flex-col gap-1">
          <h2 className="text-3xl font-black text-[#D4AF37] uppercase tracking-tighter">Documentação da API</h2>
          <p className="text-slate-500 text-sm italic">Guia técnico para integração de sistemas externos ao GiroChef.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Overview */}
          <section className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-[2.5rem] p-10 shadow-xl space-y-6">
            <div className="flex items-center gap-3 text-[#D4AF37]">
              <Globe size={24} />
              <h3 className="text-lg font-black uppercase tracking-widest">Visão Geral</h3>
            </div>
            <p className="text-slate-400 text-sm leading-relaxed">
              A API do GiroChef permite que você envie dados de vendas em tempo real de qualquer PDV ou plataforma de delivery. 
              Nosso endpoint de Webhook é universal e processa automaticamente os itens vendidos, realizando o abatimento de estoque 
              baseado na sua Ficha Técnica e atualizando seu Lucro Real instantaneamente.
            </p>
          </section>

          {/* Authentication */}
          <section className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-[2.5rem] p-10 shadow-xl space-y-6">
            <div className="flex items-center gap-3 text-emerald-500">
              <Lock size={24} />
              <h3 className="text-lg font-black uppercase tracking-widest">Autenticação</h3>
            </div>
            <p className="text-slate-400 text-sm leading-relaxed">
              A autenticação é feita via Query Parameter utilizando seu <code className="text-[#D4AF37] bg-black px-2 py-1 rounded font-mono">user_id</code> único. 
              Este ID garante que os dados sejam direcionados corretamente para a sua conta GiroChef.
            </p>
            <div className="bg-black rounded-2xl p-6 border border-[#2a2a2a]">
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">Endpoint Base</p>
              <code className="text-[11px] font-mono text-emerald-400 break-all">
                https://tlfhddmerkrbdcpbsczv.supabase.co/functions/v1/girochef-webhook?user_id=SEU_USER_ID
              </code>
            </div>
          </section>

          {/* Payload Structure */}
          <section className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-[2.5rem] p-10 shadow-xl space-y-6">
            <div className="flex items-center gap-3 text-[#D4AF37]">
              <Code2 size={24} />
              <h3 className="text-lg font-black uppercase tracking-widest">Estrutura do JSON</h3>
            </div>
            <p className="text-slate-400 text-sm leading-relaxed">
              Suportamos nativamente o formato da <strong>Brendi</strong> e um formato <strong>Standard</strong>. 
              Para o abatimento automático de estoque, o nome do item no JSON deve ser idêntico ao nome cadastrado na Ficha Técnica.
            </p>
            
            <div className="relative group">
              <div className="absolute top-4 right-4 z-10">
                <button 
                  onClick={() => copyToClipboard(jsonExample, 'json')}
                  className="p-2 bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl text-slate-400 hover:text-[#D4AF37] transition-all"
                >
                  {copied === 'json' ? <CheckCircle2 size={16} /> : <Copy size={16} />}
                </button>
              </div>
              <pre className="bg-black rounded-2xl p-8 border border-[#2a2a2a] text-[11px] font-mono text-slate-300 overflow-x-auto custom-scrollbar">
                {jsonExample}
              </pre>
            </div>
          </section>

          {/* CURL Example */}
          <section className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-[2.5rem] p-10 shadow-xl space-y-6">
            <div className="flex items-center gap-3 text-sky-500">
              <Terminal size={24} />
              <h3 className="text-lg font-black uppercase tracking-widest">Exemplo cURL</h3>
            </div>
            <div className="relative group">
              <div className="absolute top-4 right-4 z-10">
                <button 
                  onClick={() => copyToClipboard(curlExample, 'curl')}
                  className="p-2 bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl text-slate-400 hover:text-[#D4AF37] transition-all"
                >
                  {copied === 'curl' ? <CheckCircle2 size={16} /> : <Copy size={16} />}
                </button>
              </div>
              <pre className="bg-black rounded-2xl p-8 border border-[#2a2a2a] text-[11px] font-mono text-sky-400 overflow-x-auto custom-scrollbar">
                {curlExample}
              </pre>
            </div>
          </section>
        </div>

        {/* Sidebar Technical Details */}
        <div className="space-y-6">
          <div className="bg-[#D4AF37] text-black rounded-[2.5rem] p-8 shadow-xl space-y-6">
            <div className="flex items-center gap-3">
              <Cpu size={24} />
              <h4 className="text-sm font-black uppercase tracking-tighter">Especificações</h4>
            </div>
            <div className="space-y-4">
              <div className="border-b border-black/10 pb-3">
                <p className="text-[9px] font-black uppercase opacity-50">Método</p>
                <p className="text-xs font-bold">POST</p>
              </div>
              <div className="border-b border-black/10 pb-3">
                <p className="text-[9px] font-black uppercase opacity-50">Content-Type</p>
                <p className="text-xs font-bold">application/json</p>
              </div>
              <div className="border-b border-black/10 pb-3">
                <p className="text-[9px] font-black uppercase opacity-50">Rate Limit</p>
                <p className="text-xs font-bold">100 req / min</p>
              </div>
              <div>
                <p className="text-[9px] font-black uppercase opacity-50">Timeout</p>
                <p className="text-xs font-bold">30 segundos</p>
              </div>
            </div>
          </div>

          <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-[2.5rem] p-8 space-y-4">
            <div className="flex items-center gap-3 text-emerald-500">
              <Zap size={20} />
              <h4 className="text-[10px] font-black uppercase tracking-widest">Auto-Mapeamento</h4>
            </div>
            <p className="text-[10px] text-slate-400 leading-relaxed italic">
              Nosso algoritmo de mapeamento identifica campos como <code className="text-emerald-400">total_price</code>, <code className="text-emerald-400">amount</code>, <code className="text-emerald-400">items</code> e <code className="text-emerald-400">products</code> automaticamente para garantir compatibilidade com a maioria dos PDVs do mercado.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default APIDocumentation;
