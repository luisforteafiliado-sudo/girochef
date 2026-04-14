
import React from 'react';
import { Transaction } from '../types';
import { Calendar, ArrowUpRight, ArrowDownRight, TrendingUp, TrendingDown, History, ArrowRight } from 'lucide-react';

interface DailyMovementProps {
  transactions: Transaction[];
  onViewFluxo: (date: string) => void;
}

const DailyMovement: React.FC<DailyMovementProps> = ({ transactions, onViewFluxo }) => {
  // Filter only closure transactions
  const closureTransactions = transactions.filter(t => 
    t.description.toLowerCase().includes('fechamento')
  );

  interface DaySummary {
    sales: number;
    expenses: number;
    date: string;
  }

  // Group by date
  const groupedByDate = closureTransactions.reduce((acc: Record<string, DaySummary>, t) => {
    const date = t.date;
    if (!acc[date]) {
      acc[date] = { sales: 0, expenses: 0, date: date };
    }
    if (t.type === 'Entrada') {
      acc[date].sales += t.amount;
    } else {
      acc[date].expenses += t.amount;
    }
    return acc;
  }, {});

  const dailyHistory: DaySummary[] = (Object.values(groupedByDate) as DaySummary[]).sort((a, b) => 
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#D4AF37]">Movimentação Diária</h2>
          <p className="text-slate-500 text-sm italic">Consolidado de cada fechamento de caixa realizado.</p>
        </div>
      </div>

      {dailyHistory.length === 0 ? (
        <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-[2.5rem] p-20 text-center space-y-4">
          <History size={48} className="text-slate-700 mx-auto" />
          <p className="text-slate-500 font-medium uppercase tracking-widest text-xs">Nenhum fechamento realizado ainda.</p>
          <p className="text-slate-600 text-[10px] italic">Os dados aparecerão aqui após você confirmar o primeiro fechamento do dia.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {dailyHistory.map((day) => {
            const profit = day.sales - day.expenses;
            const isPositive = profit >= 0;

            return (
              <div key={day.date} className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-3xl p-6 hover:border-[#D4AF37]/30 transition-all group relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-[#D4AF37]/5 blur-[60px] -mr-16 -mt-16"></div>
                
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-black rounded-2xl flex flex-col items-center justify-center border border-[#2a2a2a] group-hover:border-[#D4AF37]/50 transition-colors shadow-inner">
                      <span className="text-[10px] font-black text-slate-500 uppercase leading-none mb-1">
                        {new Date(day.date + 'T12:00:00').toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')}
                      </span>
                      <span className="text-xl font-black text-white leading-none">
                        {new Date(day.date + 'T12:00:00').getDate()}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-lg font-black text-white uppercase tracking-tighter">
                        Fechamento de {new Date(day.date + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'long' })}
                      </h3>
                      <div className="flex items-center gap-2 text-slate-500 text-[10px] font-bold uppercase tracking-widest">
                        <Calendar size={12} /> {new Date(day.date + 'T12:00:00').toLocaleDateString('pt-BR')}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8 flex-1 md:justify-end items-center">
                    <div className="space-y-1">
                      <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-1">
                        <ArrowUpRight size={10} className="text-[#D4AF37]" /> Vendas
                      </p>
                      <p className="text-sm font-black text-white">
                        R$ {day.sales.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </p>
                    </div>

                    <div className="space-y-1">
                      <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-1">
                        <ArrowDownRight size={10} className="text-rose-500" /> Despesas
                      </p>
                      <p className="text-sm font-black text-white">
                        R$ {day.expenses.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </p>
                    </div>

                    <div className="bg-black/40 rounded-2xl p-3 border border-[#2a2a2a] flex flex-col justify-center">
                      <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-1">Resultado</p>
                      <div className="flex items-center justify-between gap-2">
                        <span className={`text-sm font-black ${isPositive ? 'text-[#D4AF37]' : 'text-rose-500'}`}>
                          R$ {profit.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </span>
                        {isPositive ? <TrendingUp size={14} className="text-[#D4AF37]" /> : <TrendingDown size={14} className="text-rose-500" />}
                      </div>
                    </div>

                    <button 
                      onClick={() => onViewFluxo(day.date)}
                      className="bg-black border border-[#2a2a2a] hover:border-[#D4AF37] text-slate-400 hover:text-[#D4AF37] p-3 rounded-2xl transition-all flex items-center justify-center gap-2 group/btn"
                    >
                      <span className="text-[10px] font-black uppercase tracking-widest">Ver Fluxo</span>
                      <ArrowRight size={14} className="group-hover/btn:translate-x-1 transition-transform" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default DailyMovement;
