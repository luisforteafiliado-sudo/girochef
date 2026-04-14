
import React, { useState, useEffect } from 'react';
import { ArrowLeft, Save, Package, DollarSign, Plus, Trash2, Calculator, Search } from 'lucide-react';
import { MenuItem, ComboComponent, Unit } from '../types';

interface ComboFormProps {
  availableItems: MenuItem[];
  initialData?: MenuItem;
  onSave: (item: Omit<MenuItem, 'id'>) => void;
  onCancel: () => void;
}

const ComboForm: React.FC<ComboFormProps> = ({ availableItems, initialData, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    salesVolume: '',
    category: 'Estrela' as MenuItem['category'],
  });

  const [components, setComponents] = useState<ComboComponent[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name,
        price: initialData.price.toString(),
        salesVolume: initialData.salesVolume.toString(),
        category: initialData.category,
      });
      setComponents(initialData.components || []);
    }
  }, [initialData]);

  const totalCost = components.reduce((acc, comp) => acc + (comp.cost * comp.quantity), 0);
  const marginValue = parseFloat(formData.price) - totalCost;
  const marginPercent = parseFloat(formData.price) > 0 ? (marginValue / parseFloat(formData.price)) * 100 : 0;

  const filteredAvailable = availableItems.filter(item => 
    !item.isCombo && 
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
    !components.some(comp => comp.menuItemId === item.id)
  );

  const addComponent = (item: MenuItem) => {
    const newComponent: ComboComponent = {
      id: Math.random().toString(36).substr(2, 9),
      menuItemId: item.id,
      name: item.name,
      quantity: 1,
      unit: item.unit,
      cost: item.cost
    };
    setComponents([...components, newComponent]);
    setSearchTerm('');
    setIsSearching(false);
  };

  const removeComponent = (id: string) => {
    setComponents(components.filter(c => c.id !== id));
  };

  const updateQuantity = (id: string, qty: number) => {
    setComponents(components.map(c => c.id === id ? { ...c, quantity: qty } : c));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.price || components.length === 0) return;

    onSave({
      name: formData.name,
      unit: 'un',
      cost: totalCost,
      price: parseFloat(formData.price),
      salesVolume: parseInt(formData.salesVolume) || 0,
      category: formData.category,
      isCombo: true,
      components: components
    });
  };

  return (
    <div className="max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-300 pb-20">
      <div className="flex items-center gap-4 mb-8">
        <button onClick={onCancel} className="p-2 hover:bg-[#1a1a1a] rounded-full text-slate-400 transition-colors">
          <ArrowLeft size={24} />
        </button>
        <div>
          <h2 className="text-2xl font-black text-[#D4AF37] uppercase tracking-tighter">
            {initialData ? 'Editar Combo' : 'Novo Combo de Produtos'}
          </h2>
          <p className="text-slate-500 text-xs italic uppercase tracking-widest font-bold">Ficha Técnica de Agrupamento</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-[2rem] p-6 shadow-xl space-y-6">
            <h3 className="text-xs font-black text-[#D4AF37] uppercase tracking-widest flex items-center gap-2 mb-2">
              <Package size={14} /> Dados do Combo
            </h3>
            
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Nome do Combo</label>
              <input
                type="text"
                required
                placeholder="Ex: Combo Família Smash"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full bg-black border border-[#2a2a2a] rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#D4AF37] transition-all text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Preço Sugerido (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  placeholder="0,00"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  className="w-full bg-black border border-[#2a2a2a] rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#D4AF37] transition-all text-white"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Vendas/Mês</label>
                <input
                  type="number"
                  placeholder="0"
                  value={formData.salesVolume}
                  onChange={(e) => setFormData({ ...formData, salesVolume: e.target.value })}
                  className="w-full bg-black border border-[#2a2a2a] rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#D4AF37] transition-all text-white"
                />
              </div>
            </div>
          </div>

          <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-[2rem] p-6 shadow-xl space-y-4">
            <h3 className="text-xs font-black text-emerald-400 uppercase tracking-widest flex items-center gap-2 mb-2">
              <Calculator size={14} /> Desempenho do Combo
            </h3>
            
            <div className="flex justify-between items-center py-2 border-b border-[#2a2a2a]">
              <span className="text-xs text-slate-500 font-bold uppercase tracking-widest">Custo Total (CMV)</span>
              <span className="font-black text-white text-sm">R$ {totalCost.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-[#2a2a2a]">
              <span className="text-xs text-slate-500 font-bold uppercase tracking-widest">Margem Real</span>
              <span className={`font-black text-sm ${marginValue >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                R$ {marginValue.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-xs text-slate-500 font-bold uppercase tracking-widest">Margem %</span>
              <span className={`font-black text-sm ${marginPercent >= 20 ? 'text-emerald-400' : 'text-amber-400'}`}>
                {marginPercent.toFixed(1)}%
              </span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-[2rem] p-8 shadow-xl min-h-[500px] flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xs font-black text-[#D4AF37] uppercase tracking-widest flex items-center gap-2">
                <Package size={16} /> Composição do Combo
              </h3>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsSearching(!isSearching)}
                  className="text-[10px] font-black uppercase bg-[#D4AF37]/10 text-[#D4AF37] px-4 py-2 rounded-xl border border-[#D4AF37]/20 hover:bg-[#D4AF37] hover:text-black transition-all flex items-center gap-2"
                >
                  <Plus size={14} /> Selecionar Itens
                </button>
                
                {isSearching && (
                  <div className="absolute right-0 top-full mt-2 w-72 bg-[#0b0b0b] border border-[#2a2a2a] rounded-2xl shadow-2xl z-50 overflow-hidden">
                    <div className="p-3 border-b border-[#2a2a2a]">
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-600" size={14} />
                        <input 
                          autoFocus
                          placeholder="Pesquisar itens..."
                          className="w-full bg-black border border-[#2a2a2a] rounded-lg py-2 pl-8 pr-3 text-xs focus:outline-none focus:border-[#D4AF37]"
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="max-h-60 overflow-y-auto custom-scrollbar">
                      {filteredAvailable.length > 0 ? (
                        filteredAvailable.map(item => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => addComponent(item)}
                            className="w-full text-left p-4 hover:bg-[#1a1a1a] border-b border-[#2a2a2a] last:border-0 group"
                          >
                            <p className="text-xs font-bold text-white group-hover:text-[#D4AF37]">{item.name}</p>
                            <p className="text-[10px] text-slate-500 font-bold uppercase">Custo: R$ {item.cost.toFixed(2)}</p>
                          </button>
                        ))
                      ) : (
                        <p className="p-6 text-center text-[10px] font-bold text-slate-600 uppercase tracking-widest italic">Nenhum item disponível</p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto custom-scrollbar pr-2">
              {components.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-slate-700 opacity-30 py-20 border-2 border-dashed border-[#2a2a2a] rounded-[2rem]">
                  <Package size={48} className="mb-4" />
                  <p className="text-xs font-black uppercase tracking-widest">Adicione itens para compor este combo</p>
                </div>
              ) : (
                components.map((comp) => (
                  <div key={comp.id} className="bg-black/40 border border-[#2a2a2a] p-5 rounded-2xl flex items-center justify-between group">
                    <div className="flex-1">
                      <p className="text-sm font-black text-white uppercase tracking-tight">{comp.name}</p>
                      <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Custo Individual: R$ {comp.cost.toFixed(2)}</p>
                    </div>
                    
                    <div className="flex items-center gap-6">
                      <div className="flex flex-col gap-1">
                        <label className="text-[9px] font-black text-slate-600 uppercase">Quantidade</label>
                        <div className="flex items-center gap-2 bg-black rounded-lg px-3 py-1.5 border border-[#2a2a2a]">
                          <input 
                            type="number"
                            step="1"
                            min="1"
                            className="bg-transparent border-none text-white text-sm font-bold w-12 focus:outline-none"
                            value={comp.quantity}
                            onChange={(e) => updateQuantity(comp.id, parseInt(e.target.value) || 1)}
                          />
                          <span className="text-[10px] text-[#D4AF37] font-black uppercase">{comp.unit}</span>
                        </div>
                      </div>

                      <div className="text-right">
                        <label className="text-[9px] font-black text-slate-600 uppercase">Subtotal</label>
                        <p className="text-sm font-black text-[#D4AF37]">R$ {(comp.cost * comp.quantity).toFixed(2)}</p>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeComponent(comp.id)}
                        className="p-3 hover:bg-rose-500/10 text-slate-600 hover:text-rose-500 rounded-xl transition-all"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="mt-8 flex gap-4">
              <button
                type="button"
                onClick={onCancel}
                className="flex-1 bg-[#1a1a1a] hover:bg-[#2a2a2a] text-slate-400 py-4 rounded-2xl text-xs font-bold uppercase tracking-widest transition-all border border-[#2a2a2a]"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={components.length === 0}
                className="flex-1 bg-[#D4AF37] hover:bg-[#B8962D] text-black py-4 rounded-2xl text-xs font-black uppercase tracking-[0.2em] transition-all shadow-lg active:scale-95 disabled:opacity-30 gold-glow flex items-center justify-center gap-3"
              >
                <Save size={20} />
                {initialData ? 'Atualizar Combo' : 'Salvar Combo'}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default ComboForm;
