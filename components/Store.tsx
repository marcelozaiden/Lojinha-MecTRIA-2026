
import React, { useRef } from 'react';
import { Product } from '../types';
import { Coins, Camera, Image as ImageIcon } from 'lucide-react';
import { compressImage } from '../utils/image';

interface StoreProps {
  products: Product[];
  userTokens: number;
  brandBanner: string | null;
  onBuy: (product: Product) => void;
  onUpdateBanner: (data: string) => void;
}

export const Store: React.FC<StoreProps> = ({ products, userTokens, brandBanner, onBuy, onUpdateBanner }) => {
  const bannerInputRef = useRef<HTMLInputElement>(null);

  const handleBannerUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const compressed = await compressImage(reader.result as string, 1200, 600);
        onUpdateBanner(compressed);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-6 relative transition-colors duration-300">
      <div 
        className="w-full h-48 md:h-64 rounded-[2.5rem] bg-gray-100 dark:bg-[#1a1a1a] overflow-hidden relative group cursor-pointer transition-all shadow-sm border border-gray-100 dark:border-[#222]"
        onClick={() => bannerInputRef.current?.click()}
      >
        {brandBanner ? (
          <img src={brandBanner} alt="Banner Empresa" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-gray-300 dark:text-gray-700">
            <ImageIcon size={48} className="mb-2" />
            <p className="font-bold text-sm">Adicionar Foto de Capa da Empresa</p>
          </div>
        )}
        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
          <div className="bg-white/90 dark:bg-black/90 backdrop-blur p-4 rounded-2xl flex items-center gap-2 font-black text-[#8B0000] dark:text-red-500 text-xs uppercase tracking-widest shadow-xl">
            <Camera size={18} /> Mudar Capa (PNG/JPG)
          </div>
        </div>
        <input type="file" ref={bannerInputRef} className="hidden" accept="image/png, image/jpeg" onChange={handleBannerUpload} />
      </div>

      <div className="bg-[#8B0000] dark:bg-[#600] rounded-2xl p-6 text-white shadow-lg overflow-hidden relative">
        <div className="relative z-10">
          <h1 className="text-xl opacity-80 font-medium">Seu saldo atual</h1>
          <div className="flex items-center space-x-3 mt-1">
            <Coins className="text-yellow-400" size={32} />
            <span className="text-4xl font-bold">{userTokens} Tokens</span>
          </div>
        </div>
        <div className="absolute right-[-20px] top-[-20px] w-40 h-40 bg-white/10 rounded-full blur-2xl"></div>
      </div>

      <div className="flex items-center justify-between relative z-10">
        <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">Produtos Disponíveis</h2>
        <span className="bg-gray-200 dark:bg-[#1a1a1a] text-gray-600 dark:text-gray-400 text-xs font-bold px-2.5 py-1 rounded-full">
          {products.length} Itens
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 relative z-10">
        {products.map((product) => (
          <div key={product.id} className="bg-white dark:bg-[#121212] rounded-xl shadow-sm border border-gray-100 dark:border-[#222] overflow-hidden group hover:shadow-md dark:hover:shadow-red-900/10 transition-shadow">
            <div className="aspect-square bg-gray-100 dark:bg-[#1a1a1a] relative overflow-hidden">
              <img 
                src={product.image} 
                alt={product.name}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
              />
            </div>
            <div className="p-4 space-y-3">
              <div>
                <h3 className="font-semibold text-gray-800 dark:text-gray-100 text-lg">{product.name}</h3>
                <div className="flex items-center text-[#8B0000] dark:text-red-500 font-bold">
                  <Coins size={16} className="mr-1" />
                  <span>{product.price} tokens</span>
                </div>
              </div>
              <button
                onClick={() => onBuy(product)}
                className={`w-full py-2.5 rounded-lg font-bold transition-colors ${
                  userTokens >= product.price 
                  ? 'bg-[#8B0000] dark:bg-red-700 text-white hover:bg-red-900' 
                  : 'bg-gray-100 dark:bg-[#1a1a1a] text-gray-400 dark:text-gray-600 cursor-not-allowed'
                }`}
                disabled={userTokens < product.price}
              >
                {userTokens >= product.price ? 'COMPRAR' : 'TOKENS INSUFICIENTES'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
