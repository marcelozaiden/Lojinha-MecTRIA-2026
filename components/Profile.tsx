
import React, { useRef } from 'react';
import { User, Order, OrderStatus } from '../types';
import { Wallet, Clock, CheckCircle, XCircle, Camera } from 'lucide-react';

interface ProfileProps {
  user: User;
  orders: Order[];
  onUpdateAvatar: (newAvatar: string) => void;
}

export const Profile: React.FC<ProfileProps> = ({ user, orders, onUpdateAvatar }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onUpdateAvatar(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const getStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case OrderStatus.PENDING:
        return (
          <span className="bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-500 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center">
            <Clock size={10} className="mr-1" /> PENDENTE
          </span>
        );
      case OrderStatus.APPROVED:
        return (
          <span className="bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-500 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center">
            <CheckCircle size={10} className="mr-1" /> APROVADO
          </span>
        );
      case OrderStatus.REJECTED:
        return (
          <span className="bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-500 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center">
            <XCircle size={10} className="mr-1" /> RECUSADO
          </span>
        );
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 transition-colors duration-300">
      <div className="flex flex-col items-center text-center py-6">
        <div 
          className="relative group cursor-pointer"
          onClick={handleAvatarClick}
        >
          <img 
            src={user.avatar} 
            alt={user.name} 
            className="w-32 h-32 rounded-full border-4 border-white dark:border-[#222] shadow-lg bg-gray-100 dark:bg-[#1a1a1a] object-cover"
          />
          <div className="absolute inset-0 bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <Camera className="text-white" size={32} />
          </div>
          <div className="absolute bottom-1 right-1 bg-[#8B0000] text-white p-1.5 rounded-full border-2 border-white dark:border-[#121212]">
            <ShieldCheckIcon />
          </div>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            className="hidden" 
            accept="image/*"
          />
        </div>
        <h2 className="mt-4 text-2xl font-bold text-gray-900 dark:text-gray-100">{user.name}</h2>
        <p className="text-gray-500 dark:text-gray-400 font-medium">ID: #{user.id.toUpperCase()}</p>
        <p className="text-gray-400 dark:text-gray-500 text-sm">{user.email}</p>
        <button 
          onClick={handleAvatarClick}
          className="mt-2 text-[10px] font-black text-[#8B0000] dark:text-red-500 uppercase tracking-widest hover:underline"
        >
          Trocar Foto
        </button>
      </div>

      <div className="bg-white dark:bg-[#121212] rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-[#222] flex items-center justify-between">
        <div className="space-y-1">
          <p className="text-sm text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wider">Saldo Atual</p>
          <p className="text-3xl font-black text-[#8B0000] dark:text-red-500">{user.tokens} <span className="text-sm font-bold">Tokens</span></p>
        </div>
        <div className="w-14 h-14 bg-red-50 dark:bg-red-950/20 rounded-xl flex items-center justify-center text-[#8B0000] dark:text-red-500">
          <Wallet size={28} />
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between px-2">
          <h3 className="font-bold text-lg text-gray-800 dark:text-gray-200">Histórico de Pedidos</h3>
        </div>

        <div className="space-y-3">
          {orders.length === 0 ? (
            <div className="bg-white dark:bg-[#121212] rounded-xl p-10 text-center border border-dashed border-gray-200 dark:border-gray-800">
              <ShoppingBagIcon className="mx-auto text-gray-300 dark:text-gray-700 mb-2" />
              <p className="text-gray-400 dark:text-gray-600">Você ainda não fez nenhum pedido.</p>
            </div>
          ) : (
            orders.slice().reverse().map((order) => (
              <div key={order.id} className="bg-white dark:bg-[#121212] rounded-xl p-4 shadow-sm border border-gray-100 dark:border-[#222] flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-gray-50 dark:bg-[#1a1a1a] rounded-lg flex items-center justify-center text-gray-400 dark:text-gray-600">
                    <ShoppingBagIcon />
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-800 dark:text-gray-200">{order.productName}</h4>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{order.tokensSpent} Tokens • {order.date.split(',')[0]}</p>
                  </div>
                </div>
                <div>
                  {getStatusBadge(order.status)}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
      
      <div className="text-center pt-10">
        <p className="text-[10px] text-gray-300 dark:text-gray-700 font-mono tracking-tighter uppercase">Mectria App v2.5.0</p>
      </div>
    </div>
  );
};

const ShieldCheckIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
);

const ShoppingBagIcon = ({ className = "" }: { className?: string }) => (
  <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
);
