import React, { useState } from 'react';
import { dataService } from '../services/dataService';
import { Loader2, CheckCircle2, AlertCircle, ChefHat, Building2, Mail, Lock, ArrowRight, UserPlus, LogIn } from 'lucide-react';

interface LoginPageProps {
  onLogin: (role: 'admin' | 'client', email: string) => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  // Form States
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [chefName, setChefName] = useState('');
  const [deliveryName, setDeliveryName] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage(null);

    // Simulação de Delay para UX
    await new Promise(resolve => setTimeout(resolve, 800));

    try {
      if (isLogin) {
        // Lógica de Login Real com Supabase Auth
        if (email.length < 5 || password.length < 4) {
          throw new Error("Credenciais inválidas ou incompletas.");
        }

        const user = await dataService.signInUser(email, password);
        
        // Se o email tiver admin, entra como admin. Caso contrário, cliente.
        if (email.toLowerCase().includes('admin')) {
          onLogin('admin', email);
        } else {
          onLogin('client', email);
        }
      } else {
        // Lógica de Cadastro Local
        if (!chefName || !deliveryName || !email || !password) {
          throw new Error("Por favor, preencha todos os campos obrigatórios.");
        }
        
        await dataService.signUpUser(email, password, chefName, deliveryName);
        
        setMessage({ 
          type: 'success', 
          text: 'Perfil Premium criado com sucesso! Verifique seu e-mail para confirmar a conta.' 
        });
        
        setIsLogin(true);
      }
    } catch (err: any) {
      let errorMessage = err.message || 'Ocorreu um erro. Tente novamente.';
      
      // Tradução de erros comuns do Supabase
      if (errorMessage.toLowerCase().includes('email not confirmed')) {
        errorMessage = 'E-MAIL NÃO CONFIRMADO. Verifique sua caixa de entrada para ativar sua conta.';
      } else if (errorMessage.toLowerCase().includes('invalid login credentials')) {
        errorMessage = 'E-MAIL OU SENHA INCORRETOS. Tente novamente.';
      } else if (errorMessage.toLowerCase().includes('user already registered')) {
        errorMessage = 'ESTE E-MAIL JÁ ESTÁ CADASTRADO.';
      }

      setMessage({ 
        type: 'error', 
        text: errorMessage
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Background Glows */}
      <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-[#D4AF37]/5 blur-[120px] rounded-full pointer-events-none"></div>
      <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-[#D4AF37]/5 blur-[100px] rounded-full pointer-events-none"></div>

      <div className="w-full max-w-md bg-[#0b0b0b] p-8 lg:p-12 rounded-[3.5rem] border border-[#222] shadow-2xl relative z-10 animate-in fade-in zoom-in-95 duration-500">
        
        {/* Branding Header */}
        <div className="text-center mb-12">
          <div className="w-20 h-20 bg-[#D4AF37] rounded-3xl flex items-center justify-center font-black text-4xl text-black mx-auto mb-6 shadow-2xl transform hover:rotate-6 transition-transform">
            G
          </div>
          <h1 className="text-3xl font-black text-[#D4AF37] tracking-tighter mb-1 uppercase">
            GIROCHEF
          </h1>
          <p className="text-slate-500 text-[9px] font-black uppercase tracking-[0.5em] italic">
            Financial & Operations Suite
          </p>
        </div>

        {/* Message Banner */}
        {message && (
          <div className={`mb-8 p-5 rounded-2xl border flex items-start gap-3 animate-in slide-in-from-top-4 duration-500 ${
            message.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-rose-500/10 border-rose-500/20 text-[#D4AF37]'
          }`}>
            {message.type === 'success' ? <CheckCircle2 size={18} className="shrink-0" /> : <AlertCircle size={18} className="shrink-0 text-rose-500" />}
            <p className="text-xs font-bold leading-snug uppercase tracking-tight">{message.text}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {!isLogin && (
            <div className="space-y-6 animate-in slide-in-from-left-4 duration-500">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 flex items-center gap-2">
                  <ChefHat size={12} className="text-[#D4AF37]" /> Nome do Chef
                </label>
                <input 
                  type="text" 
                  value={chefName}
                  onChange={(e) => setChefName(e.target.value)}
                  className="w-full bg-black border border-[#2a2a2a] text-white rounded-2xl px-6 py-4 text-sm focus:outline-none focus:border-[#D4AF37] transition-all placeholder:text-slate-800"
                  placeholder="Seu Nome"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 flex items-center gap-2">
                  <Building2 size={12} className="text-[#D4AF37]" /> Nome do Delivery
                </label>
                <input 
                  type="text" 
                  value={deliveryName}
                  onChange={(e) => setDeliveryName(e.target.value)}
                  className="w-full bg-black border border-[#2a2a2a] text-white rounded-2xl px-6 py-4 text-sm focus:outline-none focus:border-[#D4AF37] transition-all placeholder:text-slate-800"
                  placeholder="Nome do seu Negócio"
                />
              </div>
            </div>
          )}

          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 flex items-center gap-2">
              <Mail size={12} className="text-[#D4AF37]" /> E-mail
            </label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-black border border-[#2a2a2a] text-white rounded-2xl px-6 py-4 text-sm focus:outline-none focus:border-[#D4AF37] transition-all placeholder:text-slate-800"
              placeholder="seu@email.com"
              required
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center ml-1">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                <Lock size={12} className="text-[#D4AF37]" /> Senha
              </label>
            </div>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-black border border-[#2a2a2a] text-white rounded-2xl px-6 py-4 text-sm focus:outline-none focus:border-[#D4AF37] transition-all placeholder:text-slate-800"
              placeholder="••••••••"
              required
            />
          </div>

          <button 
            type="submit"
            disabled={isLoading}
            className="w-full bg-[#D4AF37] hover:bg-[#B8962D] text-black font-black uppercase tracking-[0.25em] py-5 rounded-2xl mt-4 flex items-center justify-center gap-3 transition-all active:scale-[0.98] shadow-2xl gold-glow group disabled:opacity-50"
          >
            {isLoading ? (
              <Loader2 className="animate-spin" size={20} />
            ) : (
              <>
                {isLogin ? 'Iniciar Sessão' : 'Criar Conta Premium'}
                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>
        </form>

        <div className="mt-12 text-center">
          <p className="text-slate-500 text-xs font-medium">
            {isLogin ? "Ainda não tem acesso?" : "Já possui uma conta?"}
          </p>
          <button 
            onClick={() => {
              setIsLogin(!isLogin);
              setMessage(null);
            }}
            className="mt-2 text-[#D4AF37] font-black uppercase text-[10px] tracking-widest flex items-center gap-2 mx-auto hover:opacity-80 transition-opacity"
          >
            {isLogin ? (
              <><UserPlus size={14} /> Solicitar Conta</>
            ) : (
              <><LogIn size={14} /> Fazer Login</>
            )}
          </button>
        </div>
      </div>

      <div className="mt-12 text-[#222] font-black uppercase text-[9px] tracking-[0.6em] select-none text-center">
        MODO LOCAL • INDEPENDÊNCIA OPERACIONAL
      </div>
    </div>
  );
};

export default LoginPage;