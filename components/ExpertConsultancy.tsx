
import React from 'react';
import { MessageSquare, Sparkles, Clock, ShieldCheck, Zap, ArrowRight } from 'lucide-react';

const ExpertConsultancy: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto py-12 px-4 animate-in fade-in slide-in-from-bottom-8 duration-700">
      <div className="relative bg-[#1a1a1a] border border-[#2a2a2a] rounded-[3rem] p-12 overflow-hidden shadow-2xl">
        {/* Background Accents */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#D4AF37]/5 blur-[120px] -mr-48 -mt-48"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-[#D4AF37]/5 blur-[100px] -ml-32 -mb-32"></div>

        <div className="relative z-10 space-y-12">
          <div className="flex flex-col items-center text-center space-y-6">
            <div className="w-20 h-20 bg-[#D4AF37]/10 rounded-3xl flex items-center justify-center text-[#D4AF37] border border-[#D4AF37]/20 shadow-inner animate-pulse">
              <MessageSquare size={40} />
            </div>
            <div className="space-y-2">
              <span className="text-[10px] font-black text-[#D4AF37] uppercase tracking-[0.4em]">Serviço Premium</span>
              <h2 className="text-5xl font-black text-white uppercase tracking-tighter">Expert em Gestão</h2>
              <p className="text-slate-500 italic text-lg max-w-xl mx-auto">
                Consultoria estratégica de alta performance diretamente no seu WhatsApp.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: ShieldCheck, title: 'Análise de DRE', desc: 'Revisão profunda dos seus números mensais.' },
              { icon: Zap, title: 'Otimização', desc: 'Estratégias para reduzir custos e aumentar margem.' },
              { icon: Sparkles, title: 'IA GiroChef', desc: 'Insights preditivos baseados no seu histórico.' }
            ].map((feature, i) => (
              <div key={i} className="bg-black/40 border border-[#2a2a2a] p-8 rounded-[2rem] space-y-4 hover:border-[#D4AF37]/30 transition-all group">
                <feature.icon className="text-[#D4AF37] group-hover:scale-110 transition-transform" size={24} />
                <h4 className="font-black text-white uppercase tracking-tight">{feature.title}</h4>
                <p className="text-xs text-slate-500 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>

          <div className="bg-black/60 border border-[#D4AF37]/20 rounded-[2.5rem] p-10 text-center space-y-8">
            <div className="inline-flex items-center gap-3 px-6 py-2 bg-[#D4AF37]/10 rounded-full border border-[#D4AF37]/20">
              <Clock size={16} className="text-[#D4AF37]" />
              <span className="text-[10px] font-black text-[#D4AF37] uppercase tracking-widest">Lançamento em Breve</span>
            </div>
            
            <div className="space-y-4">
              <h3 className="text-2xl font-black text-white uppercase tracking-tight">Estamos preparando algo exclusivo</h3>
              <p className="text-sm text-slate-400 max-w-md mx-auto leading-relaxed">
                Nossos consultores estão finalizando o framework de atendimento para garantir que cada delivery receba atenção personalizada e resultados reais.
              </p>
            </div>

            <button className="bg-[#D4AF37] text-black px-10 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-white transition-all shadow-xl active:scale-95 flex items-center gap-3 mx-auto">
              Entrar na Lista de Espera <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExpertConsultancy;
