
import React, { useState, useEffect } from 'react';
import { UserProfile } from '../types';
import { translations } from '../services/translations';

interface SettingsProps {
  user: UserProfile | null;
  onUserChange: (user: UserProfile | null) => void;
}

const Settings: React.FC<SettingsProps> = ({ user, onUserChange }) => {
  const [lang, setLang] = useState(localStorage.getItem('app_language') || 'uz');
  const t = (translations as any)[lang];
  const [isSyncing, setIsSyncing] = useState(false);
  
  // Neural Config States
  const [temp, setTemp] = useState(Number(localStorage.getItem('neural_temp') || 0.7));
  const [thinkingBudget, setThinkingBudget] = useState(Number(localStorage.getItem('thinking_budget') || 2048));
  const [customKey, setCustomKey] = useState(localStorage.getItem('custom_gemini_key') || '');

  useEffect(() => {
    localStorage.setItem('neural_temp', temp.toString());
    localStorage.setItem('thinking_budget', thinkingBudget.toString());
    localStorage.setItem('custom_gemini_key', customKey);
  }, [temp, thinkingBudget, customKey]);

  const handleGoogleSync = async () => {
    setIsSyncing(true);
    await new Promise(r => setTimeout(r, 2000));
    const mockUser: UserProfile = {
      name: "Eldor Akromov",
      email: "eldor.ai.2026@cloud.com",
      avatar: "https://api.dicebear.com/7.x/pixel-art/svg?seed=Eldor&backgroundColor=6366f1",
      isPremium: true
    };
    onUserChange(mockUser);
    setIsSyncing(false);
  };

  const handleLangChange = (l: string) => {
    setLang(l);
    localStorage.setItem('app_language', l);
    window.location.reload();
  };

  const handleOpenKeySelector = async () => {
    // @ts-ignore
    if (window.aistudio && window.aistudio.openSelectKey) {
      // @ts-ignore
      await window.aistudio.openSelectKey();
    } else {
      alert("API kalitini tanlash tizimi hozircha mavjud emas.");
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-10 animate-in fade-in slide-in-from-bottom-8 duration-700">
      <div className="flex flex-col gap-2">
        <h1 className="text-4xl font-black text-white tracking-tight uppercase">
          {t.settings}
        </h1>
        <p className="text-gray-500 text-[10px] font-bold uppercase tracking-widest">System Configuration & Account</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Profile Section */}
        <div className="md:col-span-1 space-y-6">
          <div className="glass p-8 rounded-[2rem] border border-white/10 bg-white/5 space-y-6">
            <h2 className="text-[10px] font-black uppercase text-indigo-400 tracking-widest">Account</h2>
            {!user ? (
              <button onClick={handleGoogleSync} disabled={isSyncing} className="w-full py-4 rounded-xl bg-white text-black font-bold uppercase text-[10px] tracking-widest hover:scale-[1.02] transition-all flex items-center justify-center gap-3">
                {isSyncing ? "SYNCING..." : t.auth_google}
              </button>
            ) : (
              <div className="space-y-4">
                <div className="flex flex-col items-center gap-4 text-center">
                  <img src={user.avatar} className="w-20 h-20 rounded-full shadow-2xl border-2 border-indigo-500/20" />
                  <div>
                    <p className="text-lg font-bold text-white">{user.name}</p>
                    <p className="text-[10px] text-indigo-400 font-bold uppercase tracking-widest">Premium Node Active</p>
                  </div>
                </div>
                <button onClick={() => onUserChange(null)} className="w-full py-3 rounded-xl bg-white/5 text-gray-400 font-bold uppercase text-[9px] tracking-widest hover:bg-red-500/10 hover:text-red-500 transition-all border border-white/5">
                  {t.logout}
                </button>
              </div>
            )}
          </div>

          <div className="glass p-8 rounded-[2rem] border border-white/10 bg-white/5 space-y-6">
            <h2 className="text-[10px] font-black uppercase text-indigo-400 tracking-widest">{t.language_select}</h2>
            <div className="grid grid-cols-3 gap-2">
              {['uz', 'en', 'ru'].map(l => (
                <button key={l} onClick={() => handleLangChange(l)} className={`py-3 rounded-xl border transition-all text-[10px] font-bold uppercase ${lang === l ? 'bg-indigo-600 border-indigo-400 text-white shadow-lg' : 'bg-white/5 text-gray-500 border-white/5 hover:border-white/20'}`}>{l}</button>
              ))}
            </div>
          </div>
        </div>

        {/* API & Neural Config */}
        <div className="md:col-span-2 space-y-6">
          <div className="glass p-10 rounded-[2.5rem] border border-white/10 bg-white/5 space-y-8">
            <div className="flex justify-between items-center">
              <h2 className="text-[10px] font-black uppercase text-indigo-400 tracking-widest">{t.api_config}</h2>
              <span className="px-3 py-1 rounded-full bg-green-500/10 text-green-500 text-[8px] font-black uppercase tracking-widest border border-green-500/20">Active</span>
            </div>
            
            <div className="space-y-6">
              <div className="space-y-4 p-6 rounded-2xl bg-white/5 border border-white/5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-bold text-white">{t.api_key_label}</p>
                    <p className="text-[10px] text-gray-500 font-medium">{t.api_key_desc}</p>
                  </div>
                  <button 
                    onClick={handleOpenKeySelector}
                    className="px-8 py-3 rounded-xl bg-indigo-600 text-white font-bold uppercase text-[10px] tracking-widest hover:bg-indigo-500 transition-all shadow-lg"
                  >
                    {t.select_key}
                  </button>
                </div>
                
                <div className="pt-4 border-t border-white/5">
                  <label className="text-[8px] font-black text-gray-500 uppercase tracking-widest mb-2 block">Manual Key Entry (Optional)</label>
                  <input 
                    type="password"
                    value={customKey}
                    onChange={(e) => setCustomKey(e.target.value)}
                    placeholder="Enter your Gemini API key here..."
                    className="w-full bg-black/40 border border-white/10 rounded-xl p-4 text-xs text-white outline-none focus:border-indigo-500 transition-all font-mono"
                  />
                </div>
              </div>
              
              <div className="flex items-center justify-center gap-2">
                <a 
                  href="https://ai.google.dev/gemini-api/docs/billing" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-[9px] font-bold text-gray-500 uppercase tracking-widest hover:text-indigo-400 transition-colors"
                >
                  {t.billing_docs} →
                </a>
              </div>
            </div>
          </div>

          <div className="glass p-10 rounded-[2.5rem] border border-white/10 bg-white/5 space-y-10">
            <h2 className="text-[10px] font-black uppercase text-indigo-400 tracking-widest">Neural Parameters</h2>
            
            <div className="space-y-10">
               <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <label className="text-[10px] font-bold text-white uppercase tracking-widest">Creativity (Temp)</label>
                    <span className="text-indigo-400 text-xs font-bold">{temp}</span>
                  </div>
                  <input type="range" min="0" max="2" step="0.1" value={temp} onChange={(e) => setTemp(Number(e.target.value))} className="w-full h-1.5 bg-white/5 rounded-full appearance-none cursor-pointer accent-indigo-500" />
                  <div className="flex justify-between text-[8px] text-gray-600 font-bold uppercase tracking-widest">
                    <span>Precise</span>
                    <span>Imaginative</span>
                  </div>
               </div>

               <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <label className="text-[10px] font-bold text-white uppercase tracking-widest">Thinking Budget</label>
                    <span className="text-indigo-400 text-xs font-bold">{thinkingBudget} Tokens</span>
                  </div>
                  <input type="range" min="0" max="32768" step="1024" value={thinkingBudget} onChange={(e) => setThinkingBudget(Number(e.target.value))} className="w-full h-1.5 bg-white/5 rounded-full appearance-none cursor-pointer accent-purple-500" />
                  <p className="text-[8px] text-gray-600 font-bold uppercase tracking-widest">Reserved for complex reasoning (Pro models)</p>
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
