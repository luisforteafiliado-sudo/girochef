
import React, { useState, useEffect } from 'react';
import { Link2, Copy, CheckCircle2, Terminal, Zap, Globe, Database, ArrowRight, RefreshCw, AlertCircle, Loader2 } from 'lucide-react';
import { supabase } from '../supabaseClient';
import { dataService } from '../services/dataService';

interface WebhookLog {
  id: string;
  created_at: string;
  source: string;
  payload: any;
  status: 'success' | 'error';
  processed_amount: number;
  order_id: string;
}

const Integrations: React.FC<{ userEmail: string; onViewDocs: () => void }> = ({ userEmail, onViewDocs }) => {
  const [userId, setUserId] = useState<string>('');
  const [partnerUrl, setPartnerUrl] = useState<string>('');
  const [isSavingPartner, setIsSavingPartner] = useState(false);
  const [showSaveSuccess, setShowSaveSuccess] = useState(false);
  const [copied, setCopied] = useState(false);
  const [logs, setLogs] = useState<WebhookLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFetchingId, setIsFetchingId] = useState(true);

  const webhookUrl = userId 
    ? `https://tlfhddmerkrbdcpbsczv.supabase.co/functions/v1/girochef-webhook?user_id=${userId}`
    : 'Identificando seu usuário...';

  useEffect(() => {
    const fetchUserId = async () => {
      setIsFetchingId(true);
      try {
        // 1. Tenta primeiro pelo Supabase Auth (Sessão Real)
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          setUserId(user.id);
          fetchLogs(user.id);
          fetchPartnerConfig(user.id);
          setIsFetchingId(false);
          return;
        }

        // 2. Se não houver usuário no Auth, tenta buscar o perfil pelo email (Fallback Local/Supabase)
        if (userEmail) {
          const profile = await dataService.getProfile(userEmail);
          if (profile && (profile.id || profile.uid)) {
            const id = profile.id || profile.uid;
            setUserId(id);
            fetchLogs(id);
          } else {
            setUserId('erro-identificacao');
          }
        }
      } catch (err) {
        console.error("Erro ao identificar usuário:", err);
        setUserId('erro-conexao');
      } finally {
        setIsFetchingId(false);
      }
    };
    fetchUserId();
  }, [userEmail]);

  const fetchLogs = async (uid: string) => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('webhook_logs')
        .select('*')
        .eq('user_id', uid)
        .order('created_at', { ascending: false })
        .limit(10);
      
      if (!error && data) {
        setLogs(data);
      }
    } catch (err) {
      console.error("Erro ao buscar logs:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchPartnerConfig = async (uid: string) => {
    try {
      // Tenta buscar da tabela profiles ou uma tabela de config se existir
      const { data, error } = await supabase
        .from('profiles')
        .select('partner_url')
        .eq('id', uid)
        .single();
      
      if (!error && data?.partner_url) {
        setPartnerUrl(data.partner_url);
      } else {
        // Fallback para localStorage
        const localUrl = localStorage.getItem(`girochef_partner_url_${uid}`);
        if (localUrl) setPartnerUrl(localUrl);
      }
    } catch (err) {
      console.warn("Tabela profiles não possui campo partner_url ainda.");
      const localUrl = localStorage.getItem(`girochef_partner_url_${uid}`);
      if (localUrl) setPartnerUrl(localUrl);
    }
  };

  const savePartnerUrl = async () => {
    if (!userId || userId.includes('erro')) return;
    setIsSavingPartner(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ partner_url: partnerUrl })
        .eq('id', userId);
      
      if (error) throw error;
      setShowSaveSuccess(true);
      setTimeout(() => setShowSaveSuccess(false), 3000);
    } catch (err) {
      console.error("Erro ao salvar URL do parceiro:", err);
      // Fallback para localStorage para garantir que o usuário não perca o dado no demo
      localStorage.setItem(`girochef_partner_url_${userId}`, partnerUrl);
      setShowSaveSuccess(true);
      setTimeout(() => setShowSaveSuccess(false), 3000);
    } finally {
      setIsSavingPartner(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(webhookUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      <div className="flex flex-col gap-2">
        <h2 className="text-3xl font-black text-[#D4AF37] uppercase tracking-tighter">Ecossistema de Integrações</h2>
        <p className="text-slate-500 text-sm italic">Conecte seu PDV (Brendi, iFood, etc) diretamente à inteligência do GiroChef.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Webhook & Partner Integration Card */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-[2.5rem] p-10 shadow-xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-48 h-48 bg-[#D4AF37]/5 blur-3xl"></div>
            
            <div className="flex items-center justify-between mb-8 relative z-10">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-[#D4AF37]/10 rounded-2xl flex items-center justify-center text-[#D4AF37] border border-[#D4AF37]/20">
                  <Zap size={24} />
                </div>
                <div>
                  <h3 className="text-xs font-black text-[#D4AF37] uppercase tracking-widest">Central de Integração</h3>
                  <p className="text-[10px] text-slate-500 uppercase font-bold tracking-tighter">Sincronização de dados em tempo real</p>
                </div>
              </div>
              
              {/* Status Badge - Pointed by the arrow in screenshot */}
              <div className="flex items-center gap-2 bg-emerald-500/10 px-4 py-2 rounded-2xl border border-emerald-500/20 text-emerald-500 animate-pulse">
                <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                <span className="text-[9px] font-black uppercase tracking-[0.2em]">Sistema Ativo</span>
              </div>
            </div>

            <div className="space-y-8 relative z-10">
              {/* Webhook Section */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-1">1. Sua URL de Recebimento (Webhook)</label>
                  <span className="text-[8px] text-[#D4AF37] font-bold uppercase tracking-widest">Destino dos dados</span>
                </div>
                <div className="flex gap-2">
                  <div className="flex-1 bg-black border border-[#2a2a2a] rounded-2xl px-6 py-4 text-[10px] font-mono text-slate-400 truncate flex items-center min-h-[52px]">
                    {isFetchingId ? (
                      <div className="flex items-center gap-2 text-[#D4AF37]">
                        <Loader2 size={14} className="animate-spin" />
                        <span>Gerando sua URL única...</span>
                      </div>
                    ) : (
                      webhookUrl
                    )}
                  </div>
                  <button 
                    onClick={copyToClipboard}
                    disabled={isFetchingId || !userId || userId.includes('erro')}
                    className="px-6 bg-[#D4AF37] text-black rounded-2xl hover:bg-white transition-all flex items-center justify-center gap-2 active:scale-95 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {copied ? <CheckCircle2 size={18} /> : <Copy size={18} />}
                    <span className="text-[10px] font-black uppercase tracking-widest">{copied ? 'Copiado' : 'Copiar'}</span>
                  </button>
                </div>
              </div>

              {/* Partner URL Section - Integrated here */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-1">2. URL do Parceiro (Origem dos Dados)</label>
                  <span className="text-[8px] text-emerald-500 font-bold uppercase tracking-widest">Fonte dos dados</span>
                </div>
                <div className="flex gap-2">
                  <input 
                    type="text"
                    value={partnerUrl}
                    onChange={(e) => setPartnerUrl(e.target.value)}
                    placeholder="https://api.parceiro.com/v1/data"
                    className="flex-1 bg-black border border-[#2a2a2a] rounded-2xl px-6 py-4 text-[10px] font-mono text-slate-400 focus:outline-none focus:border-emerald-500/50 transition-all"
                  />
                  <button 
                    onClick={savePartnerUrl}
                    disabled={isSavingPartner || !userId}
                    className={`px-6 rounded-2xl transition-all flex items-center justify-center gap-2 active:scale-95 shadow-lg disabled:opacity-50 ${
                      showSaveSuccess ? 'bg-emerald-500 text-white' : 'bg-emerald-500 text-black hover:bg-white'
                    }`}
                  >
                    {isSavingPartner ? (
                      <RefreshCw size={18} className="animate-spin" />
                    ) : showSaveSuccess ? (
                      <CheckCircle2 size={18} />
                    ) : (
                      <CheckCircle2 size={18} />
                    )}
                    <span className="text-[10px] font-black uppercase tracking-widest">
                      {isSavingPartner ? 'Salvando...' : showSaveSuccess ? 'Salvo com Sucesso!' : 'Salvar'}
                    </span>
                  </button>
                </div>
              </div>
            </div>

            {/* Floating Success Message */}
            {showSaveSuccess && (
              <div className="absolute bottom-10 left-1/2 -translate-x-1/2 bg-emerald-500 text-black px-6 py-3 rounded-full flex items-center gap-2 shadow-2xl animate-in fade-in slide-in-from-bottom-2 z-50">
                <CheckCircle2 size={16} />
                <span className="text-[10px] font-black uppercase tracking-widest">Configurações Salvas com Sucesso!</span>
              </div>
            )}

            <div className="mt-10 pt-10 border-t border-[#2a2a2a] grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10">
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-[#D4AF37]">
                  <Globe size={16} />
                  <span className="text-[10px] font-black uppercase tracking-widest">Mapeador Brendi</span>
                </div>
                <p className="text-[10px] text-slate-500 leading-relaxed">
                  Identificamos automaticamente payloads da Brendi. O GiroChef processa o prato, abate os insumos da Ficha Técnica e atualiza seu Lucro Real instantaneamente.
                </p>
              </div>
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-emerald-500">
                  <Database size={16} />
                  <span className="text-[10px] font-black uppercase tracking-widest">Auto-Engenharia</span>
                </div>
                <p className="text-[10px] text-slate-500 leading-relaxed">
                  Se o prato recebido tiver uma Ficha Técnica cadastrada, o sistema calcula o CMV real daquela venda específica e ajusta sua margem no Dashboard.
                </p>
              </div>
            </div>
          </div>

          {/* Integration Logs */}
          <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-[2.5rem] p-10 shadow-xl space-y-8">
            <div className="flex justify-between items-center">
              <h3 className="text-[10px] font-black text-[#D4AF37] uppercase tracking-[0.2em] flex items-center gap-2">
                <Terminal size={16} /> Logs de Recebimento
              </h3>
              <button 
                onClick={() => userId !== 'carregando...' && fetchLogs(userId)}
                className="p-2 text-slate-500 hover:text-white transition-all"
              >
                <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} />
              </button>
            </div>

            <div className="space-y-3">
              {logs.length === 0 ? (
                <div className="py-12 text-center border border-dashed border-[#2a2a2a] rounded-[2rem]">
                  <p className="text-[10px] text-slate-600 uppercase font-black tracking-widest">Nenhuma integração ativa detectada</p>
                  <p className="text-[9px] text-slate-700 italic mt-1">Envie um teste para sua URL de Webhook</p>
                </div>
              ) : (
                logs.map((log) => (
                  <div key={log.id} className="bg-black/40 border border-[#2a2a2a] rounded-2xl p-5 flex items-center justify-between group hover:border-[#D4AF37]/30 transition-all">
                    <div className="flex items-center gap-4">
                      <div className={`w-2 h-2 rounded-full ${log.status === 'success' ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`}></div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-black text-white uppercase tracking-tighter">Pedido #{log.order_id || log.id.slice(0, 5)}</span>
                          <span className="text-[8px] bg-[#D4AF37]/10 text-[#D4AF37] px-2 py-0.5 rounded-full font-black uppercase tracking-widest">{log.source}</span>
                        </div>
                        <p className="text-[9px] text-slate-500 mt-1">{new Date(log.created_at).toLocaleString('pt-BR')}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-black text-white">R$ {log.processed_amount?.toFixed(2) || '0.00'}</p>
                      <p className="text-[8px] text-emerald-500 font-bold uppercase tracking-widest">Processado</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Sidebar Info */}
        <div className="space-y-6">
          <div className="bg-[#D4AF37] text-black rounded-[2.5rem] p-8 shadow-xl space-y-6">
            <h4 className="text-sm font-black uppercase tracking-tighter">Como Funciona?</h4>
            <div className="space-y-4">
              <div className="flex gap-3">
                <div className="w-6 h-6 bg-black text-[#D4AF37] rounded-full flex items-center justify-center text-[10px] font-black shrink-0">1</div>
                <p className="text-[10px] font-bold leading-relaxed">Copie sua URL única ao lado e cole no seu parceiro.</p>
              </div>
              <div className="flex gap-3">
                <div className="w-6 h-6 bg-black text-[#D4AF37] rounded-full flex items-center justify-center text-[10px] font-black shrink-0">2</div>
                <p className="text-[10px] font-bold leading-relaxed">Se o parceiro fornecer uma URL de dados, cole no campo "Endpoint do Parceiro".</p>
              </div>
              <div className="flex gap-3">
                <div className="w-6 h-6 bg-black text-[#D4AF37] rounded-full flex items-center justify-center text-[10px] font-black shrink-0">3</div>
                <p className="text-[10px] font-bold leading-relaxed">O GiroChef sincroniza as vendas e abate o estoque automaticamente.</p>
              </div>
            </div>
            <button 
              onClick={onViewDocs}
              className="w-full py-4 bg-black text-[#D4AF37] rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-white hover:text-black transition-all"
            >
              Ver Documentação API <ArrowRight size={14} />
            </button>
          </div>

          <div className="bg-rose-500/5 border border-rose-500/10 rounded-[2.5rem] p-8">
            <div className="flex items-center gap-3 mb-4 text-rose-500">
              <AlertCircle size={18} />
              <h4 className="text-[10px] font-black uppercase tracking-widest">Atenção</h4>
            </div>
            <p className="text-[10px] text-slate-500 leading-relaxed italic">
              Certifique-se de que os nomes dos produtos no seu PDV sejam idênticos aos cadastrados na sua Ficha Técnica para que o abatimento de estoque funcione corretamente.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Integrations;
