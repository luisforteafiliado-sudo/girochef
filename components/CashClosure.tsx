
import React, { useState } from 'react';
import { Calculator, Save, ShoppingCart, Plus, Trash2, CheckCircle2, Loader2, Sparkles } from 'lucide-react';
import { Company, ManualShoppingItem, Unit } from '../types';
import { dataService } from '../services/dataService';

interface CashClosureProps {
  company: Company;
  onSuccess: () => void;
}

const CashClosure: React.FC<CashClosureProps> = ({ company, onSuccess }) => {
  const [isSaving, setIsSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  
  const [sales, setSales] = useState('');
  const [expenses, setExpenses] = useState('');
  const [listName, setListName] = useState(`Compras p/ Amanhã - ${new Date().toLocaleDateString('pt-BR')}`);
  const [shoppingItems, setShoppingItems] = useState<ManualShoppingItem[]>([]);
  
  const [newItem, setNewItem] = useState({ name: '', quantity: '', unit: 'kg' as Unit, supplier: '', cost: '' });

  const handleAddItem = () => {
    if (!newItem.name || !newItem.quantity) return;
    const item: ManualShoppingItem = {
      id: Math.random().toString(36).substr(2, 9),
      name: newItem.name,
      quantity: parseFloat(newItem.quantity),
      unit: newItem.unit,
      supplier: newItem.supplier || 'Geral',
      estimatedCost: parseFloat(newItem.cost) || 0
    };
    setShoppingItems([...shoppingItems, item]);
    setNewItem({ name: '', quantity: '', unit: 'kg', supplier: '', cost: '' });
  };

  const handleConfirmClosure = async () => {
    if (!sales && shoppingItems.length === 0) return;
    
    setIsSaving(true);
    try {
      const description = `Fechamento do dia ${new Date().toLocaleDateString('pt-BR')}`;
      
      // 1. Salvar Transações
      if (sales || expenses) {
        await dataService.saveCashClosure(company.id, parseFloat(sales) || 0, parseFloat(expenses) || 0, description);
      }
      
      // 2. Salvar Lista de Compras
      if (shoppingItems.length > 0) {
        await dataService.saveCompleteShoppingList(company.id, listName, shoppingItems);
      }

      setSuccess(true);
      setTimeout(() => {
        onSuccess();
      }, 2000);
    } catch (err) {
      console.error(err);
      alert("Erro ao salvar fechamento. Verifique sua conexão.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-6 duration-500 pb-20">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-black text-[#D4AF37] uppercase tracking-tighter">Fechamento do Dia</h2>
          <p className="text-slate-500 text-sm italic">Sincronize sua operação física com a inteligência GiroChef.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Bloco Financeiro */}
        <div className="bg-[#1a1a1a] border border-[#2a2a2a] p-8 rounded-[2.5rem] shadow-xl space-y-8">
          <h3 className="text-xs font-black text-[#D4AF37] uppercase tracking-widest flex items-center gap-2">
            <Calculator size={18} /> Resumo Financeiro
          </h3>
          
          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Total de Vendas (Entrada)</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#D4AF37] font-black text-xs">R$</span>
                <input 
                  type="number" 
                  value={sales}
                  onChange={(e) => setSales(e.target.value)}
                  className="w-full bg-black border border-[#2a2a2a] rounded-2xl py-4 pl-12 pr-6 text-xl font-black text-white focus:outline-none focus:border-[#D4AF37] transition-all"
                  placeholder="0,00"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Despesas de Balcão (Saída)</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-rose-500 font-black text-xs">R$</span>
                <input 
                  type="number" 
                  value={expenses}
                  onChange={(e) => setExpenses(e.target.value)}
                  className="w-full bg-black border border-[#2a2a2a] rounded-2xl py-4 pl-12 pr-6 text-xl font-black text-white focus:outline-none focus:border-rose-500 transition-all"
                  placeholder="0,00"
                />
              </div>
            </div>

            <div className="p-6 bg-black/40 rounded-2xl border border-[#2a2a2a] flex justify-between items-center">
              <span className="text-[10px] font-black text-slate-500 uppercase">Lucro Operacional</span>
              <span className="text-2xl font-black text-[#D4AF37]">
                R$ {((parseFloat(sales) || 0) - (parseFloat(expenses) || 0)).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>
        </div>

        {/* Bloco Compras */}
        <div className="bg-[#1a1a1a] border border-[#2a2a2a] p-8 rounded-[2.5rem] shadow-xl flex flex-col space-y-6">
          <h3 className="text-xs font-black text-[#D4AF37] uppercase tracking-widest flex items-center gap-2">
            <ShoppingCart size={18} /> Gerador de Lista p/ Amanhã
          </h3>

          <div className="space-y-4">
            <input 
              type="text" 
              value={listName}
              onChange={(e) => setListName(e.target.value)}
              className="w-full bg-black border border-[#2a2a2a] rounded-xl py-3 px-4 text-xs font-bold text-slate-300 focus:outline-none focus:border-[#D4AF37]"
            />
            
            <div className="grid grid-cols-12 gap-2">
              <input 
                className="col-span-6 bg-black border border-[#2a2a2a] rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                placeholder="Item (ex: Tomate)"
                value={newItem.name}
                onChange={(e) => setNewItem({...newItem, name: e.target.value})}
              />
              <input 
                type="number"
                className="col-span-3 bg-black border border-[#2a2a2a] rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                placeholder="Qtd"
                value={newItem.quantity}
                onChange={(e) => setNewItem({...newItem, quantity: e.target.value})}
              />
              <button 
                onClick={handleAddItem}
                className="col-span-3 bg-[#D4AF37] text-black rounded-xl font-black text-xs uppercase hover:bg-white transition-colors"
              >
                Add
              </button>
            </div>
          </div>

          <div className="flex-1 min-h-[150px] bg-black/20 rounded-2xl border border-[#2a2a2a] border-dashed p-4 overflow-y-auto custom-scrollbar">
            {shoppingItems.length === 0 ? (
              <p className="text-center text-[10px] text-slate-600 uppercase font-bold mt-10">Nenhum item na lista</p>
            ) : (
              <div className="space-y-2">
                {shoppingItems.map(item => (
                  <div key={item.id} className="flex items-center justify-between p-3 bg-black/40 rounded-xl border border-[#2a2a2a]">
                    <span className="text-xs font-bold text-slate-200">{item.name}</span>
                    <div className="flex items-center gap-3">
                      <span className="text-[10px] font-black text-[#D4AF37] uppercase">{item.quantity} {item.unit}</span>
                      <button 
                        onClick={() => setShoppingItems(shoppingItems.filter(i => i.id !== item.id))}
                        className="text-slate-600 hover:text-rose-500"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex justify-center pt-8">
        <button 
          onClick={handleConfirmClosure}
          disabled={isSaving || success}
          className={`group relative overflow-hidden px-16 py-6 rounded-[2rem] text-sm font-black uppercase tracking-[0.3em] transition-all shadow-2xl ${
            success ? 'bg-emerald-500 text-white' : 'bg-[#D4AF37] hover:bg-[#B8962D] text-black gold-glow'
          } active:scale-95 disabled:opacity-70`}
        >
          {isSaving ? (
            <div className="flex items-center gap-3">
              <Loader2 className="animate-spin" /> Sincronizando...
            </div>
          ) : success ? (
            <div className="flex items-center gap-3">
              <CheckCircle2 /> Sucesso!
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Save /> Confirmar Fechamento
            </div>
          )}
          <div className="absolute top-0 -left-full w-full h-full bg-white/20 skew-x-12 group-hover:left-full transition-all duration-700"></div>
        </button>
      </div>

      {success && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center animate-in fade-in duration-300">
          <div className="bg-[#1a1a1a] border border-[#D4AF37] p-12 rounded-[3rem] text-center shadow-[0_0_100px_rgba(212,175,55,0.2)]">
            <Sparkles className="text-[#D4AF37] mx-auto mb-6" size={60} />
            <h3 className="text-3xl font-black text-white uppercase tracking-tighter mb-4">Dados Sincronizados</h3>
            <p className="text-slate-400 font-medium italic">Redirecionando para o Histórico Diário...</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default CashClosure;
