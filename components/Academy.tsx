
import React from 'react';
import { BookOpen, GraduationCap, Play, Clock, Sparkles, ArrowRight, ShieldCheck } from 'lucide-react';

const Academy: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto py-12 px-4 animate-in fade-in slide-in-from-bottom-8 duration-700">
      <div className="relative bg-[#1a1a1a] border border-[#2a2a2a] rounded-[3rem] p-12 overflow-hidden shadow-2xl">
        {/* Background Accents */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 blur-[120px] -mr-48 -mt-48"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-[#D4AF37]/5 blur-[100px] -ml-32 -mb-32"></div>

        <div className="relative z-10 space-y-12">
          <div className="flex flex-col items-center text-center space-y-6">
            <div className="w-20 h-20 bg-white/5 rounded-3xl flex items-center justify-center text-white border border-white/10 shadow-inner animate-pulse">
              <BookOpen size={40} />
            </div>
            <div className="space-y-2">
              <span className="text-[10px] font-black text-[#D4AF37] uppercase tracking-[0.4em]">Base de Conhecimento</span>
              <h2 className="text-5xl font-black text-white uppercase tracking-tighter">Academy GiroChef</h2>
              <p className="text-slate-500 italic text-lg max-w-xl mx-auto">
                Aprenda a dominar seu caixa, estoque e engenharia de cardápio com os melhores do mercado.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: Play, title: 'Masterclasses', desc: 'Aulas práticas focadas em resultados imediatos.' },
              { icon: GraduationCap, title: 'Certificação', desc: 'Torne-se um gestor de delivery certificado.' },
              { icon: Sparkles, title: 'Gestão Digital', desc: 'Esqueça as planilhas. O GiroChef cuida de tudo sem papel.' }
            ].map((feature, i) => (
              <div key={i} className="bg-black/40 border border-[#2a2a2a] p-8 rounded-[2rem] space-y-4 hover:border-white/30 transition-all group">
                <feature.icon className="text-white group-hover:scale-110 transition-transform" size={24} />
                <h4 className="font-black text-white uppercase tracking-tight">{feature.title}</h4>
                <p className="text-xs text-slate-500 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>

          <div className="bg-black/60 border border-white/10 rounded-[2.5rem] p-10 text-center space-y-8">
            <div className="inline-flex items-center gap-3 px-6 py-2 bg-white/5 rounded-full border border-white/10">
              <Clock size={16} className="text-white" />
              <span className="text-[10px] font-black text-white uppercase tracking-widest">Em Breve</span>
            </div>
            
            <div className="space-y-4">
              <h3 className="text-2xl font-black text-white uppercase tracking-tight">O conhecimento que transforma</h3>
              <p className="text-sm text-slate-400 max-w-md mx-auto leading-relaxed">
                Estamos gravando os módulos finais do curso que vai mudar a forma como você enxerga a gestão do seu delivery.
              </p>
            </div>

            <button className="bg-white text-black px-10 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-[#D4AF37] transition-all shadow-xl active:scale-95 flex items-center gap-3 mx-auto">
              Ver Masterclass Gratuita <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Academy;
