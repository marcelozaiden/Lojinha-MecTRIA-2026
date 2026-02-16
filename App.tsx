
import React, { useState, useEffect } from 'react';
import { User, Product, Order, OrderStatus, Notification } from './types';
import { INITIAL_PRODUCTS, OFFICIAL_MEMBERS_LIST } from './constants';
import { Layout } from './components/Layout';
import { Store } from './components/Store';
import { Profile } from './components/Profile';
import { AdminPanel } from './components/AdminPanel';
import { Login } from './components/Login';

const STORAGE_KEY = 'mectria_store_v2_final';

const generateInitialMembers = (): User[] => {
  return OFFICIAL_MEMBERS_LIST.map((name, index) => ({
    id: `mectria-${index}`,
    name,
    email: '', 
    tokens: 0,
    isAdmin: name.includes('Marcelo Lino Zaiden') || name.includes('Arthur Menezes Jordão'),
    avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name)}`
  }));
};

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [orders, setOrders] = useState<Order[]>([]);
  const [members, setMembers] = useState<User[]>(generateInitialMembers());
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [brandLogo, setBrandLogo] = useState<string | null>(null);
  const [brandBanner, setBrandBanner] = useState<string | null>(null);
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [view, setView] = useState<'store' | 'profile' | 'admin'>('store');
  const [isReady, setIsReady] = useState(false);

  // Carregar dados salvos
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const data = JSON.parse(saved);
        if (data.members) setMembers(data.members);
        if (data.products) setProducts(data.products);
        if (data.orders) setOrders(data.orders);
        if (data.notifications) setNotifications(data.notifications);
        if (data.brandLogo) setBrandLogo(data.brandLogo);
        if (data.brandBanner) setBrandBanner(data.brandBanner);
        if (data.darkMode !== undefined) setDarkMode(data.darkMode);
        
        if (data.currentUser) {
          const currentMember = data.members.find((m: User) => m.name === data.currentUser.name);
          if (currentMember) setUser(currentMember);
        }
      } catch (e) {
        console.error("Erro ao carregar dados do localStorage", e);
      }
    }
    setIsReady(true);
  }, []);

  // Salvar dados sempre que houver mudança
  useEffect(() => {
    if (isReady) {
      const dataToSave = {
        products,
        orders,
        members,
        notifications,
        brandLogo,
        brandBanner,
        darkMode,
        currentUser: user
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
    }
  }, [products, orders, members, user, notifications, brandLogo, brandBanner, darkMode, isReady]);

  // Sincronizar classe dark com o HTML
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const toggleDarkMode = () => setDarkMode(prev => !prev);

  const handleUpdateBrandAsset = (type: 'logo' | 'banner', data: string) => {
    if (type === 'logo') setBrandLogo(data);
    else setBrandBanner(data);
  };

  const addNotification = (userId: string, message: string, type: 'success' | 'error' | 'info') => {
    const newNotif: Notification = {
      id: Math.random().toString(36).substr(2, 9),
      userId,
      message,
      type,
      date: new Date().toLocaleString('pt-BR'),
      read: false
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  const markNotificationsAsRead = () => {
    if (!user) return;
    setNotifications(prev => prev.map(n => n.userId === user.id ? { ...n, read: true } : n));
  };

  const handleLogin = (email: string, name: string) => {
    if (!email.toLowerCase().endsWith('@mectria.com')) return;
    
    const memberIndex = members.findIndex(m => m.name === name);
    let currentUser: User;

    if (memberIndex !== -1) {
      const existing = members[memberIndex];
      currentUser = { 
        ...existing, 
        email: email,
        avatar: existing.email === '' ? `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(email)}` : existing.avatar
      };
      setMembers(prev => {
        const next = [...prev];
        next[memberIndex] = currentUser;
        return next;
      });
    } else {
      currentUser = {
        id: `custom-${Math.random().toString(36).substr(2, 5)}`,
        name,
        email,
        tokens: 0,
        isAdmin: false,
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(email)}`
      };
      setMembers(prev => [...prev, currentUser]);
    }
    setUser(currentUser);
    setView('store');
  };

  const handleLogout = () => {
    setUser(null);
    setView('store');
  };

  const handleUpdateAvatar = (newAvatar: string) => {
    if (!user) return;
    const updatedUser = { ...user, avatar: newAvatar };
    setUser(updatedUser);
    setMembers(prev => prev.map(m => m.id === user.id ? updatedUser : m));
  };

  const placeOrder = (product: Product) => {
    if (!user) return;
    if (user.tokens < product.price) {
      alert('Tokens insuficientes.');
      return;
    }

    const newOrder: Order = {
      id: Math.random().toString(36).substr(2, 9),
      userId: user.id,
      userName: user.name,
      productId: product.id,
      productName: product.name,
      tokensSpent: product.price,
      status: OrderStatus.PENDING,
      date: new Date().toLocaleString('pt-BR')
    };

    setOrders(prev => [...prev, newOrder]);
    const updatedUser = { ...user, tokens: user.tokens - product.price };
    setUser(updatedUser);
    setMembers(prev => prev.map(m => m.id === user.id ? updatedUser : m));
    alert('Pedido registrado! Aguarde a aprovação do administrador.');
  };

  const approveOrder = (orderId: string) => {
    const order = orders.find(o => o.id === orderId);
    if (!order) return;
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: OrderStatus.APPROVED } : o));
    addNotification(order.userId, `Seu pedido de "${order.productName}" foi APROVADO! 🎉`, 'success');
  };

  const rejectOrder = (orderId: string) => {
    const order = orders.find(o => o.id === orderId);
    if (!order) return;

    setMembers(prev => prev.map(m => {
      if (m.id === order.userId) {
        const updated = { ...m, tokens: m.tokens + order.tokensSpent };
        if (user?.id === m.id) setUser(updated);
        return updated;
      }
      return m;
    }));

    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: OrderStatus.REJECTED } : o));
    addNotification(order.userId, `Infelizmente seu pedido de "${order.productName}" foi RECUSADO. Seus tokens foram devolvidos.`, 'error');
  };

  const updateMemberTokens = (memberId: string, amount: number) => {
    setMembers(prev => prev.map(m => {
      if (m.id === memberId) {
        const updated = { ...m, tokens: Math.max(0, m.tokens + amount) };
        if (user?.id === m.id) setUser(updated);
        return updated;
      }
      return m;
    }));
  };

  const toggleAdmin = (memberId: string) => {
    setMembers(prev => prev.map(m => {
      if (m.id === memberId) {
        const updated = { ...m, isAdmin: !m.isAdmin };
        if (user?.id === m.id) setUser(updated);
        return updated;
      }
      return m;
    }));
  };

  if (!isReady) return null;

  return (
    <div className="min-h-screen transition-colors duration-300">
      {!user ? (
        <Login 
          onLogin={handleLogin} 
          onUpdateLogo={(data) => handleUpdateBrandAsset('logo', data)} 
          currentLogo={brandLogo} 
          darkMode={darkMode}
          onToggleDarkMode={toggleDarkMode}
        />
      ) : (
        <Layout 
          user={user} 
          currentView={view} 
          notifications={notifications.filter(n => n.userId === user.id)}
          brandLogo={brandLogo}
          darkMode={darkMode}
          onViewChange={setView} 
          onLogout={handleLogout}
          onReadNotifications={markNotificationsAsRead}
          onUpdateLogo={(data) => handleUpdateBrandAsset('logo', data)}
          onToggleDarkMode={toggleDarkMode}
        >
          {view === 'store' && (
            <Store 
              products={products} 
              userTokens={user.tokens} 
              onBuy={placeOrder} 
              brandBanner={brandBanner}
              onUpdateBanner={(data) => handleUpdateBrandAsset('banner', data)}
            />
          )}
          {view === 'profile' && (
            <Profile 
              user={user} 
              orders={orders.filter(o => o.userId === user.id)} 
              onUpdateAvatar={handleUpdateAvatar} 
            />
          )}
          {view === 'admin' && user.isAdmin && (
            <AdminPanel 
              members={members} 
              orders={orders} 
              products={products}
              onApprove={approveOrder}
              onReject={rejectOrder}
              onUpdateTokens={updateMemberTokens}
              onToggleAdmin={toggleAdmin}
              onUpdateProducts={setProducts}
            />
          )}
        </Layout>
      )}
    </div>
  );
};

export default App;
