import React from 'react';
import { Company } from '../types';
import { Lock, CreditCard, CheckCircle2, Sparkles } from 'lucide-react';

interface PaywallProps {
  company: Company;
  daysLeft?: number;
  isExpired: boolean;
  onUpgrade: () => void;
}

const Paywall: React.FC<PaywallProps> = ({ company, daysLeft, isExpired, onUpgrade }) => {
  return (
    <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#0b0b0b] border border-[#2a2a2a] max-w-2xl w-full rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-300">
        <div className="bg-gradient-to-r from-[#D4AF37]/20 to-black p-8 text-center border-b border-[#2a2a2a] relative overflow-hidden">
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-[#D4AF37]/10 rounded-full blur-3xl"></div>
          <Lock className="w-16 h-16 text-[#D4AF37] mx-auto mb-4" />
          <h2 className="text-3xl font-black text-white uppercase tracking-tighter mb-2">
            {isExpired ? 'Chegou a hora de Crescer!' : 'Faça o Upgrade do seu Plano'}
          </h2>
          <p className="text-slate-400">
            {isExpired 
              ? `O período de teste da empresa ${company.name} expirou. Desbloqueie todas as funcionalidades por apenas R$ 47/mês.` 
              : `Você tem ${daysLeft} dias restantes no plano gratuito da empresa ${company.name}.`}
          </p>
        </div>

        <div className="p-8 flex flex-col md:flex-row gap-8">
          <div className="flex-1 space-y-4">
            <h3 className="text-[#D4AF37] font-bold uppercase tracking-widest text-xs mb-4">O que está incluído:</h3>
            <ul className="space-y-3">
              {[
                'Acesso total à Inteligência Financeira',
                'Engenharia de Cardápio Avançada',
                'IA Consultiva Girochef (ChatGPT Integrado)',
                'Múltiplas Empresas e Dashboards',
                'Suporte Premium 24/7'
              ].map((item, i) => (
                <li key={i} className="flex items-center gap-3 text-sm text-slate-300">
                  <CheckCircle2 size={18} className="text-[#D4AF37]" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex-1 bg-[#1a1a1a] p-6 rounded-xl border border-[#D4AF37]/30 flex flex-col justify-center text-center relative overflow-hidden group hover:border-[#D4AF37] transition-all">
            <div className="absolute top-0 right-0 bg-[#D4AF37] text-black text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-bl-xl">
              Mais Popular
            </div>
            
            <p className="text-slate-400 text-sm font-bold uppercase tracking-widest mb-2">Plano Pro</p>
            <div className="flex items-end justify-center gap-1 mb-6">
              <span className="text-2xl font-bold text-[#D4AF37]">R$</span>
              <span className="text-5xl font-black text-white">47</span>
              <span className="text-sm text-slate-500 mb-1">/mês</span>
            </div>
            
            <button 
              onClick={onUpgrade}
              className="w-full flex items-center justify-center gap-2 bg-[#D4AF37] text-black font-black uppercase tracking-widest py-4 rounded-xl hover:bg-[#F3E5AB] transition-colors gold-glow"
            >
              <CreditCard size={18} />
              Assinar Agora
            </button>
            <p className="text-[10px] text-slate-500 mt-4">Cancele quando quiser. Sem fidelidade.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Paywall;
