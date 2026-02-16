
import React, { useState, useEffect, useRef } from 'react';
import { LogIn, User as UserIcon, ShieldAlert, ArrowRight, Save, Search, Check, Camera, Image as ImageIcon, Sun, Moon } from 'lucide-react';
import { OFFICIAL_MEMBERS_LIST, MECTRIA_LOGO_SVG } from '../constants';
import { compressImage } from '../utils/image';

interface LoginProps {
  onLogin: (email: string, name: string) => void;
  onUpdateLogo: (data: string) => void;
  currentLogo: string | null;
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

export const Login: React.FC<LoginProps> = ({ onLogin, onUpdateLogo, currentLogo, darkMode, onToggleDarkMode }) => {
  const [step, setStep] = useState<'welcome' | 'email' | 'accounts'>('welcome');
  const [email, setEmail] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [selectedName, setSelectedName] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [rememberMe, setRememberMe] = useState(true);

  const [savedAccounts, setSavedAccounts] = useState<{email: string, name: string}[]>([]);
  const suggestionsRef = useRef<HTMLDivElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem('mectria_saved_accounts');
    if (saved) {
      const parsed = JSON.parse(saved);
      setSavedAccounts(parsed);
      if (parsed.length > 0) setStep('accounts');
    }
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (suggestionsRef.current && !suggestionsRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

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

  const filteredNames = OFFICIAL_MEMBERS_LIST.filter(name => 
    name.toLowerCase().includes(nameInput.toLowerCase())
  ).slice(0, 5);

  const validateAndLogin = (targetEmail: string, targetName: string) => {
    if (!targetEmail.toLowerCase().endsWith('@mectria.com')) {
      setError('Apenas endereços @mectria.com podem acessar esta plataforma.');
      return;
    }
    
    if (!OFFICIAL_MEMBERS_LIST.includes(targetName)) {
      setError('Por favor, selecione seu nome oficial da lista.');
      return;
    }
    
    setLoading(true);
    setError('');

    if (rememberMe) {
      const updatedAccounts = [
        { email: targetEmail, name: targetName },
        ...savedAccounts.filter(a => a.email !== targetEmail)
      ].slice(0, 3);
      
      localStorage.setItem('mectria_saved_accounts', JSON.stringify(updatedAccounts));
    }

    setTimeout(() => {
      onLogin(targetEmail, targetName);
      setLoading(false);
    }, 1200);
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    validateAndLogin(email, selectedName);
  };

  const handleSelectName = (name: string) => {
    setSelectedName(name);
    setNameInput(name);
    setShowSuggestions(false);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-gray-50 dark:bg-[#0a0a0a] relative overflow-hidden transition-colors duration-300">
      
      <div className="absolute top-6 right-6 z-50">
        <button 
          onClick={onToggleDarkMode}
          className="p-3 rounded-2xl bg-white dark:bg-[#121212] border border-gray-100 dark:border-[#222] text-gray-400 hover:text-[#8B0000] dark:hover:text-red-500 shadow-sm transition-all"
        >
          {darkMode ? <Sun size={20} /> : <Moon size={20} />}
        </button>
      </div>

      <div className="absolute top-1/2 left-1/2 -translate-x-[260px] -translate-y-[240px] z-0 hidden lg:block animate-bounce-subtle">
        <div 
          className="w-44 h-44 cursor-pointer group relative"
          onClick={() => logoInputRef.current?.click()}
        >
          {currentLogo ? (
            <div className="w-full h-full bg-white dark:bg-[#121212] rounded-full p-4 shadow-2xl border border-gray-100 dark:border-[#222] flex items-center justify-center overflow-hidden">
              <img src={currentLogo} alt="Logo" className="w-full h-full object-contain" />
            </div>
          ) : (
            <div className="w-full h-full border-4 border-dashed border-gray-200 dark:border-gray-800 rounded-full flex flex-col items-center justify-center text-gray-300 dark:text-gray-700 hover:border-[#8B0000] dark:hover:border-red-500 hover:text-[#8B0000] dark:hover:text-red-500 transition-all bg-white/50 dark:bg-[#121212]/50">
              <Camera size={32} />
              <span className="text-[10px] font-black uppercase mt-2">Logo Empresa</span>
            </div>
          )}
          <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 rounded-full flex items-center justify-center transition-all">
            <span className="text-white text-[8px] font-black uppercase tracking-widest bg-[#8B0000] px-2 py-1 rounded-full">Alterar Foto</span>
          </div>
          <input type="file" ref={logoInputRef} className="hidden" accept="image/png, image/jpeg" onChange={handleLogoUpload} />
        </div>
      </div>

      <div className="max-w-[420px] w-full bg-white dark:bg-[#121212] rounded-[2.5rem] shadow-[0_30px_60px_rgba(0,0,0,0.12)] border border-gray-100 dark:border-[#222] overflow-hidden relative z-10 transition-colors">
        {loading && <div className="h-1 bg-red-100 dark:bg-red-950 overflow-hidden"><div className="h-full bg-[#8B0000] dark:bg-red-600 animate-progress w-full origin-left"></div></div>}
        
        <div className="p-10 space-y-6">
          <div className="flex flex-col items-center text-center">
            <div 
              className="w-16 h-16 mb-4 cursor-pointer hover:scale-105 transition-transform"
              onClick={() => logoInputRef.current?.click()}
            >
              {currentLogo ? (
                <img src={currentLogo} alt="Logo" className="w-full h-full object-contain" />
              ) : (
                MECTRIA_LOGO_SVG
              )}
            </div>
            <h1 className="text-3xl font-black text-gray-900 dark:text-gray-100 tracking-tighter leading-tight">
              Lojinha <br />
              <span className="text-[#8B0000] dark:text-red-500">MecTRIA</span>
            </h1>
            <p className="text-gray-400 dark:text-gray-500 mt-2 text-xs font-medium tracking-wide uppercase">Portal do Colaborador</p>
          </div>

          {error && (
            <div className="bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900 text-red-700 dark:text-red-400 p-4 rounded-2xl flex items-start space-x-3 text-sm animate-shake">
              <ShieldAlert className="shrink-0 mt-0.5" size={18} />
              <span>{error}</span>
            </div>
          )}

          {step === 'accounts' && (
            <div className="space-y-4">
              <p className="text-[10px] font-black text-gray-300 dark:text-gray-700 uppercase tracking-[0.2em] mb-2 text-center">Escolha sua conta</p>
              {savedAccounts.map((acc) => (
                <button
                  key={acc.email}
                  onClick={() => validateAndLogin(acc.email, acc.name)}
                  className="w-full flex items-center p-4 border border-gray-100 dark:border-[#222] rounded-3xl hover:bg-gray-50 dark:hover:bg-[#1a1a1a] transition-all group"
                >
                  <div className="w-12 h-12 rounded-2xl bg-gray-50 dark:bg-[#1a1a1a] flex items-center justify-center text-[#8B0000] dark:text-red-500 font-black text-xl border border-gray-100 dark:border-[#222] group-hover:bg-[#8B0000] group-hover:text-white transition-colors">
                    {acc.name[0]}
                  </div>
                  <div className="ml-4 text-left">
                    <div className="text-sm font-black text-gray-900 dark:text-gray-100">{acc.name}</div>
                    <div className="text-xs text-gray-400 dark:text-gray-500">{acc.email}</div>
                  </div>
                </button>
              ))}
              <button 
                onClick={() => setStep('email')}
                className="w-full flex items-center p-4 border border-dashed border-gray-200 dark:border-gray-800 rounded-3xl text-gray-400 dark:text-gray-600 hover:bg-gray-50 dark:hover:bg-[#1a1a1a] hover:text-gray-600 dark:hover:text-gray-400 text-sm font-bold transition-all"
              >
                <div className="w-12 h-12 flex items-center justify-center">
                  <UserIcon size={24} />
                </div>
                <span className="ml-1">Acessar outra conta</span>
              </button>
            </div>
          )}

          {step !== 'accounts' && (
            <form onSubmit={handleManualSubmit} className="space-y-4">
              <div className="space-y-3 relative" ref={suggestionsRef}>
                <div className="relative">
                  <input 
                    type="text" 
                    placeholder="Busque seu nome na lista..."
                    className={`w-full px-6 py-4 bg-gray-50 dark:bg-[#1a1a1a] border border-transparent rounded-2xl focus:bg-white dark:focus:bg-[#121212] focus:ring-2 focus:ring-[#8B0000] dark:focus:ring-red-600 outline-none transition-all placeholder:text-gray-300 dark:placeholder:text-gray-700 text-sm font-bold text-gray-900 dark:text-gray-100 ${selectedName === nameInput && nameInput !== '' ? 'border-green-100 dark:border-green-900/30 ring-1 ring-green-100 dark:ring-green-900/30' : ''}`}
                    value={nameInput}
                    onChange={(e) => {
                      setNameInput(e.target.value);
                      setShowSuggestions(true);
                      if (selectedName !== e.target.value) setSelectedName('');
                    }}
                    onFocus={() => setShowSuggestions(true)}
                    required
                  />
                  {selectedName === nameInput && nameInput !== '' && (
                    <Check className="absolute right-4 top-1/2 -translate-y-1/2 text-green-500" size={18} />
                  )}
                  {!selectedName && <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-200 dark:text-gray-800" size={18} />}
                </div>

                {showSuggestions && nameInput.length > 0 && !selectedName && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-[#1a1a1a] border border-gray-100 dark:border-[#222] rounded-2xl shadow-xl z-20 overflow-hidden animate-in fade-in slide-in-from-top-1">
                    {filteredNames.length > 0 ? (
                      filteredNames.map((name) => (
                        <button
                          key={name}
                          type="button"
                          onClick={() => handleSelectName(name)}
                          className="w-full px-6 py-3 text-left text-sm font-bold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-[#222] hover:text-[#8B0000] dark:hover:text-red-500 transition-colors flex items-center justify-between"
                        >
                          {name}
                          <ArrowRight size={14} className="opacity-0 group-hover:opacity-100" />
                        </button>
                      ))
                    ) : (
                      <div className="px-6 py-4 text-xs font-bold text-gray-300 dark:text-gray-700 uppercase tracking-widest text-center">Nenhum membro encontrado</div>
                    )}
                  </div>
                )}

                <input 
                  type="email" 
                  placeholder="e-mail@mectria.com"
                  className="w-full px-6 py-4 bg-gray-50 dark:bg-[#1a1a1a] border border-transparent rounded-2xl focus:bg-white dark:focus:bg-[#121212] focus:ring-2 focus:ring-[#8B0000] dark:focus:ring-red-600 outline-none transition-all placeholder:text-gray-300 dark:placeholder:text-gray-700 text-sm font-bold text-gray-900 dark:text-gray-100"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="flex items-center gap-2 px-1">
                <button 
                  type="button"
                  onClick={() => setRememberMe(!rememberMe)}
                  className="flex items-center gap-2 group cursor-pointer"
                >
                  <div className={`w-5 h-5 rounded-md border-2 transition-all flex items-center justify-center ${rememberMe ? 'bg-[#8B0000] border-[#8B0000]' : 'border-gray-200 dark:border-gray-800 bg-white dark:bg-[#1a1a1a]'}`}>
                    {rememberMe && <CheckIcon />}
                  </div>
                  <span className="text-xs font-bold text-gray-400 dark:text-gray-600 group-hover:text-gray-600 dark:group-hover:text-gray-400">Permanecer conectado</span>
                </button>
              </div>

              <div className="flex items-center justify-between pt-4">
                {savedAccounts.length > 0 && (
                  <button 
                    type="button"
                    onClick={() => setStep('accounts')}
                    className="text-gray-300 dark:text-gray-700 text-xs font-black uppercase tracking-widest hover:text-[#8B0000] dark:hover:text-red-500 transition-colors"
                  >
                    Voltar
                  </button>
                )}
                <button 
                  type="submit"
                  disabled={loading || !selectedName}
                  className="ml-auto bg-[#8B0000] dark:bg-red-700 text-white px-10 py-4 rounded-2xl font-black flex items-center hover:bg-black transition-all shadow-xl shadow-red-100 dark:shadow-none disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Validando...' : 'Entrar'}
                  {!loading && <ArrowRight size={20} className="ml-2" />}
                </button>
              </div>
            </form>
          )}

          <div className="text-[10px] text-gray-300 dark:text-gray-700 leading-relaxed pt-8 border-t border-gray-50 dark:border-[#222] text-center font-bold uppercase tracking-widest transition-colors">
            MecTRIA JUNIOR &copy; 2024
          </div>
        </div>
      </div>

      <style>{`
        @keyframes progress {
          0% { transform: scaleX(0); }
          50% { transform: scaleX(0.5); }
          100% { transform: scaleX(1); }
        }
        .animate-progress {
          animation: progress 1.2s infinite ease-in-out;
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }
        .animate-shake {
          animation: shake 0.2s ease-in-out 0s 2;
        }
        @keyframes bounce-subtle {
          0%, 100% { transform: translateY(0) rotate(-2deg); }
          50% { transform: translateY(-8px) rotate(2deg); }
        }
        .animate-bounce-subtle {
          animation: bounce-subtle 4s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};

const CheckIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
);
