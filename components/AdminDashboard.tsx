
import React from 'react';
import { Users, TrendingUp, Cpu, Crown, ShieldCheck, Search, Filter, Globe, BarChart3, ArrowUpRight, Briefcase } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell, Legend } from 'recharts';
import { Client } from '../types';

const MOCK_CLIENTS: Client[] = [
  { id: '1', name: 'Burger Lab', ownerName: 'João Silva', status: 'Ativo', plan: 'Pro', signupDate: '2024-01-15', aiQueries: 450, mrr: 299.90 },
  { id: '2', name: 'Sushi Zen', ownerName: 'Maria Oliveira', status: 'Ativo', plan: 'Enterprise', signupDate: '2024-02-10', aiQueries: 820, mrr: 599.90 },
  { id: '3', name: 'Pizza Master', ownerName: 'Pedro Santos', status: 'Inadimplente', plan: 'Básico', signupDate: '2024-03-05', aiQueries: 120, mrr: 99.90 },
  { id: '4', name: 'Taco Loco', ownerName: 'Ana Costa', status: 'Ativo', plan: 'Pro', signupDate: '2024-03-20', aiQueries: 380, mrr: 299.90 },
  { id: '5', name: 'Veggie Joy', ownerName: 'Lucas Lima', status: 'Trial', plan: 'Básico', signupDate: '2024-04-01', aiQueries: 45, mrr: 0.00 },
];

