
import React, { useState, useEffect } from 'react';
import { AppView, GenerationHistoryItem } from '../types';

interface DashboardProps {
  onNavigate: (view: AppView, prompt?: string) => void;
  history: GenerationHistoryItem[];
  onClear: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onNavigate, history, onClear }) => {
  const [quickPrompt, setQuickPrompt] = useState('');
  const [systemTime, setSystemTime] = useState('');

  useEffect(() => {
    const timer = setInterval(() => {
      setSystemTime(new Date().toLocaleTimeString('uz-UZ', { hour12: false }));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleExecute = () => {
    if (!quickPrompt.trim()) return;
    onNavigate(AppView.VIDEO_GEN, quickPrompt);
  };

  const actionCards = [
    {
      id: AppView.NEURAL_CHAT,
      icon: "💬",
      label: "AI Assistant",
      desc: "Smart Chat",
      color: "hover:border-indigo-500/50"
    },
    {
      id: AppView.VIDEO_GEN,
      icon: "🎥",
      label: "Video Studio",
      desc: "AI Video Gen",
      color: "hover:border-indigo-500/50"
    },
    {
      id: AppView.IMAGE_GEN,
      icon: "🖼️",
      label: "Image Studio",
      desc: "AI Image Gen",
      color: "hover:border-indigo-500/50"
    }
  ];

  return (
    <div className="flex flex-col items-center justify-center min-h-[85vh] w-full max-w-5xl mx-auto px-4 pb-20">
      
      {/* Hero Header */}
      <div className="text-center space-y-4 mb-10 animate-in fade-in zoom-in duration-1000">
        <h1 className="text-4xl md:text-5xl font-bold text-white tracking-tight leading-tight">
          What will you <br className="md:hidden" /> create today?
        </h1>
      </div>

      {/* Main Prompt Entry - HeyGen Style */}
      <div className="w-full max-w-xl mx-auto mb-10">
        <div className="relative bg-[#0F0F11] rounded-[2.5rem] border border-white/10 p-6 shadow-2xl group focus-within:border-indigo-500/50 transition-all">
          <textarea
            value={quickPrompt}
            onChange={(e) => setQuickPrompt(e.target.value)}
            placeholder="Describe the video you want..."
            className="w-full bg-transparent text-lg text-white placeholder:text-white/20 focus:outline-none resize-none h-28 custom-scrollbar"
          />
          
          <div className="flex items-center justify-between mt-4">
            <div className="flex items-center gap-2">
              <button className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white/60 hover:bg-white/10 transition-all border border-white/10">
                <span className="text-xl">+</span>
              </button>
              <button className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white/60 hover:bg-white/10 transition-all border border-white/10">
                <span className="text-lg">💡</span>
              </button>
              <button className="px-4 py-2 rounded-full bg-[#1A1A1C] text-[10px] font-bold uppercase tracking-widest text-white/80 border border-white/10 hover:bg-white/10">
                Auto
              </button>
              <div className="flex items-center bg-[#1A1A1C] rounded-full p-1 border border-white/10">
                <button className="w-8 h-8 rounded-full flex items-center justify-center text-white/40 hover:text-white">📱</button>
                <button className="w-8 h-8 rounded-full flex items-center justify-center text-white/40 hover:text-white">📺</button>
              </div>
            </div>
            
            <button 
              onClick={handleExecute}
              disabled={!quickPrompt.trim()}
              className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 ${quickPrompt.trim() ? 'bg-cyan-500 text-white shadow-lg shadow-cyan-500/20' : 'bg-white/5 text-white/10 border border-white/10 opacity-50'}`}
            >
              <span className="text-xl">↑</span>
            </button>
          </div>
        </div>
      </div>

      {/* Grid of Action Nodes - HeyGen Style */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full max-w-5xl">
        {[
          {
            id: AppView.VIDEO_GEN,
            icon: "🎥",
            label: "Video Studio",
            desc: "Create AI Videos",
            gradient: "from-indigo-500/50 to-purple-500/50",
            bg: "bg-indigo-500/5"
          },
          {
            id: AppView.IMAGE_GEN,
            icon: "🖼️",
            label: "Image Studio",
            desc: "Generate AI Art",
            gradient: "from-cyan-500/50 to-blue-500/50",
            bg: "bg-cyan-500/5"
          },
          {
            id: AppView.NEURAL_CHAT,
            icon: "🧠",
            label: "AI Assistant",
            desc: "Smart Neural Chat",
            gradient: "from-purple-500/50 to-pink-500/50",
            bg: "bg-purple-500/5"
          },
          {
            id: AppView.AVATAR_STUDIO,
            icon: "👤",
            label: "Avatar Studio",
            desc: "Digital Avatars",
            gradient: "from-orange-500/50 to-red-500/50",
            bg: "bg-orange-500/5"
          },
          {
            id: AppView.VIDEO_TRANSLATE,
            icon: "🌐",
            label: "Translator",
            desc: "Global Video Sync",
            gradient: "from-green-500/50 to-yellow-500/50",
            bg: "bg-green-500/5"
          }
        ].map((card) => (
          <button
            key={card.id}
            onClick={() => onNavigate(card.id)}
            className={`
              relative group overflow-hidden p-8 rounded-[2rem] flex flex-col items-start text-left gap-4
              transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-indigo-500/10 ${card.bg} border border-white/5
            `}
          >
            <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center text-3xl group-hover:scale-110 group-hover:bg-white/10 transition-all duration-500 border border-white/10">
              {card.icon}
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-white group-hover:text-indigo-400 transition-colors">
                {card.label}
              </h3>
              <p className="text-xs text-white/40 font-medium">{card.desc}</p>
            </div>
            <div className="absolute bottom-8 right-8 w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white/20 group-hover:text-white group-hover:bg-indigo-600 transition-all duration-500 border border-white/10 group-hover:border-transparent">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
            </div>
          </button>
        ))}
      </div>

      {/* Dashboard Stats */}
      <div className="mt-24 flex flex-wrap justify-center gap-12 md:gap-20 opacity-60">
        <div className="flex flex-col items-center">
          <span className="text-xs font-bold text-indigo-400 tracking-widest">{systemTime}</span>
          <span className="text-[8px] text-gray-600 uppercase font-bold tracking-widest">System Time</span>
        </div>
        <div className="flex flex-col items-center">
          <span className="text-xs font-bold text-white tracking-widest">GEMINI 3 PRO</span>
          <span className="text-[8px] text-gray-600 uppercase font-bold tracking-widest">Model Engine</span>
        </div>
        <div className="flex flex-col items-center">
          <span className="text-xs font-bold text-white tracking-widest">{history.length}</span>
          <span className="text-[8px] text-gray-600 uppercase font-bold tracking-widest">Total Assets</span>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
