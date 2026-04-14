import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import CashFlow from './components/CashFlow';
import ProductRegistration from './components/ProductRegistration';
import ProductForm from './components/ProductForm';
import ProductOutputRegistration from './components/ProductOutputRegistration';
import ProductOutputForm from './components/ProductOutputForm';
import MenuEngineering from './components/MenuEngineering';
import Reports from './components/Reports';
import Integrations from './components/Integrations';
import APIDocumentation from './components/APIDocumentation';
import CompanySelector from './components/CompanySelector';
import AIConsultant from './components/AIConsultant';
import TransactionForm from './components/TransactionForm';
import MenuItemForm from './components/MenuItemForm';
import ComboForm from './components/ComboForm';
import ConfirmationModal from './components/ConfirmationModal';
import NotificationsPopover from './components/NotificationsPopover';
import Settings from './components/Settings';
import SupportModal from './components/Support';
import AddCompanyModal from './components/AddCompanyModal';
import ShoppingList from './components/ShoppingList';
import ManualShoppingListForm from './components/ManualShoppingListForm';
import Suppliers from './components/Suppliers';
import SupplierForm from './components/SupplierForm';
import AdminDashboard from './components/AdminDashboard';
import LoginPage from './components/LoginPage';
import CashClosure from './components/CashClosure';
import DailyMovement from './components/DailyMovement';
import ExpertConsultancy from './components/ExpertConsultancy';
import Academy from './components/Academy';
import Paywall from './components/Paywall';
import { dataService } from './services/dataService';
import { supabase } from './supabaseClient';
import { COMPANIES, MOCK_MENU_ITEMS, MOCK_TRANSACTIONS, MOCK_PRODUCTS, MOCK_PRODUCT_OUTPUTS, MOCK_SUPPLIERS } from './constants';
import { Sparkles, Bell, Menu, X, Loader2 } from 'lucide-react';
import { Transaction, MenuItem, Product, ProductOutput, Notification, Company, Supplier, ManualShoppingList, ManualShoppingItem } from './types';

const loadFromStorage = <T,>(key: string, defaultValue: T): T => {
  try {
    const saved = localStorage.getItem(`girochef_${key}`);
    return saved ? JSON.parse(saved) : defaultValue;
  } catch (e) {
    return defaultValue;
  }
};