const AdminDashboard: React.FC = () => {
  const totalClients = MOCK_CLIENTS.length;
  const mrrTotal = MOCK_CLIENTS.reduce((acc, c) => acc + c.mrr, 0);
  const activeNow = MOCK_CLIENTS.filter(c => c.status === 'Ativo').length;
  
  const aiUsageData = MOCK_CLIENTS.map(c => ({
    name: c.name,
    consultas: c.aiQueries
  })).sort((a, b) => b.consultas - a.consultas);

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black text-[#D4AF37] uppercase tracking-tighter">Owner Central</h2>
          <p className="text-slate-500 text-sm italic">Visão consolidada do ecossistema GiroChef SaaS.</p>
        </div>
        <div className="bg-[#D4AF37]/10 border border-[#D4AF37]/20 px-5 py-2.5 rounded-2xl flex items-center gap-3 shadow-lg shadow-[#D4AF37]/5">
          <ShieldCheck size={20} className="text-[#D4AF37]" />
          <span className="text-[10px] font-black uppercase text-[#D4AF37] tracking-[0.2em]">Acesso Root Ativo</span>
        </div>
      </div>

      {/* Visão Geral: Cards Executivos */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[#1a1a1a] border border-[#2a2a2a] p-8 rounded-[2.5rem] relative overflow-hidden group shadow-xl">
          <div className="absolute right-[-10px] top-[-10px] opacity-[0.03] text-white group-hover:scale-110 transition-transform duration-700">
            <Users size={120} />
          </div>
          <div className="relative z-10">
            <div className="w-12 h-12 bg-indigo-500/10 rounded-2xl flex items-center justify-center text-indigo-400 border border-indigo-500/20 mb-6">
              <Users size={24} />
            </div>
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Total de Assinantes</p>
            <h3 className="text-4xl font-black text-white">{totalClients}</h3>
            <div className="mt-4 flex items-center gap-2 text-emerald-400 text-[10px] font-bold uppercase">
              <ArrowUpRight size={14} /> +3 novos hoje
            </div>
          </div>
        </div>
        
        <div className="bg-[#1a1a1a] border border-[#2a2a2a] p-8 rounded-[2.5rem] relative overflow-hidden group shadow-xl">
          <div className="absolute right-[-10px] top-[-10px] opacity-[0.03] text-[#D4AF37] group-hover:scale-110 transition-transform duration-700">
            <TrendingUp size={120} />
          </div>
          <div className="relative z-10">
            <div className="w-12 h-12 bg-[#D4AF37]/10 rounded-2xl flex items-center justify-center text-[#D4AF37] border border-[#D4AF37]/20 mb-6">
              <Briefcase size={24} />
            </div>
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">MRR Consolidado</p>
            <h3 className="text-4xl font-black text-[#D4AF37]">R$ {mrrTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</h3>
            <p className="text-[10px] text-slate-500 mt-4 uppercase font-bold tracking-tight">Faturamento Recorrente Mensal</p>
          </div>
        </div>

        <div className="bg-[#1a1a1a] border border-[#2a2a2a] p-8 rounded-[2.5rem] relative overflow-hidden group shadow-xl">
          <div className="absolute right-[-10px] top-[-10px] opacity-[0.03] text-white group-hover:scale-110 transition-transform duration-700">
            <Globe size={120} />
          </div>
          <div className="relative z-10">
            <div className="w-12 h-12 bg-emerald-500/10 rounded-2xl flex items-center justify-center text-emerald-400 border border-emerald-500/20 mb-6">
              <Globe size={24} />
            </div>
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Taxa de Conversão</p>
            <h3 className="text-4xl font-black text-white">84%</h3>
            <div className="mt-4 flex items-center gap-2 text-[#D4AF37] text-[10px] font-bold uppercase">
               Ativos na plataforma
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Gestão de Clientes: Tabela Elegante */}
        <div className="lg:col-span-2 bg-[#1a1a1a] border border-[#2a2a2a] rounded-[2.5rem] overflow-hidden shadow-2xl">
          <div className="p-8 border-b border-[#2a2a2a] flex justify-between items-center bg-black/40">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-[#D4AF37]/10 rounded-xl flex items-center justify-center text-[#D4AF37]">
                <Crown size={20} />
              </div>
              <h3 className="font-black text-xs uppercase tracking-[0.2em] text-[#D4AF37]">Base de Deliveries</h3>
            </div>
            <div className="flex items-center gap-2">
              <button className="p-2.5 bg-black border border-[#2a2a2a] rounded-xl text-slate-500 hover:text-[#D4AF37] transition-all"><Search size={18} /></button>
              <button className="p-2.5 bg-black border border-[#2a2a2a] rounded-xl text-slate-500 hover:text-[#D4AF37] transition-all"><Filter size={18} /></button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-black/20 text-slate-500 text-[9px] font-black uppercase tracking-[0.3em] border-b border-[#2a2a2a]">
                  <th className="px-8 py-6">Negócio / Proprietário</th>
                  <th className="px-8 py-6">Status Assinatura</th>
                  <th className="px-8 py-6">Plano Contratado</th>
                  <th className="px-8 py-6 text-right">MRR</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2a2a2a]">
                {MOCK_CLIENTS.map((client) => (
                  <tr key={client.id} className="hover:bg-black/40 transition-colors group">
                    <td className="px-8 py-6">
                      <div className="flex flex-col">
                        <span className="text-sm font-bold text-white uppercase tracking-tight group-hover:text-[#D4AF37] transition-colors">{client.name}</span>
                        <span className="text-[10px] text-slate-500 font-bold uppercase mt-1 tracking-widest">{client.ownerName}</span>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <span className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest border ${
                        client.status === 'Ativo' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                        client.status === 'Inadimplente' ? 'bg-rose-500/10 text-rose-500 border-rose-500/20' :
                        'bg-amber-500/10 text-amber-500 border-amber-500/20'
                      }`}>
                        {client.status}
                      </span>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${client.plan === 'Enterprise' ? 'bg-[#D4AF37]' : client.plan === 'Pro' ? 'bg-indigo-400' : 'bg-slate-600'}`}></div>
                        <span className="text-xs font-bold text-slate-300 tracking-wide">{client.plan}</span>
                      </div>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <span className="text-sm font-black text-[#D4AF37]">R$ {client.mrr.toFixed(2)}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Controle de IA: Gráfico de Consultas */}
        <div className="lg:col-span-1 bg-[#1a1a1a] border border-[#2a2a2a] rounded-[2.5rem] p-8 shadow-2xl flex flex-col">
          <div className="flex items-center gap-4 mb-10">
            <div className="w-10 h-10 bg-indigo-500/10 rounded-xl flex items-center justify-center text-indigo-400">
              <Cpu size={20} />
            </div>
            <div>
              <h3 className="font-black text-xs uppercase tracking-[0.2em] text-[#D4AF37]">Controle de IA</h3>
              <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mt-0.5">Consultas p/ Cliente</p>
            </div>
          </div>
          
          <div className="flex-1 h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={aiUsageData} layout="vertical" margin={{ left: 10, right: 30 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" horizontal={false} />
                <XAxis type="number" hide />
                <YAxis 
                  dataKey="name" 
                  type="category" 
                  stroke="#64748b" 
                  fontSize={10} 
                  axisLine={false} 
                  tickLine={false} 
                  width={90} 
                  tick={{ fontWeight: 'bold', textTransform: 'uppercase' }}
                />
                <Tooltip 
                  cursor={{ fill: '#D4AF37', opacity: 0.05 }}
                  contentStyle={{ backgroundColor: '#0b0b0b', border: '1px solid #2a2a2a', borderRadius: '16px', boxShadow: '0 10px 30px rgba(0,0,0,0.5)' }}
                  itemStyle={{ color: '#D4AF37', fontWeight: 'bold', textTransform: 'uppercase', fontSize: '10px' }}
                />
                <Bar dataKey="consultas" radius={[0, 8, 8, 0]} barSize={24}>
                  {aiUsageData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index === 0 ? '#D4AF37' : '#2a2a2a'} className="hover:opacity-80 transition-opacity" />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          
          <div className="mt-8 p-6 bg-black/40 border border-[#2a2a2a] rounded-[1.5rem] flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Custo Médio Token</p>
              <p className="text-lg font-black text-white">$ 0.0024</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-black text-[#D4AF37] uppercase tracking-widest mb-1">Eficiência IA</p>
              <p className="text-lg font-black text-emerald-400">98.2%</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
