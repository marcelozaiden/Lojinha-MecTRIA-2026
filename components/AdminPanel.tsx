
import React, { useState, useRef } from 'react';
import { User, Order, Product, OrderStatus } from '../types';
import { Check, X, Plus, Minus, Settings, Package, History, Users, FileUp, Clock, AlertCircle, Trash2, Camera, Upload, UserCheck, UserPlus } from 'lucide-react';
import { compressImage } from '../utils/image';

interface AdminPanelProps {
  members: User[];
  orders: Order[];
  products: Product[];
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
  onUpdateTokens: (id: string, amount: number) => void;
  onToggleAdmin: (id: string) => void;
  onUpdateProducts: (products: Product[]) => void;
}

interface ImportResult {
  pdfIdentifier: string;
  matchedMemberName: string;
  memberId?: string;
  totalHours: number;
  tokensToGrant: number;
  matched: boolean;
  entryCount: number;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ 
  members, orders, products, onApprove, onReject, onUpdateTokens, onToggleAdmin, onUpdateProducts 
}) => {
  const [tab, setTab] = useState<'orders' | 'members' | 'products' | 'import'>('orders');
  const [isParsing, setIsParsing] = useState(false);
  const [importResults, setImportResults] = useState<ImportResult[]>([]);
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const productImageInputRef = useRef<HTMLInputElement>(null);
  
  const pendingOrders = orders.filter(o => o.status === OrderStatus.PENDING);

  const findMemberMatch = (identifier: string): User | undefined => {
    const id = identifier.toLowerCase().trim();
    const manualMap: Record<string, string> = {
      'arthur.jordao': 'Arthur Menezes Jordão',
      'joao luiz m': 'João Luiz Mateus de Lima',
      'joao.freitas': 'João Guilherme Freitas',
      'vinicius.gomes': 'Vinícius da Silva Gomes',
      'joao.rincon': 'João Gabriel Alves Rincon',
      'leo quereguini': 'Léo Victor Quereguini',
      'joaopedrohonorato': 'João Pedro Honorato Pinto Teixeira',
      'jose.araujo': 'José Eduardo dos Santos Araujo',
      'joao.ramos': 'João Vitor Ramos da Silveira',
      'gabriel.falcao': 'Gabriel Falcão de Araújo',
      'victoria.pessoa': 'Victória Graça Baldoíno Pessoa',
    };

    if (manualMap[id]) {
      const targetOfficialName = manualMap[id].toLowerCase();
      const match = members.find(m => m.name.toLowerCase() === targetOfficialName);
      if (match) return match;
    }

    let match = members.find(m => m.name.toLowerCase() === id);
    if (match) return match;

    match = members.find(m => {
      const emailPrefix = m.email.split('@')[0].toLowerCase();
      return emailPrefix === id && emailPrefix !== '';
    });
    if (match) return match;

    match = members.find(m => {
      const parts = id.split(/[\s.]+/);
      const memberName = m.name.toLowerCase();
      const matches = parts.filter(p => p.length > 2 && memberName.includes(p));
      return matches.length >= 2 || (parts.length === 1 && memberName.includes(parts[0]));
    });

    return match;
  };

  const processClockifyPDF = async (file: File) => {
    setIsParsing(true);
    try {
      const arrayBuffer = await file.arrayBuffer();
      // @ts-ignore
      const pdfjsLib = window['pdfjs-dist/build/pdf'];
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      
      let fullText = '';
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        fullText += textContent.items.map((item: any) => item.str).join(' ') + '\n';
      }

      const entryRegex = /(\d{1,4}:\d{2}:\d{2})\s+(?:\d{2}:\d{2}(?::\d{2})?\s+-\s+\d{2}:\d{2}(?::\d{2})?(?:\s+\+\d+)?)\s+([\s\S]+?)\s+0,00\s+BRL/g;
      const userStats: Record<string, { hours: number, count: number }> = {};
      
      let match;
      while ((match = entryRegex.exec(fullText)) !== null) {
        const durationStr = match[1];
        const userIdentifier = match[2].trim().split('\n').pop()?.trim() || match[2].trim();
        const parts = durationStr.split(':').map(Number);
        let hoursDecimal = 0;
        if (parts.length === 3) {
          hoursDecimal = parts[0] + (parts[1] / 60) + (parts[2] / 3600);
        }

        if (!userStats[userIdentifier]) {
          userStats[userIdentifier] = { hours: 0, count: 0 };
        }
        userStats[userIdentifier].hours += hoursDecimal;
        userStats[userIdentifier].count += 1;
      }

      const finalResults: ImportResult[] = Object.entries(userStats).map(([idInPdf, stats]) => {
        const matchedMember = findMemberMatch(idInPdf);
        const hours = parseFloat(stats.hours.toFixed(2));
        return {
          pdfIdentifier: idInPdf,
          matchedMemberName: matchedMember ? matchedMember.name : idInPdf,
          memberId: matchedMember?.id,
          totalHours: hours,
          tokensToGrant: Math.floor(hours * 0.4), 
          matched: !!matchedMember,
          entryCount: stats.count
        };
      });

      setImportResults(finalResults.sort((a, b) => Number(b.matched) - Number(a.matched)));
    } catch (error) {
      console.error(error);
      alert("Falha ao processar o PDF.");
    } finally {
      setIsParsing(false);
    }
  };

  const applyImportedTokens = () => {
    const onlyMatched = importResults.filter(r => r.matched && r.memberId);
    if (onlyMatched.length === 0) return;
    onlyMatched.forEach(res => onUpdateTokens(res.memberId!, res.tokensToGrant));
    alert(`Sucesso! ${onlyMatched.length} membros receberam seus tokens.`);
    setImportResults([]);
    setTab('members');
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    const { id, name, price, image } = editingProduct;
    if (!name || !price || !image) {
      alert("Preencha todos os campos.");
      return;
    }
    if (id) {
      onUpdateProducts(products.map(p => p.id === id ? (editingProduct as Product) : p));
    } else {
      const newProduct: Product = {
        ...editingProduct as Product,
        id: products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1
      };
      onUpdateProducts([...products, newProduct]);
    }
    setEditingProduct(null);
  };

  const handleDeleteProduct = (id: number) => {
    if (window.confirm("Remover produto?")) {
      onUpdateProducts(products.filter(p => p.id !== id));
      setEditingProduct(null);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const compressed = await compressImage(reader.result as string, 500, 500);
        setEditingProduct(prev => prev ? { ...prev, image: compressed } : null);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-6 transition-colors duration-300">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Painel Administrativo</h2>
        {/* Abas adaptadas para Grid no Mobile */}
        <div className="grid grid-cols-2 sm:flex bg-gray-100 dark:bg-[#121212] p-1.5 rounded-2xl border dark:border-[#222] gap-1.5 w-full sm:w-auto">
          <button 
            onClick={() => setTab('orders')} 
            className={`px-4 py-3 sm:py-2 rounded-xl text-xs font-bold flex flex-col sm:flex-row items-center justify-center transition-all ${tab === 'orders' ? 'bg-white dark:bg-[#222] shadow-sm text-[#8B0000] dark:text-red-500' : 'text-gray-500 dark:text-gray-600'}`}
          >
            <History size={14} className="sm:mr-1.5 mb-1 sm:mb-0" /> 
            <span>Pedidos</span>
            {pendingOrders.length > 0 && <span className="sm:ml-1 mt-1 sm:mt-0 px-1.5 py-0.5 bg-red-600 text-white text-[9px] rounded-full">{pendingOrders.length}</span>}
          </button>
          
          <button 
            onClick={() => setTab('members')} 
            className={`px-4 py-3 sm:py-2 rounded-xl text-xs font-bold flex flex-col sm:flex-row items-center justify-center transition-all ${tab === 'members' ? 'bg-white dark:bg-[#222] shadow-sm text-[#8B0000] dark:text-red-500' : 'text-gray-500 dark:text-gray-600'}`}
          >
            <Users size={14} className="sm:mr-1.5 mb-1 sm:mb-0" /> 
            <span>Membros</span>
          </button>
          
          <button 
            onClick={() => setTab('import')} 
            className={`px-4 py-3 sm:py-2 rounded-xl text-xs font-bold flex flex-col sm:flex-row items-center justify-center transition-all ${tab === 'import' ? 'bg-white dark:bg-[#222] shadow-sm text-[#8B0000] dark:text-red-500' : 'text-gray-500 dark:text-gray-600'}`}
          >
            <FileUp size={14} className="sm:mr-1.5 mb-1 sm:mb-0" /> 
            <span className="text-center">Importar</span>
          </button>
          
          <button 
            onClick={() => setTab('products')} 
            className={`px-4 py-3 sm:py-2 rounded-xl text-xs font-bold flex flex-col sm:flex-row items-center justify-center transition-all ${tab === 'products' ? 'bg-white dark:bg-[#222] shadow-sm text-[#8B0000] dark:text-red-500' : 'text-gray-500 dark:text-gray-600'}`}
          >
            <Package size={14} className="sm:mr-1.5 mb-1 sm:mb-0" /> 
            <span>Produtos</span>
          </button>
        </div>
      </div>

      {tab === 'import' && (
        <div className="space-y-6 animate-in fade-in">
          <div className="bg-white dark:bg-[#121212] p-8 rounded-3xl border border-dashed border-gray-200 dark:border-gray-800 text-center space-y-4">
            <div className="mx-auto w-16 h-16 bg-red-50 dark:bg-red-950/20 rounded-2xl flex items-center justify-center text-[#8B0000] dark:text-red-500">
              <Clock size={32} />
            </div>
            <div className="max-w-md mx-auto">
              <h3 className="text-xl font-bold dark:text-gray-100">Conversor Clockify → Tokens</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">Taxa atual: <b>1 hora = 0.4 tokens</b></p>
            </div>
            <input 
              type="file" 
              accept="application/pdf" 
              className="hidden" 
              ref={fileInputRef} 
              onChange={(e) => e.target.files?.[0] && processClockifyPDF(e.target.files[0])} 
            />
            <button 
              onClick={() => fileInputRef.current?.click()} 
              disabled={isParsing}
              className="bg-[#8B0000] dark:bg-red-700 text-white px-8 py-4 rounded-2xl font-black shadow-lg disabled:opacity-50 flex items-center mx-auto"
            >
              {isParsing ? 'Processando PDF...' : 'Selecionar Relatório PDF'}
            </button>
          </div>

          {importResults.length > 0 && (
            <div className="bg-white dark:bg-[#121212] rounded-3xl overflow-hidden border border-gray-100 dark:border-[#222] shadow-xl animate-in slide-in-from-bottom-4">
              <div className="p-6 border-b dark:border-[#222] flex items-center justify-between bg-gray-50/50 dark:bg-[#1a1a1a]">
                <h3 className="font-black text-gray-800 dark:text-gray-100 uppercase tracking-widest text-sm">Resumo (Fator 0.4)</h3>
                <span className="text-xs font-bold text-gray-400">{importResults.length} usuários</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-gray-50 dark:bg-[#1a1a1a] border-b dark:border-[#222]">
                    <tr>
                      <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400">Identificador PDF</th>
                      <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-gray-400">Membro</th>
                      <th className="px-6 py-4 text-center text-[10px] font-black uppercase tracking-widest text-gray-400">Horas</th>
                      <th className="px-6 py-4 text-right text-[10px] font-black uppercase tracking-widest text-gray-400">Tokens (+)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y dark:divide-[#222]">
                    {importResults.map((res, i) => (
                      <tr key={i} className={`hover:bg-gray-50 dark:hover:bg-[#1a1a1a] transition-colors ${!res.matched ? 'bg-yellow-50/30 dark:bg-yellow-900/10' : ''}`}>
                        <td className="px-6 py-4">
                          <code className="text-xs bg-gray-100 dark:bg-[#222] text-gray-800 dark:text-gray-300 px-2 py-1 rounded font-mono">{res.pdfIdentifier}</code>
                        </td>
                        <td className="px-6 py-4">
                          {res.matched ? (
                            <div className="flex items-center text-green-600 dark:text-green-500 font-bold text-sm">
                              <UserCheck size={14} className="mr-2" /> {res.matchedMemberName}
                            </div>
                          ) : (
                            <div className="flex items-center text-gray-400 dark:text-gray-600 italic text-sm">
                              <AlertCircle size={14} className="mr-2" /> Não identificado
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4 text-center font-medium text-gray-600 dark:text-gray-400">
                          {res.totalHours}h
                        </td>
                        <td className="px-6 py-4 text-right font-black text-[#8B0000] dark:text-red-500 text-lg">
                          {res.tokensToGrant}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="p-6 bg-gray-50 dark:bg-[#1a1a1a] flex flex-col md:flex-row justify-between items-center gap-4">
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Cálculo: (Total de Horas) × 0.4, arredondado para baixo.
                </p>
                <div className="flex gap-4">
                  <button onClick={() => setImportResults([])} className="px-6 py-3 font-bold text-gray-500 dark:text-gray-400 uppercase text-xs tracking-widest">Descartar</button>
                  <button 
                    onClick={applyImportedTokens} 
                    className="bg-green-600 dark:bg-green-700 text-white px-10 py-4 rounded-2xl font-black shadow-lg shadow-green-100 dark:shadow-none flex items-center"
                  >
                    Confirmar Créditos <Check size={20} className="ml-2" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'orders' && (
        <div className="space-y-4">
          <h3 className="font-bold text-gray-700 dark:text-gray-300">Aprovação de Compras</h3>
          {pendingOrders.length === 0 ? (
            <div className="bg-white dark:bg-[#121212] p-12 text-center rounded-2xl border border-dashed dark:border-gray-800 text-gray-400 dark:text-gray-600">Sem pedidos pendentes.</div>
          ) : (
            pendingOrders.map(order => (
              <div key={order.id} className="bg-white dark:bg-[#121212] p-4 rounded-xl border dark:border-[#222] flex items-center justify-between shadow-sm">
                <div>
                  <div className="font-bold text-gray-900 dark:text-gray-100">{order.userName}</div>
                  <div className="text-sm text-[#8B0000] dark:text-red-500 font-medium">{order.productName} ({order.tokensSpent} tokens)</div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => onReject(order.id)} className="p-2 text-red-600 dark:text-red-500 bg-red-50 dark:bg-red-950/20 rounded-lg"><X size={20} /></button>
                  <button onClick={() => onApprove(order.id)} className="p-2 text-green-600 dark:text-green-500 bg-green-50 dark:bg-green-950/20 rounded-lg"><Check size={20} /></button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'members' && (
        <div className="space-y-4">
          <h3 className="font-bold text-gray-700 dark:text-gray-300">Gerenciar Membros</h3>
          <div className="bg-white dark:bg-[#121212] rounded-2xl overflow-hidden border dark:border-[#222] shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-50 dark:bg-[#1a1a1a] border-b dark:border-[#222]">
                  <tr><th className="px-6 py-4 text-xs font-bold uppercase dark:text-gray-400">Membro</th><th className="px-6 py-4 text-xs font-bold uppercase dark:text-gray-400">Saldo</th><th className="px-6 py-4 text-xs font-bold uppercase dark:text-gray-400">Ações</th></tr>
                </thead>
                <tbody className="divide-y dark:divide-[#222]">
                  {members.map(member => (
                    <tr key={member.id}>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <img src={member.avatar} className="w-8 h-8 rounded-full object-cover shrink-0" />
                          <div className="min-w-0">
                            <div className="font-bold text-sm dark:text-gray-200 truncate">{member.name} {member.isAdmin && <span className="text-[8px] bg-[#8B0000] text-white px-1 rounded">ADM</span>}</div>
                            <div className="text-xs text-gray-400 dark:text-gray-500 truncate">{member.email || 'Email não vinculado'}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-black text-[#8B0000] dark:text-red-500">{member.tokens}</td>
                      <td className="px-6 py-4 flex gap-1">
                        <button onClick={() => onUpdateTokens(member.id, 5)} className="p-1.5 text-blue-600 dark:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-950/20 rounded"><Plus size={16} /></button>
                        <button onClick={() => onUpdateTokens(member.id, -5)} className="p-1.5 text-orange-600 dark:text-orange-500 hover:bg-orange-50 dark:hover:bg-orange-950/20 rounded"><Minus size={16} /></button>
                        <button onClick={() => onToggleAdmin(member.id)} className={`p-1.5 rounded ${member.isAdmin ? 'text-purple-600 dark:text-purple-500' : 'text-gray-400 dark:text-gray-600'}`}><Settings size={16} /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === 'products' && (
        <div className="space-y-4 animate-in fade-in">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-gray-700 dark:text-gray-300">Produtos da Loja</h3>
            <button 
              onClick={() => setEditingProduct({ name: '', price: 0, image: '' })}
              className="bg-[#8B0000] dark:bg-red-700 text-white text-xs font-bold px-4 py-2 rounded-lg flex items-center hover:bg-black transition-all"
            >
              <Plus size={16} className="mr-1" /> NOVO PRODUTO
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {products.map(product => (
              <div key={product.id} className="bg-white dark:bg-[#121212] p-3 rounded-xl border border-gray-100 dark:border-[#222] flex items-center space-x-4 group shadow-sm hover:shadow-md transition-all">
                <img src={product.image} className="w-16 h-16 rounded-lg object-cover bg-gray-50 dark:bg-[#1a1a1a]" />
                <div className="flex-1">
                  <div className="font-bold text-gray-900 dark:text-gray-100">{product.name}</div>
                  <div className="text-sm font-bold text-[#8B0000] dark:text-red-500">{product.price} tokens</div>
                </div>
                <button 
                  onClick={() => setEditingProduct(product)}
                  className="p-2 text-gray-300 dark:text-gray-700 hover:text-gray-600 dark:hover:text-gray-400 transition-colors"
                >
                  <Settings size={18} />
                </button>
              </div>
            ))}
          </div>

          {editingProduct && (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-white dark:bg-[#121212] w-full max-w-md rounded-[2.5rem] overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
                <div className="bg-[#8B0000] dark:bg-red-800 p-6 text-white flex justify-between items-center">
                  <h3 className="text-lg font-black tracking-tight">{editingProduct.id ? 'EDITAR PRODUTO' : 'NOVO PRODUTO'}</h3>
                  <button onClick={() => setEditingProduct(null)} className="hover:rotate-90 transition-transform"><X size={24} /></button>
                </div>
                <form onSubmit={handleSaveProduct} className="p-8 space-y-4">
                  <div className="space-y-4">
                    <div>
                      <label className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest block mb-1">Nome</label>
                      <input 
                        autoFocus
                        type="text" 
                        value={editingProduct.name}
                        onChange={e => setEditingProduct({...editingProduct, name: e.target.value})}
                        className="w-full px-4 py-3 bg-gray-50 dark:bg-[#1a1a1a] dark:text-gray-100 rounded-xl focus:ring-2 focus:ring-[#8B0000] outline-none font-bold transition-colors"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest block mb-1">Preço</label>
                      <input 
                        type="number" 
                        value={editingProduct.price || ''}
                        onChange={e => setEditingProduct({...editingProduct, price: parseInt(e.target.value) || 0})}
                        className="w-full px-4 py-3 bg-gray-50 dark:bg-[#1a1a1a] dark:text-gray-100 rounded-xl focus:ring-2 focus:ring-[#8B0000] outline-none font-bold transition-colors"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest block mb-1">Foto</label>
                      <div 
                        onClick={() => productImageInputRef.current?.click()}
                        className="w-full aspect-video bg-gray-50 dark:bg-[#1a1a1a] rounded-2xl border-2 border-dashed border-gray-200 dark:border-gray-800 flex flex-col items-center justify-center cursor-pointer overflow-hidden relative transition-colors"
                      >
                        {editingProduct.image ? <img src={editingProduct.image} className="w-full h-full object-cover" /> : <Camera size={32} className="text-gray-300 dark:text-gray-700" />}
                      </div>
                      <input type="file" className="hidden" ref={productImageInputRef} onChange={handleImageUpload} />
                    </div>
                  </div>
                  <div className="pt-4 flex gap-3">
                    {editingProduct.id && (
                      <button type="button" onClick={() => handleDeleteProduct(editingProduct.id!)} className="p-4 bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-500 rounded-2xl"><Trash2 size={20} /></button>
                    )}
                    <button type="submit" className="flex-1 bg-[#8B0000] dark:bg-red-700 text-white p-4 rounded-2xl font-black">SALVAR</button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