const saveToStorage = (key: string, value: any) => {
  try {
    localStorage.setItem(`girochef_${key}`, JSON.stringify(value));
  } catch (e) {}
};

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userRole, setUserRole] = useState<'admin' | 'client'>('client');
  const [userEmail, setUserEmail] = useState('');
  const [userProfile, setUserProfile] = useState<any>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [isLoadingRealData, setIsLoadingRealData] = useState(false);
  
  const [activeTab, setActiveTab] = useState('dashboard');
  
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  const [availableCompanies, setAvailableCompanies] = useState<Company[]>([]);
  
  const [selectedCompany, setSelectedCompany] = useState<Company>(COMPANIES[0]);

  // Efeito para sincronizar com Supabase Auth
  useEffect(() => {
    // 1. Verifica sessão inicial
    const checkSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          // Verifica se o email está confirmado
          if (session.user.email_confirmed_at) {
            setIsAuthenticated(true);
            setUserEmail(session.user.email || '');
            const role = session.user.email?.toLowerCase().includes('admin') ? 'admin' : 'client';
            setUserRole(role);
            setActiveTab(role === 'admin' ? 'admin' : 'dashboard');
            
            const profile = await dataService.getProfile(session.user.email || '');
            if (profile) setUserProfile(profile);
          } else {
            // Se não confirmado, garante que está deslogado
            await supabase.auth.signOut();
          }
        }
      } catch (err) {
        console.error("Erro ao verificar sessão:", err);
      } finally {
        setIsAuthReady(true);
      }
    };

    checkSession();

    // 2. Escuta mudanças de estado (Login, Logout, Confirmação de Email)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log("Auth Event:", event);
      
      if (session?.user) {
        if (session.user.email_confirmed_at) {
          setIsAuthenticated(true);
          setUserEmail(session.user.email || '');
          const role = session.user.email?.toLowerCase().includes('admin') ? 'admin' : 'client';
          setUserRole(role);
          
          if (event === 'SIGNED_IN' || event === 'USER_UPDATED') {
            const profile = await dataService.getProfile(session.user.email || '');
            if (profile) setUserProfile(profile);
          }
        } else if (event === 'SIGNED_IN') {
          // Se tentou logar mas não confirmou email
          await supabase.auth.signOut();
          alert("Por favor, confirme seu e-mail antes de acessar o sistema.");
        }
      } else if (event === 'SIGNED_OUT') {
        // Limpa estados locais sem chamar signOut novamente para evitar loop
        setIsAuthenticated(false);
        setUserEmail('');
        setUserProfile(null);
        setAvailableCompanies([]);
        setTransactions({});
        setMenuItems({});
        setProducts({});
        setProductOutputs({});
        setSuppliers({});
        setManualShoppingLists({});
        
        Object.keys(localStorage).forEach(key => {
          if (key.startsWith('girochef_')) {
            localStorage.removeItem(key);
          }
        });
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const [transactions, setTransactions] = useState<Record<string, Transaction[]>>({});

  const [manualShoppingLists, setManualShoppingLists] = useState<Record<string, ManualShoppingList[]>>({});

  // Efeito para carregar empresas e dados iniciais
  useEffect(() => {
    const initData = async () => {
      if (isAuthenticated) {
        setIsLoadingRealData(true);
        try {
          // 1. Busca empresas do usuário
          const companies = await dataService.getMyCompanies();
          if (companies && companies.length > 0) {
            setAvailableCompanies(companies);
            
            // Verifica se a empresa selecionada ainda é válida
            const stillValid = companies.find(c => c.id === selectedCompany?.id);
            if (!stillValid) {
              setSelectedCompany(companies[0]);
            }
          } else {
            // Se não tem empresas no Supabase, talvez seja um novo usuário ou erro
            setAvailableCompanies([]);
          }

          // 2. Carrega outros dados do storage se existirem (específicos do usuário)
          const storedTxs = loadFromStorage('transactions', {});
          const storedLists = loadFromStorage('manualShoppingLists', {});
          const storedMenu = loadFromStorage('menuItems', {});
          const storedProducts = loadFromStorage('products', {});
          const storedOutputs = loadFromStorage('productOutputs', {});
          const storedSuppliers = loadFromStorage('suppliers', {});

          setTransactions(storedTxs);
          setManualShoppingLists(storedLists);
          setMenuItems(storedMenu);
          setProducts(storedProducts);
          setProductOutputs(storedOutputs);
          setSuppliers(storedSuppliers);

        } catch (err) {
          console.error("Erro na inicialização de dados:", err);
        } finally {
          setIsLoadingRealData(false);
        }
      } else {
        // Se não autenticado, reseta para os mocks (para visualização se necessário, embora mostre Login)
        setAvailableCompanies(COMPANIES);
        setTransactions(MOCK_TRANSACTIONS);
        setMenuItems(MOCK_MENU_ITEMS);
        setProducts(MOCK_PRODUCTS);
        setProductOutputs(MOCK_PRODUCT_OUTPUTS);
        setSuppliers(MOCK_SUPPLIERS);
      }
    };
    initData();
  }, [isAuthenticated]);

  // Efeito para carregar dados locais específicos da empresa selecionada quando ela muda
  useEffect(() => {
    const fetchCompanyData = async () => {
      if (isAuthenticated && selectedCompany && selectedCompany.id) {
        try {
          const dbTransactions = await dataService.getTransactions(selectedCompany.id);
          const dbLists = await dataService.getShoppingLists(selectedCompany.id);
          
          if (dbTransactions.length > 0) {
            setTransactions(prev => ({ ...prev, [selectedCompany.id]: dbTransactions }));
          }
          if (dbLists.length > 0) {
            setManualShoppingLists(prev => ({ ...prev, [selectedCompany.id]: dbLists }));
          }
        } catch (err) {
          console.warn("Erro ao sincronizar dados da empresa.");
        }
      }
    };
    fetchCompanyData();
  }, [isAuthenticated, selectedCompany?.id]);

  const [menuItems, setMenuItems] = useState<Record<string, MenuItem[]>>({});
  const [products, setProducts] = useState<Record<string, Product[]>>({});
  const [productOutputs, setProductOutputs] = useState<Record<string, ProductOutput[]>>({});
  const [suppliers, setSuppliers] = useState<Record<string, Supplier[]>>({});

  useEffect(() => saveToStorage('isAuthenticated', isAuthenticated), [isAuthenticated]);
  useEffect(() => saveToStorage('userRole', userRole), [userRole]);
  useEffect(() => saveToStorage('userEmail', userEmail), [userEmail]);
  useEffect(() => saveToStorage('userProfile', userProfile), [userProfile]);
  useEffect(() => saveToStorage('availableCompanies', availableCompanies), [availableCompanies]);
  useEffect(() => saveToStorage('selectedCompany', selectedCompany), [selectedCompany]);
  useEffect(() => saveToStorage('transactions', transactions), [transactions]);
  useEffect(() => saveToStorage('menuItems', menuItems), [menuItems]);
  useEffect(() => saveToStorage('products', products), [products]);
  useEffect(() => saveToStorage('productOutputs', productOutputs), [productOutputs]);
  useEffect(() => saveToStorage('suppliers', suppliers), [suppliers]);
  useEffect(() => saveToStorage('manualShoppingLists', manualShoppingLists), [manualShoppingLists]);

  const [isAIModalOpen, setIsAIModalOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isSupportOpen, setIsSupportOpen] = useState(false);
  const [isAddingCompanyModalOpen, setIsAddingCompanyModalOpen] = useState(false);
  const notificationsRef = useRef<HTMLDivElement>(null);
  
  const [isAddingTransaction, setIsAddingTransaction] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [isAddingMenuItem, setIsAddingMenuItem] = useState(false);
  const [isAddingCombo, setIsAddingCombo] = useState(false);
  const [editingMenuItem, setEditingMenuItem] = useState<MenuItem | null>(null);
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isAddingOutput, setIsAddingOutput] = useState(false);
  const [editingOutput, setEditingOutput] = useState<ProductOutput | null>(null);
  const [isAddingSupplier, setIsAddingSupplier] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [isAddingManualShoppingList, setIsAddingManualShoppingList] = useState(false);
  const [editingManualList, setEditingManualList] = useState<ManualShoppingList | null>(null);

  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notificationsRef.current && !notificationsRef.current.contains(event.target as Node)) {
        setIsNotificationsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const currentTransactions = transactions[selectedCompany.id] || [];
  const currentMenuItems = menuItems[selectedCompany.id] || [];
  const currentProducts = products[selectedCompany.id] || [];
  const currentOutputs = productOutputs[selectedCompany.id] || [];
  const currentSuppliers = suppliers[selectedCompany.id] || [];
  const currentManualLists = manualShoppingLists[selectedCompany.id] || [];

  useEffect(() => {
    const newNotifications: Notification[] = [];
    currentProducts.forEach(p => {
      if (p.quantity <= 10) {
        newNotifications.push({
          id: `low-stock-${p.id}`,
          type: 'warning',
          title: 'Alerta de Estoque Baixo',
          message: `O insumo "${p.name}" está com apenas ${p.quantity} ${p.unit} em estoque. Considere reposição em breve.`,
          timestamp: new Date().toISOString(),
          read: false
        });
      }
    });
    setNotifications(newNotifications);
  }, [selectedCompany.id, products]);

  // Efeito para carregar perfil do usuário
  useEffect(() => {
    const fetchProfile = async () => {
      if (isAuthenticated && userEmail && !userProfile) {
        const profile = await dataService.getProfile(userEmail);
        if (profile) setUserProfile(profile);
      }
    };
    fetchProfile();
  }, [isAuthenticated, userEmail, userProfile]);

  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    type: 'transaction' | 'menuItem' | 'product' | 'output' | 'company' | 'supplier' | 'manualList';
    id: string;
    title: string;
    message: string;
  }>({
    isOpen: false,
    type: 'transaction',
    id: '',
    title: '',
    message: ''
  });

  const handleLogin = (role: 'admin' | 'client', email: string) => {
    setIsAuthenticated(true);
    setUserRole(role);
    setUserEmail(email);
    setActiveTab(role === 'admin' ? 'admin' : 'dashboard');
    
    // Tenta carregar o perfil imediatamente
    dataService.getProfile(email).then(profile => {
      if (profile) setUserProfile(profile);
    });
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  const contextData = useMemo(() => ({
    company: selectedCompany,
    stats: {
      revenue: currentTransactions.filter(t => t.type === 'Entrada').reduce((acc, t) => acc + t.amount, 0),
      expenses: currentTransactions.filter(t => t.type === 'Saída').reduce((acc, t) => acc + t.amount, 0),
      stockLoss: currentOutputs.filter(o => o.reason !== 'Venda').reduce((acc, o) => acc + o.estimatedCost, 0)
    },
    menu: currentMenuItems,
    products: currentProducts,
    outputs: currentOutputs
  }), [selectedCompany, currentTransactions, currentMenuItems, currentProducts, currentOutputs]);

  const handleSaveTransaction = useCallback((txData: Omit<Transaction, 'id'>) => {
    const newTx: Transaction = { ...txData, id: Math.random().toString(36).substr(2, 9) };
    if (editingTransaction) {
      setTransactions(prev => ({
        ...prev,
        [selectedCompany.id]: (prev[selectedCompany.id] || []).map(t => t.id === editingTransaction.id ? { ...txData, id: t.id } : t)
      }));
      setEditingTransaction(null);
    } else {
      setTransactions(prev => ({
        ...prev,
        [selectedCompany.id]: [newTx, ...(prev[selectedCompany.id] || [])]
      }));
      setIsAddingTransaction(false);
    }
  }, [editingTransaction, selectedCompany.id]);

  const handleSaveMenuItem = useCallback((itemData: Omit<MenuItem, 'id'>) => {
    if (editingMenuItem) {
      setMenuItems(prev => ({
        ...prev,
        [selectedCompany.id]: (prev[selectedCompany.id] || []).map(m => m.id === editingMenuItem.id ? { ...itemData, id: m.id } : m)
      }));
      setEditingMenuItem(null);
    } else {
      const newItem: MenuItem = { ...itemData, id: Math.random().toString(36).substr(2, 9) };
      setMenuItems(prev => ({
        ...prev,
        [selectedCompany.id]: [...(prev[selectedCompany.id] || []), newItem]
      }));
      setIsAddingMenuItem(false);
      setIsAddingCombo(false);
    }
  }, [editingMenuItem, selectedCompany.id]);

  const handleSaveProduct = (productData: Omit<Product, 'id'>) => {
    if (editingProduct && editingProduct.id !== 'template') {
      setProducts(prev => ({
        ...prev,
        [selectedCompany.id]: (prev[selectedCompany.id] || []).map(p => p.id === editingProduct.id ? { ...productData, id: p.id } : p)
      }));
      setEditingProduct(null);
    } else {
      const newProduct: Product = { ...productData, id: Math.random().toString(36).substr(2, 9) };
      setProducts(prev => ({
        ...prev,
        [selectedCompany.id]: [...(prev[selectedCompany.id] || []), newProduct]
      }));
      setIsAddingProduct(false);
      setEditingProduct(null);
    }
  };

  const handleSaveOutput = (outputData: Omit<ProductOutput, 'id'>) => {
    if (editingOutput) {
      setProducts(prev => ({
        ...prev,
        [selectedCompany.id]: (prev[selectedCompany.id] || []).map(p => {
          if (p.id === editingOutput.productId) {
            return { ...p, quantity: p.quantity + editingOutput.quantity - outputData.quantity };
          }
          return p;
        })
      }));
      setProductOutputs(prev => ({
        ...prev,
        [selectedCompany.id]: (prev[selectedCompany.id] || []).map(o => o.id === editingOutput.id ? { ...outputData, id: o.id } : o)
      }));
      setEditingOutput(null);
    } else {
      const newOutput: ProductOutput = { ...outputData, id: Math.random().toString(36).substr(2, 9) };
      setProductOutputs(prev => ({
        ...prev,
        [selectedCompany.id]: [newOutput, ...(prev[selectedCompany.id] || [])]
      }));
      setProducts(prev => ({
        ...prev,
        [selectedCompany.id]: (prev[selectedCompany.id] || []).map(p => p.id === outputData.productId ? { ...p, quantity: Math.max(0, p.quantity - outputData.quantity) } : p)
      }));
      setIsAddingOutput(false);
    }
  };

  const handleSaveSupplier = (supplierData: Omit<Supplier, 'id'>) => {
    if (editingSupplier) {
      setSuppliers(prev => ({
        ...prev,
        [selectedCompany.id]: (prev[selectedCompany.id] || []).map(s => s.id === editingSupplier.id ? { ...supplierData, id: s.id } : s)
      }));
      setEditingSupplier(null);
    } else {
      const newSupplier: Supplier = { ...supplierData, id: Math.random().toString(36).substr(2, 9) };
      setSuppliers(prev => ({
        ...prev,
        [selectedCompany.id]: [...(prev[selectedCompany.id] || []), newSupplier]
      }));
      setIsAddingSupplier(false);
    }
  };

  const handleSaveManualShoppingList = (items: ManualShoppingItem[], name: string) => {
    const totalCost = items.reduce((acc, item) => acc + (item.quantity * item.estimatedCost), 0);
    if (editingManualList) {
      setManualShoppingLists(prev => ({
        ...prev,
        [selectedCompany.id]: (prev[selectedCompany.id] || []).map(l => l.id === editingManualList.id ? { ...l, name, items, totalCost } : l)
      }));
      setEditingManualList(null);
    } else {
      const newList: ManualShoppingList = {
        id: Math.random().toString(36).substr(2, 9),
        name: name || `Lista de Compras - ${new Date().toLocaleDateString('pt-BR')}`,
        date: new Date().toISOString(),
        totalCost,
        items: items
      };
      setManualShoppingLists(prev => ({ ...prev, [selectedCompany.id]: [newList, ...(prev[selectedCompany.id] || [])] }));
      setIsAddingManualShoppingList(false);
    }
  };

  const handleLaunchItemFromShoppingList = (item: ManualShoppingItem) => {
    setIsAddingManualShoppingList(false);
    setEditingManualList(null);
    setActiveTab('products');
    setEditingProduct({
      id: 'template',
      name: item.name,
      supplier: item.supplier,
      cost: item.estimatedCost,
      quantity: item.quantity,
      unit: item.unit,
      date: new Date().toISOString().split('T')[0],
      nfNumber: '',
      category: 'Compras Manuais'
    });
    setIsAddingProduct(true);
  };

  const handleUpdateCompany = (updatedData: Partial<Company>) => {
    setAvailableCompanies(prev => prev.map(c => c.id === selectedCompany.id ? { ...c, ...updatedData } : c));
    setSelectedCompany(prev => ({ ...prev, ...updatedData }));
  };

  const handleAddNewCompany = (companyData: Omit<Company, 'id'>) => {
    const newId = Math.random().toString(36).substr(2, 9);
    const trialEndDate = new Date();
    trialEndDate.setDate(trialEndDate.getDate() + 7);
    const newCompany: Company = { 
      ...companyData, 
      id: newId,
      plan_status: 'trial',
      trial_end_date: trialEndDate.toISOString()
    };
    setAvailableCompanies(prev => [...prev, newCompany]);
    setSelectedCompany(newCompany);
    setActiveTab('dashboard');
  };

  const initiateDelete = (type: any, id: string, title: string, message: string) => {
    setConfirmModal({ isOpen: true, type, id, title, message });
  };

  const handleConfirmDelete = () => {
    const { type, id } = confirmModal;
    if (type === 'transaction') {
      setTransactions(prev => ({ ...prev, [selectedCompany.id]: prev[selectedCompany.id].filter(t => t.id !== id) }));
    } else if (type === 'menuItem') {
      setMenuItems(prev => ({ ...prev, [selectedCompany.id]: prev[selectedCompany.id].filter(m => m.id !== id) }));
    } else if (type === 'product') {
      setProducts(prev => ({ ...prev, [selectedCompany.id]: prev[selectedCompany.id].filter(p => p.id !== id) }));
    } else if (type === 'output') {
      const outputToRemove = currentOutputs.find(o => o.id === id);
      if (outputToRemove) {
        setProducts(prev => ({
          ...prev,
          [selectedCompany.id]: (prev[selectedCompany.id] || []).map(p => p.id === outputToRemove.productId ? { ...p, quantity: p.quantity + outputToRemove.quantity } : p)
        }));
      }
      setProductOutputs(prev => ({ ...prev, [selectedCompany.id]: prev[selectedCompany.id].filter(o => o.id !== id) }));
    } else if (type === 'company') {
      const remaining = availableCompanies.filter(c => c.id !== id);
      if (remaining.length > 0) {
        setAvailableCompanies(remaining);
        setSelectedCompany(remaining[0]);
        setActiveTab('dashboard');
      }
    } else if (type === 'supplier') {
       setSuppliers(prev => ({ ...prev, [selectedCompany.id]: prev[selectedCompany.id].filter(s => s.id !== id) }));
    } else if (type === 'manualList') {
       setManualShoppingLists(prev => ({ ...prev, [selectedCompany.id]: prev[selectedCompany.id].filter(l => l.id !== id) }));
    }
    setConfirmModal(prev => ({ ...prev, isOpen: false }));
  };

  const handleMarkNotificationAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  const now = new Date();
  const isTrialExpired = selectedCompany?.plan_status === 'expired' || 
      Boolean(selectedCompany?.trial_end_date && now > new Date(selectedCompany.trial_end_date) && selectedCompany?.plan_status !== 'active');
  const trialDaysLeft = selectedCompany?.trial_end_date ? Math.max(0, Math.ceil((new Date(selectedCompany.trial_end_date).getTime() - now.getTime()) / (1000 * 60 * 60 * 24))) : 0;

  if (!isAuthReady) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <Loader2 className="animate-spin text-[#D4AF37]" size={48} />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginPage onLogin={handleLogin} />;
  }

  const renderContent = () => {
    if (activeTab === 'admin' && userRole === 'admin') {
      return <AdminDashboard />;
    }
    if (activeTab === 'cash-closure') {
      return <CashClosure company={selectedCompany} onSuccess={() => setActiveTab('daily-movement')} />;
    }
    if (activeTab === 'cashflow' && (isAddingTransaction || editingTransaction)) {
      return <TransactionForm initialData={editingTransaction || undefined} onSave={handleSaveTransaction} onCancel={() => { setIsAddingTransaction(false); setEditingTransaction(null); }} />;
    }
    if (activeTab === 'menu' && (isAddingMenuItem || editingMenuItem || isAddingCombo)) {
      if (isAddingCombo || (editingMenuItem && editingMenuItem.isCombo)) {
        return <ComboForm availableItems={currentMenuItems} initialData={editingMenuItem || undefined} onSave={handleSaveMenuItem} onCancel={() => { setIsAddingCombo(false); setEditingMenuItem(null); }} />;
      }
      return <MenuItemForm initialData={editingMenuItem || undefined} onSave={handleSaveMenuItem} onCancel={() => { setIsAddingMenuItem(false); setEditingMenuItem(null); }} />;
    }
    if (activeTab === 'products' && (isAddingProduct || editingProduct)) {
      return <ProductForm initialData={editingProduct || undefined} onSave={handleSaveProduct} onCancel={() => { setIsAddingProduct(false); setEditingProduct(null); }} />;
    }
    if (activeTab === 'outputs' && (isAddingOutput || editingOutput)) {
      return <ProductOutputForm availableProducts={currentProducts} initialData={editingOutput || undefined} onSave={handleSaveOutput} onCancel={() => { setIsAddingOutput(false); setEditingOutput(null); }} />;
    }
    if (activeTab === 'suppliers' && (isAddingSupplier || editingSupplier)) {
      return <SupplierForm initialData={editingSupplier || undefined} onSave={handleSaveSupplier} onCancel={() => { setIsAddingSupplier(false); setEditingSupplier(null); }} />;
    }
    if (activeTab === 'shopping-list' && (isAddingManualShoppingList || editingManualList)) {
      return (
        <ManualShoppingListForm 
          availableProducts={currentProducts} 
          onSave={handleSaveManualShoppingList} 
          onCancel={() => { setIsAddingManualShoppingList(false); setEditingManualList(null); }} 
          onLaunchItem={handleLaunchItemFromShoppingList} 
          initialItems={editingManualList?.items}
          initialName={editingManualList?.name}
        />
      );
    }

    switch (activeTab) {
      case 'dashboard': return <Dashboard company={selectedCompany} transactions={currentTransactions} menuItems={currentMenuItems} productOutputs={currentOutputs} />;
      case 'cashflow': return <CashFlow transactions={currentTransactions} onAddClick={() => setIsAddingTransaction(true)} onEditClick={setEditingTransaction} onDeleteClick={(id) => initiateDelete('transaction', id, 'Excluir Lançamento?', 'Esta ação é irreversível.')} onExport={() => {}} />;
      case 'products': return <ProductRegistration products={currentProducts} onAddClick={() => setIsAddingProduct(true)} onEditClick={setEditingProduct} onDeleteClick={(id) => initiateDelete('product', id, 'Excluir Produto?', 'Isso removerá o insumo do seu cadastro.')} />;
      case 'outputs': return <ProductOutputRegistration outputs={currentOutputs} onAddClick={() => setIsAddingOutput(true)} onEditClick={setEditingOutput} onDeleteClick={(id) => initiateDelete('output', id, 'Excluir Baixa?', 'Ao excluir, a quantidade será devolvida ao estoque.')} />;
      case 'shopping-list': return (
        <ShoppingList 
          products={currentProducts} 
          manualLists={currentManualLists} 
          onAddManualClick={() => setIsAddingManualShoppingList(true)} 
          onEditManualList={setEditingManualList}
          onDeleteManualList={(id) => initiateDelete('manualList', id, 'Dar Baixa na Lista?', 'Isso removerá a lista do seu histórico.')}
        />
      );
      case 'suppliers': return <Suppliers suppliers={currentSuppliers} onAddClick={() => setIsAddingSupplier(true)} onEditClick={(s) => setEditingSupplier(s)} onDeleteClick={(id) => initiateDelete('supplier', id, 'Excluir Fornecedor?', 'Isso removerá o fornecedor da base.')} />;
      case 'menu': return <MenuEngineering items={currentMenuItems} onAddClick={() => setIsAddingMenuItem(true)} onAddComboClick={() => setIsAddingCombo(true)} onEditClick={(item) => setEditingMenuItem(item)} onDeleteClick={(id) => initiateDelete('menuItem', id, 'Excluir Item do Cardápio?', 'Isso removerá a ficha técnica permanentemente.')} />;
      case 'integrations': return <Integrations userEmail={userEmail} onViewDocs={() => setActiveTab('api-docs')} />;
      case 'api-docs': return <APIDocumentation onBack={() => setActiveTab('integrations')} />;
      case 'reports': return <Reports company={selectedCompany} transactions={currentTransactions} menuItems={currentMenuItems} />;
      case 'daily-movement': return (
        <DailyMovement 
          transactions={currentTransactions} 
          onViewFluxo={(date) => {
            setActiveTab('cashflow');
          }} 
        />
      );
      case 'expert-consultancy': return <ExpertConsultancy />;
      case 'academy': return <Academy />;
      case 'settings': return <Settings company={selectedCompany} onUpdateCompany={handleUpdateCompany} onDeleteCompany={(id) => initiateDelete('company', id, 'Excluir Empresa?', 'Isso apagará permanentemente todos os dados desta empresa. Tem certeza?')} />;
      default: return null;
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col lg:flex-row overflow-x-hidden">
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        onSupportClick={() => setIsSupportOpen(true)}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        isAdmin={userRole === 'admin'}
      />
      
      <main className="flex-1 lg:ml-64 min-h-screen flex flex-col transition-all duration-300 w-full relative">
        {selectedCompany?.plan_status === 'trial' && !isTrialExpired && (
          <div className="bg-[#D4AF37]/10 border-b border-[#D4AF37]/30 text-center py-2 px-4 flex items-center justify-center gap-3 no-print">
            <Sparkles size={14} className="text-[#D4AF37]" />
            <span className="text-[11px] text-[#D4AF37] font-bold uppercase tracking-widest">Período de Teste Gratuito: Restam {trialDaysLeft} dias</span>
            <button onClick={() => alert('Aqui entrará a integração oficial de Pagamento (Stripe/MercadoPago)')} className="text-[10px] text-black bg-[#D4AF37] px-3 py-1 rounded font-black uppercase tracking-widest hover:bg-[#F3E5AB]">Desbloquear Premium R$ 47</button>
          </div>
        )}
        <header className="sticky top-0 h-20 border-b border-[#1a1a1a] bg-black/80 backdrop-blur-md z-30 px-4 lg:px-8 flex items-center justify-between no-print gap-3">
          <div className="flex items-center gap-3 lg:gap-4 overflow-hidden">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-2 text-[#D4AF37] hover:bg-[#1a1a1a] rounded-xl"
            >
              <Menu size={24} />
            </button>
            <div className="hidden sm:block">
              <h2 className="text-sm lg:text-xl font-bold capitalize text-[#D4AF37] truncate">
                {activeTab === 'admin' ? 'Painel do Proprietário SaaS' : activeTab.replace(/-/g, ' ')}
              </h2>
              <p className="text-slate-500 text-[10px] lg:text-sm truncate">
                {isLoadingRealData ? 'Sincronizando...' : new Date().toLocaleDateString('pt-BR')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 lg:gap-4 shrink-0">
            {isAuthenticated && (
              <button 
                onClick={() => setActiveTab('settings')}
                className="flex items-center gap-2 px-3 lg:px-4 py-2 bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl hover:border-[#D4AF37]/50 transition-all group"
              >
                {selectedCompany?.logo ? (
                  <img src={selectedCompany.logo} alt="Logo" className="w-8 h-8 rounded-lg object-cover border border-[#2a2a2a]" />
                ) : (
                  <div className="w-8 h-8 rounded-lg bg-[#D4AF37]/10 flex items-center justify-center text-[#D4AF37] font-black text-xs">
                    {selectedCompany?.name?.[0]?.toUpperCase() || 'E'}
                  </div>
                )}
                <div className="hidden sm:block text-left">
                  <p className="text-[10px] font-black text-[#D4AF37] uppercase tracking-tighter truncate max-w-[120px]">
                    {selectedCompany?.name || 'Empresa'}
                  </p>
                  <p className="text-[8px] text-slate-500 font-bold uppercase tracking-widest group-hover:text-white transition-colors">Configurações</p>
                </div>
              </button>
            )}

            <button 
              onClick={() => setIsAIModalOpen(true)} 
              className="bg-[#D4AF37]/10 border border-[#D4AF37]/30 text-[#D4AF37] p-2 lg:px-5 lg:py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 hover:bg-[#D4AF37] hover:text-black transition-all gold-glow group"
            >
              <Sparkles size={16} />
              <span className="hidden sm:inline">GIROCHEF AI</span>
            </button>
            
            <div className="relative shrink-0" ref={notificationsRef}>
              <button 
                onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                className={`p-2 lg:p-2.5 bg-[#1a1a1a] border border-[#1a1a1a] rounded-xl text-white relative hover:border-[#D4AF37]/50 transition-colors ${unreadCount > 0 ? 'ring-2 ring-[#D4AF37]/20' : ''}`}
              >
                <Bell size={20} />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 lg:top-2 right-1.5 lg:right-2 w-4 h-4 bg-[#D4AF37] rounded-full border-2 border-black text-[8px] flex items-center justify-center font-black text-black">
                    {unreadCount}
                  </span>
                )}
              </button>
              {isNotificationsOpen && (
                <NotificationsPopover 
                  notifications={notifications} 
                  onClose={() => setIsNotificationsOpen(false)}
                  onMarkAsRead={handleMarkNotificationAsRead}
                  onMarkAllAsRead={() => setNotifications(prev => prev.map(n => ({ ...n, read: true })))}
                />
              )}
            </div>

            <div className="hidden xs:block shrink-0">
              <CompanySelector 
                companies={availableCompanies} 
                selected={selectedCompany} 
                onSelect={setSelectedCompany} 
                onAddClick={() => setIsAddingCompanyModalOpen(true)}
              />
            </div>

            <button 
              onClick={handleLogout}
              className="p-2 lg:p-2.5 text-slate-500 hover:text-white transition-colors"
              title="Sair"
            >
              <X size={20} />
            </button>
          </div>
        </header>

        <div className="p-4 lg:p-8 max-w-7xl mx-auto w-full flex-1">
          {renderContent()}
        </div>

        <footer className="p-4 lg:p-8 border-t border-[#1a1a1a] text-slate-600 text-[10px] text-center no-print">
          © 2024 GIROCHEF SaaS - Inteligência Financeira para Delivery (Modo Local).
        </footer>
      </main>

      <AIConsultant isOpen={isAIModalOpen} onClose={() => setIsAIModalOpen(false)} contextData={contextData} />
      <SupportModal isOpen={isSupportOpen} onClose={() => setIsSupportOpen(false)} onSelectTab={setActiveTab} />
      <AddCompanyModal 
        isOpen={isAddingCompanyModalOpen} 
        onClose={() => setIsAddingCompanyModalOpen(false)} 
        onSave={handleAddNewCompany} 
      />
      <ConfirmationModal 
        isOpen={confirmModal.isOpen} 
        title={confirmModal.title} 
        message={confirmModal.message} 
        confirmLabel="Confirmar" 
        onConfirm={handleConfirmDelete} 
        onCancel={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))} 
      />
      {isAuthenticated && isTrialExpired ? (
        <Paywall 
          company={selectedCompany} 
          isExpired={true} 
          onUpgrade={() => alert('Integração de Checkout (Stripe, PagSeguro, MercadoPago, etc) será ativada aqui num próximo passo!')} 
        />
      ) : null}
    </div>
  );
};

export default App;