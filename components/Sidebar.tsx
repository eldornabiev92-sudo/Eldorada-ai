
import React from 'react';
import { AppView, UserProfile } from '../types';

interface SidebarProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  user: UserProfile | null;
  usageCount: number;
  isOpen?: boolean;
  onClose?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, onNavigate, usageCount, user, isOpen, onClose }) => {
  
  const navItems = [
    { id: AppView.DASHBOARD, label: "Dashboard", icon: '🏠' },
    { id: AppView.NEURAL_CHAT, label: "AI Assistant", icon: '🧠' },
    { id: AppView.VIDEO_GEN, label: "Video Studio", icon: '🎬' },
    { id: AppView.IMAGE_GEN, label: "Image Studio", icon: '🎨' },
    { id: AppView.AVATAR_STUDIO, label: "Avatar Studio", icon: '👤' },
    { id: AppView.VIDEO_TRANSLATE, label: "Translator", icon: '🌐' },
    { id: AppView.SETTINGS, label: "Settings", icon: '🛠️' },
  ];

  return (
    <aside className={`
      fixed inset-y-0 right-0 z-50 w-full md:w-[380px] h-screen transition-transform duration-700 ease-out
      ${isOpen ? 'translate-x-0' : 'translate-x-full'}
      flex flex-col shadow-2xl bg-[#0A0A0B] border-l border-white/10
    `}>
      <div className="p-8 border-b border-white/5 flex items-center justify-between bg-white/5">
        <div className="flex items-center gap-4">
           <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-400 via-purple-500 to-teal-400 flex items-center justify-center font-black text-lg text-white shadow-lg">E</div>
           <div>
             <h1 className="text-base font-black text-white brand-title tracking-tight uppercase">Eldorodo <span className="text-indigo-500">AI</span></h1>
             <p className="text-[8px] font-bold text-gray-500 tracking-widest uppercase">Premium Neural Suite</p>
           </div>
        </div>
        <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/5 text-white hover:bg-white/10 transition-all border border-white/10">✕</button>
      </div>

      <nav className="flex-1 px-6 py-8 space-y-2 overflow-y-auto custom-scrollbar">
        {navItems.map((item) => (
          <button 
            key={item.id} 
            onClick={() => {
              onNavigate(item.id);
              if (onClose) onClose();
            }} 
            className={`
              w-full flex items-center gap-4 px-4 py-4 rounded-2xl transition-all duration-300 text-left group
              ${currentView === item.id 
                ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-600/20' 
                : 'text-gray-400 hover:text-white hover:bg-white/5'
              }
            `}
          >
            <span className={`text-xl transition-all duration-500 ${currentView === item.id ? 'scale-110 rotate-3' : 'opacity-40 group-hover:opacity-100 group-hover:scale-110'}`}>{item.icon}</span>
            <span className={`text-[11px] font-bold uppercase tracking-widest brand-title truncate ${currentView === item.id ? 'text-white' : ''}`}>{item.label}</span>
            {currentView !== item.id && (
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="ml-auto opacity-0 group-hover:opacity-40 group-hover:translate-x-1 transition-all"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
            )}
          </button>
        ))}
      </nav>

      <div className="p-8 border-t border-white/5 bg-white/5 space-y-6">
        {user && (
          <div className="flex items-center gap-4 p-4 rounded-2xl bg-white/5 border border-white/5">
            <img src={user.avatar} className="w-10 h-10 rounded-lg shadow-lg border border-white/10" alt="Avatar" />
            <div className="min-w-0">
              <p className="text-[12px] font-bold text-white truncate uppercase brand-title">{user.name}</p>
              <p className="text-[8px] text-indigo-400 font-bold uppercase tracking-widest mt-1">Pro Member</p>
            </div>
          </div>
        )}
        
        <div className="space-y-3 px-2">
          <div className="flex justify-between items-center text-[9px] uppercase font-bold">
            <span className="text-gray-500">Usage Efficiency</span>
            <span className="text-white">{usageCount}%</span>
          </div>
          <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
            <div className="h-full bg-indigo-600 shadow-lg" style={{ width: `${usageCount}%` }}></div>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
