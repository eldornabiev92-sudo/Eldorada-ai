
import React, { useState, useCallback, useEffect } from 'react';
import { AppView, GenerationHistoryItem, UserProfile, Project } from './types';
import Dashboard from './components/Dashboard';
import VideoGenerator from './components/VideoGenerator';
import VideoTranslator from './components/VideoTranslator';
import ImageGenerator from './components/ImageGenerator';
import AvatarStudio from './components/AvatarStudio';
import Settings from './components/Settings';
import Sidebar from './components/Sidebar';
import NeuralChat from './components/NeuralChat';

const App: React.FC = () => {
  const [isInitializing, setIsInitializing] = useState(true);
  const [initStatus, setInitStatus] = useState('BOOTING_NEURAL_CORE');
  const [progress, setProgress] = useState(0);
  const [currentView, setCurrentView] = useState<AppView>(() => {
    const saved = localStorage.getItem('last_view');
    return (saved as AppView) || AppView.DASHBOARD;
  });
  
  const [user, setUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem('eldorodo_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [prefilledPrompt, setPrefilledPrompt] = useState('');
  const [usageCount, setUsageCount] = useState(() => Number(localStorage.getItem('eldorodo_usage_count') || 12));
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [projects, setProjects] = useState<Project[]>(() => {
    const saved = localStorage.getItem('eldorodo_projects');
    return saved ? JSON.parse(saved) : [
      { id: 'proj_1', name: 'Default Project', description: 'Workspace Default', createdAt: Date.now(), color: '#5856D6' }
    ];
  });
  
  const [history, setHistory] = useState<GenerationHistoryItem[]>(() => {
    const saved = localStorage.getItem('ai_studio_history');
    return saved ? JSON.parse(saved) : [];
  });

  const [notification, setNotification] = useState<{msg: string, type: 'info' | 'error' | 'success'} | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setIsInitializing(false), 1500);
    return () => clearTimeout(timer);
  }, []);

  const navigateWithPrompt = (view: AppView, prompt: string = '') => {
    setPrefilledPrompt(prompt);
    setCurrentView(view);
    setIsSidebarOpen(false);
  };

  const addToHistory = useCallback((item: any) => {
    const newItem = { ...item, id: crypto.randomUUID(), timestamp: Date.now() };
    setHistory(prev => [newItem, ...prev]);
    setUsageCount(prev => Math.min(prev + 1, 100));
    setNotification({ msg: "Success", type: 'success' });
    setTimeout(() => setNotification(null), 3000);
  }, []);

  const renderView = () => {
    const commonProps = { onComplete: addToHistory, isPremium: user?.isPremium || false, prefilledPrompt, projects, clearPrefill: () => setPrefilledPrompt('') };
    switch (currentView) {
      case AppView.DASHBOARD: return <Dashboard onNavigate={navigateWithPrompt} history={history} onClear={() => setHistory([])} />;
      case AppView.NEURAL_CHAT: return <NeuralChat onComplete={addToHistory} />;
      case AppView.VIDEO_GEN: return <VideoGenerator {...commonProps} />;
      case AppView.IMAGE_GEN: return <ImageGenerator {...commonProps} />;
      case AppView.AVATAR_STUDIO: return <AvatarStudio userId={user?.email || "guest"} isPremium={user?.isPremium || false} onComplete={addToHistory} onLimitReached={() => {}} />;
      case AppView.SETTINGS: return <Settings user={user} onUserChange={setUser} />;
      case AppView.VIDEO_TRANSLATE: return <VideoTranslator onComplete={addToHistory} />;
      default: return <Dashboard onNavigate={navigateWithPrompt} history={history} onClear={() => setHistory([])} />;
    }
  };

  if (isInitializing) {
    return (
      <div className="h-screen bg-[#000000] flex flex-col items-center justify-center p-6">
        <div className="text-center space-y-6">
           <div className="w-16 h-16 bg-gradient-to-br from-indigo-400 via-purple-500 to-teal-400 rounded-2xl mx-auto flex items-center justify-center shadow-2xl animate-pulse">
             <span className="text-white font-black text-3xl">E</span>
           </div>
           <div className="space-y-2">
             <h1 className="text-3xl font-bold text-white tracking-tight">
               Eldorodo <span className="text-white/60 font-medium">AI</span>
             </h1>
             <p className="text-[10px] text-white/30 uppercase tracking-[0.3em] font-bold">Initializing Neural Engine</p>
           </div>
           <div className="w-48 h-1 bg-white/5 rounded-full overflow-hidden mx-auto">
             <div className="h-full bg-gradient-to-r from-indigo-500 to-teal-400 animate-progress"></div>
           </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-transparent text-gray-100 overflow-hidden w-full relative">
      <main className="flex-1 overflow-y-auto custom-scrollbar flex flex-col w-full relative z-10">
        <header className="sticky top-0 z-50 px-6 md:px-12 py-4 flex items-center justify-between bg-[#0A0A0B]/80 backdrop-blur-xl border-b border-white/5">
          <div className="flex items-center gap-4">
            {currentView !== AppView.DASHBOARD ? (
              <button onClick={() => setCurrentView(AppView.DASHBOARD)} className="w-10 h-10 rounded-xl flex items-center justify-center hover:bg-white/5 transition-all text-gray-400 hover:text-white">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
              </button>
            ) : (
              <button onClick={() => setIsSidebarOpen(true)} className="w-10 h-10 rounded-xl flex items-center justify-center hover:bg-white/5 transition-all text-gray-400 hover:text-white">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
              </button>
            )}
            <button onClick={() => setCurrentView(AppView.DASHBOARD)} className="flex items-center gap-2 group">
              <div className="w-8 h-8 bg-gradient-to-br from-indigo-400 via-purple-500 to-teal-400 rounded-lg flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                <span className="text-white font-black text-lg">E</span>
              </div>
              <span className="text-xl font-bold text-white tracking-tight">Eldorodo <span className="text-white/60 font-medium">AI</span></span>
            </button>
          </div>
          
          <div className="flex items-center gap-4">
            <button className="px-6 py-2.5 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold text-sm flex items-center gap-2 shadow-lg shadow-blue-500/20 hover:scale-105 transition-all active:scale-95">
              <span className="text-yellow-400">💎</span>
              Upgrade
            </button>
          </div>
        </header>
        <div className="flex-1 px-6 md:px-12 py-10 max-w-[1400px] mx-auto w-full">
          {renderView()}
        </div>
      </main>
      {notification && (
        <div className="fixed bottom-10 right-10 z-[100] glass px-6 py-3 rounded-2xl border border-white/10 animate-in slide-in-from-bottom-5 flex items-center gap-3 shadow-2xl bg-white/5 backdrop-blur-xl">
           <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_10px_#22c55e]"></div>
           <span className="text-[10px] font-bold uppercase tracking-widest text-white">{notification.msg}</span>
        </div>
      )}
      <Sidebar currentView={currentView} onNavigate={(v) => { setCurrentView(v); setIsSidebarOpen(false); }} user={user} usageCount={usageCount} isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      <div className={`fixed inset-0 bg-black/40 backdrop-blur-sm z-[45] transition-opacity duration-500 ${isSidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} onClick={() => setIsSidebarOpen(false)}></div>
    </div>
  );
};

export default App;
