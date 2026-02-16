
import React, { useState, useRef, useEffect } from 'react';
import { User, Notification } from '../types';
import { ShoppingBag, User as UserIcon, ShieldCheck, LogOut, Bell, CheckCircle2, XCircle, Info, Upload, Sun, Moon } from 'lucide-react';
import { MECTRIA_LOGO_SVG } from '../constants';
import { compressImage } from '../utils/image';

interface LayoutProps {
  user: User;
  currentView: 'store' | 'profile' | 'admin';
  notifications: Notification[];
  brandLogo: string | null;
  darkMode: boolean;
  onViewChange: (view: 'store' | 'profile' | 'admin') => void;
  onLogout: () => void;
  onReadNotifications: () => void;
  onUpdateLogo: (data: string) => void;
  onToggleDarkMode: () => void;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ 
  user, 
  currentView, 
  notifications, 
  brandLogo,
  darkMode,
  onViewChange, 
  onLogout, 
  onReadNotifications, 
  onUpdateLogo,
  onToggleDarkMode,
  children 
}) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const unreadCount = notifications.filter(n => !n.read).length;
  const dropdownRef = useRef<HTMLDivElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleToggleNotifications = () => {
    if (!showNotifications) {
      onReadNotifications();
    }
    setShowNotifications(!showNotifications);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const compressed = await compressImage(reader.result as string, 400, 400);
        onUpdateLogo(compressed);
      };
      reader.readAsDataURL(file);
    }
  };

  const getNotifIcon = (type: Notification['type']) => {
    switch(type) {
      case 'success': return <CheckCircle2 className="text-green-500" size={16} />;
      case 'error': return <XCircle className="text-red-500" size={16} />;
      default: return <Info className="text-blue-500" size={16} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-[#0a0a0a] pb-24 md:pb-0 transition-colors duration-300">
      <header className="bg-white dark:bg-[#121212] border-b border-gray-200 dark:border-[#222] sticky top-0 z-40 px-4 py-3 flex items-center justify-between transition-colors">
        <div className="flex items-center space-x-2">
          <div 
            className="w-10 h-10 flex items-center justify-center cursor-pointer group relative"
            onClick={() => logoInputRef.current?.click()}
            title="Clique para alterar o logo da empresa"
          >
            {brandLogo ? (
              <img src={brandLogo} alt="Empresa" className="w-full h-full object-contain" />
            ) : (
              MECTRIA_LOGO_SVG
            )}
            <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 rounded-lg flex items-center justify-center transition-opacity">
              <Upload size={14} className="text-white" />
            </div>
            <input type="file" ref={logoInputRef} className="hidden" accept="image/png, image/jpeg" onChange={handleLogoUpload} />
          </div>
          <span className="font-black text-lg text-gray-800 dark:text-gray-100 tracking-tighter leading-none hidden sm:block">
            Lojinha <span className="text-[#8B0000]">MecTRIA</span>
          </span>
        </div>
        
        <div className="flex items-center space-x-2 md:space-x-4">
          <button 
            onClick={onToggleDarkMode}
            className="p-2 rounded-xl text-gray-400 hover:text-[#8B0000] dark:hover:text-red-400 transition-all"
            title={darkMode ? "Ativar Modo Claro" : "Ativar Modo Noturno"}
          >
            {darkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          <div className="relative" ref={dropdownRef}>
            <button 
              onClick={handleToggleNotifications}
              className={`p-2 rounded-xl transition-all relative ${showNotifications ? 'bg-gray-100 dark:bg-[#1a1a1a] text-[#8B0000]' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'}`}
            >
              <Bell size={20} />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-red-600 text-white text-[10px] font-bold flex items-center justify-center rounded-full animate-pulse">
                  {unreadCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-[#1a1a1a] rounded-3xl shadow-2xl border border-gray-100 dark:border-[#222] overflow-hidden animate-in fade-in slide-in-from-top-2 z-50">
                <div className="p-4 border-b dark:border-[#222] bg-gray-50/50 dark:bg-[#121212] flex justify-between items-center">
                  <h4 className="font-black text-xs uppercase tracking-widest text-gray-500 dark:text-gray-400">Notificações</h4>
                  {unreadCount > 0 && <span className="text-[10px] font-bold text-[#8B0000] bg-red-50 dark:bg-red-950/30 px-2 py-0.5 rounded-full">{unreadCount} novas</span>}
                </div>
                <div className="max-h-96 overflow-y-auto no-scrollbar">
                  {notifications.length === 0 ? (
                    <div className="p-8 text-center text-gray-400 text-xs italic">Nenhuma notificação por enquanto.</div>
                  ) : (
                    notifications.map(notif => (
                      <div key={notif.id} className={`p-4 border-b dark:border-[#222] flex items-start gap-3 transition-colors ${!notif.read ? 'bg-red-50/30 dark:bg-red-900/10' : 'hover:bg-gray-50 dark:hover:bg-[#222]'}`}>
                        <div className="mt-0.5">{getNotifIcon(notif.type)}</div>
                        <div className="flex-1">
                          <p className="text-xs font-bold text-gray-800 dark:text-gray-200 leading-tight">{notif.message}</p>
                          <p className="text-[10px] text-gray-400 mt-1 font-medium">{notif.date}</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-col items-end">
            <span className="text-xs font-black text-gray-900 dark:text-gray-100 hidden md:block">{user.name}</span>
            <span className="text-[10px] md:text-xs text-[#8B0000] dark:text-red-500 font-black">{user.tokens} Tokens</span>
          </div>
          
          <button 
            onClick={onLogout}
            className="p-2 text-gray-300 dark:text-gray-600 hover:text-[#8B0000] dark:hover:text-red-500 transition-colors"
            title="Sair"
          >
            <LogOut size={18} />
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full p-4 md:p-6">
        {children}
      </main>

      {/* Navegação Inferior Aprimorada (Tabs Fixas no Mobile) */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white dark:bg-[#121212] border-t border-gray-200 dark:border-[#222] flex justify-around items-stretch py-1.5 z-30 md:top-16 md:bottom-auto md:left-auto md:right-4 md:flex-col md:w-16 md:h-fit md:rounded-full md:border-none md:shadow-lg md:py-4 transition-colors">
        <button 
          onClick={() => onViewChange('store')}
          className={`flex-1 md:flex-none flex flex-col items-center justify-center p-2 transition-all ${currentView === 'store' ? 'text-[#8B0000] dark:text-red-500' : 'text-gray-400 dark:text-gray-600'}`}
        >
          <ShoppingBag size={22} />
          <span className="text-[10px] mt-1 font-bold md:hidden">Loja</span>
          {currentView === 'store' && <div className="w-1 h-1 bg-[#8B0000] dark:bg-red-500 rounded-full mt-0.5 md:hidden"></div>}
        </button>
        
        <button 
          onClick={() => onViewChange('profile')}
          className={`flex-1 md:flex-none flex flex-col items-center justify-center p-2 transition-all ${currentView === 'profile' ? 'text-[#8B0000] dark:text-red-500' : 'text-gray-400 dark:text-gray-600'}`}
        >
          <UserIcon size={22} />
          <span className="text-[10px] mt-1 font-bold md:hidden">Perfil</span>
          {currentView === 'profile' && <div className="w-1 h-1 bg-[#8B0000] dark:bg-red-500 rounded-full mt-0.5 md:hidden"></div>}
        </button>

        {user.isAdmin && (
          <button 
            onClick={() => onViewChange('admin')}
            className={`flex-1 md:flex-none flex flex-col items-center justify-center p-2 transition-all ${currentView === 'admin' ? 'text-[#8B0000] dark:text-red-500' : 'text-gray-400 dark:text-gray-600'}`}
          >
            <ShieldCheck size={22} />
            <span className="text-[10px] mt-1 font-bold md:hidden">ADM</span>
            {currentView === 'admin' && <div className="w-1 h-1 bg-[#8B0000] dark:bg-red-500 rounded-full mt-0.5 md:hidden"></div>}
          </button>
        )}
      </nav>
    </div>
  );
};
