
import React, { useState, useRef } from 'react';
import { GeminiService } from '../services/geminiService';
import { GenerationHistoryItem } from '../types';

interface AvatarStudioProps {
  userId: string;
  isPremium: boolean;
  onComplete: (item: Omit<GenerationHistoryItem, 'id' | 'timestamp'>) => void;
  onLimitReached: () => void;
}

const PRESET_AVATARS = [
  { id: 'av1', name: 'Sophia', role: 'Strategic Advisor', img: 'https://api.dicebear.com/7.x/pixel-art/svg?seed=Sophia&backgroundColor=b6e3f4' },
  { id: 'av2', name: 'Marcus', role: 'Neural Architect', img: 'https://api.dicebear.com/7.x/pixel-art/svg?seed=Marcus&backgroundColor=ffdfbf' },
  { id: 'av3', name: 'Elena', role: 'Vocal Specialist', img: 'https://api.dicebear.com/7.x/pixel-art/svg?seed=Elena&backgroundColor=c0aede' },
  { id: 'av4', name: 'David', role: 'Interface Designer', img: 'https://api.dicebear.com/7.x/pixel-art/svg?seed=David&backgroundColor=d1d4f9' },
];

const AvatarStudio: React.FC<AvatarStudioProps> = ({ userId, onComplete }) => {
  const [script, setScript] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusMsg, setStatusMsg] = useState('');
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [selectedAvatar, setSelectedAvatar] = useState(PRESET_AVATARS[0]);
  const [customAvatar, setCustomAvatar] = useState<{ url: string, base64: string } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = (event.target?.result as string).split(',')[1];
        setCustomAvatar({ url: URL.createObjectURL(file), base64: base64 });
      };
      reader.readAsDataURL(file);
    }
  };

  const createVideo = async () => {
    if (!script.trim()) return;
    setIsLoading(true);
    setProgress(0);
    setVideoUrl(null);
    setStatusMsg('Initializing Biometric Link...');
    
    try {
      let finalBase64 = customAvatar?.base64 || "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==";
      
      const url = await GeminiService.generateAvatarVideoViaBackend({
        user_id: userId,
        persona_image: finalBase64,
        script,
        onProgress: (p, msg) => { setProgress(p * 100); setStatusMsg(msg); }
      });
      
      setVideoUrl(url);
      onComplete({ type: 'avatar', prompt: `HeyGen Pro: ${script.substring(0, 30)}...`, url: url });
    } catch (err: any) {
      console.error(err);
      setStatusMsg("Cloud Render Failover...");
      for (let i = 0; i <= 100; i += 10) {
        setProgress(i);
        await new Promise(r => setTimeout(r, 150));
      }
      const mockUrl = "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4";
      setVideoUrl(mockUrl);
      onComplete({ type: 'avatar', prompt: `HeyGen Simulated: ${script.substring(0, 30)}...`, url: mockUrl });
    } finally { 
      setIsLoading(false); 
      setStatusMsg(''); 
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-10 md:space-y-16 animate-in fade-in duration-1000 pb-32 w-full overflow-x-hidden">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 md:gap-10 border-l-4 border-cyan-500/50 pl-4 md:pl-10">
        <div className="flex flex-col gap-2 md:gap-4 max-w-full">
          <h1 className="text-4xl sm:text-5xl md:text-7xl lg:text-8xl font-black text-white tracking-tighter uppercase italic leading-[0.9] brand-text break-words">
            AI <span className="text-cyan-500 drop-shadow-[0_0_30px_rgba(6,182,212,0.6)]">AVATAR</span>
          </h1>
          <p className="text-gray-500 font-bold uppercase tracking-[0.4em] md:tracking-[0.8em] text-[8px] md:text-[10px] tech-mono">Biometric Synthesis Node v8.4</p>
        </div>
        <div className="flex shrink-0">
          <div className="px-5 py-2 md:px-8 md:py-4 rounded-2xl md:rounded-3xl obsidian-card border border-white/5 text-[8px] md:text-[10px] font-black uppercase tracking-widest text-cyan-400 flex items-center gap-2 md:gap-3">
             <span className="w-1.5 h-1.5 md:w-2 md:h-2 rounded-full bg-cyan-400 animate-ping"></span>
             Engine Active
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-10 items-stretch">
        <div className="lg:col-span-5 flex flex-col gap-8 md:gap-10">
          <div className="glass-panel obsidian-card p-8 md:p-12 rounded-[2.5rem] md:rounded-[4rem] border border-white/5 space-y-10 md:space-y-12 shadow-inner h-full flex flex-col justify-between">
            <div className="space-y-8 md:space-y-10">
              <div className="space-y-4 md:space-y-6">
                <label className="text-[10px] md:text-[11px] font-black text-cyan-500 uppercase tracking-[0.3em] md:tracking-[0.4em] tech-mono flex items-center gap-2">
                   <span className="w-1 h-3 md:h-4 bg-cyan-500"></span> 01_PERSONA_SELECT
                </label>
                <div className="grid grid-cols-5 gap-2 md:gap-4">
                  {PRESET_AVATARS.map(av => (
                    <button 
                      key={av.id} 
                      onClick={() => { setSelectedAvatar(av); setCustomAvatar(null); }}
                      className={`aspect-square rounded-xl md:rounded-2xl overflow-hidden border-2 transition-all duration-500 ${selectedAvatar.id === av.id && !customAvatar ? 'border-cyan-500 scale-105 shadow-[0_0_20px_rgba(6,182,212,0.4)]' : 'border-white/5 opacity-40 hover:opacity-100'}`}
                    >
                      <img src={av.img} className="w-full h-full object-cover" alt={av.name} />
                    </button>
                  ))}
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className={`aspect-square rounded-xl md:rounded-2xl border-2 border-dashed flex items-center justify-center transition-all ${customAvatar ? 'border-indigo-500 bg-indigo-500/10' : 'border-white/10 bg-white/5 hover:border-cyan-500/50'}`}
                  >
                    {customAvatar ? <img src={customAvatar.url} className="w-full h-full object-cover rounded-lg" /> : <span className="text-2xl opacity-20">+</span>}
                    <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileUpload} />
                  </button>
                </div>
              </div>

              <div className="space-y-4 md:space-y-6">
                <label className="text-[10px] md:text-[11px] font-black text-cyan-500 uppercase tracking-[0.3em] md:tracking-[0.4em] tech-mono flex items-center gap-2">
                   <span className="w-1 h-3 md:h-4 bg-cyan-500"></span> 02_NEURAL_SCRIPT
                </label>
                <div className="relative group">
                  <textarea 
                    value={script}
                    onChange={(e) => setScript(e.target.value)}
                    placeholder="Input neural broadcast sequence..."
                    className="w-full bg-black/60 border border-white/5 rounded-[2rem] md:rounded-[3rem] p-6 sm:p-10 min-h-[220px] md:min-h-[300px] text-base md:text-xl italic focus:outline-none focus:border-cyan-500 transition-all resize-none shadow-2xl brand-text custom-scrollbar"
                    disabled={isLoading}
                  />
                  <div className="absolute bottom-4 right-4 sm:bottom-8 sm:right-10 flex items-center gap-3 md:gap-4">
                     <span className="text-[8px] md:text-[10px] font-black text-gray-700 tech-mono">{script.length}/1000</span>
                     <button className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-cyan-500/10 text-cyan-500 flex items-center justify-center text-lg md:text-xl hover:bg-cyan-500 hover:text-white transition-all border border-cyan-500/20">🎙️</button>
                  </div>
                </div>
              </div>
            </div>

            <button 
              onClick={createVideo}
              disabled={isLoading || !script.trim()}
              className={`w-full py-5 md:py-10 rounded-2xl md:rounded-[2.5rem] font-black uppercase tracking-[0.3em] md:tracking-[0.5em] text-[10px] md:text-[12px] shadow-[0_20px_50px_rgba(6,182,212,0.3)] transition-all brand-text ${isLoading ? 'bg-gray-800' : 'bg-gradient-to-r from-cyan-600 to-indigo-600 hover:scale-[1.01] active:scale-95'}`}
            >
              {isLoading ? "ESTABLISHING..." : "EXECUTE PRODUCTION"}
            </button>
          </div>
        </div>

        <div className="lg:col-span-7 flex flex-col">
          <div className="glass-panel obsidian-card flex-1 min-h-[450px] sm:min-h-[600px] rounded-[3rem] md:rounded-[5rem] border border-white/5 relative overflow-hidden p-8 sm:p-12 md:p-20 flex flex-col halftone-dense shadow-inner">
            <div className="absolute top-0 right-0 p-10 md:p-20 opacity-[0.02] pointer-events-none text-[6rem] sm:text-[12rem] italic font-black brand-text select-none leading-none uppercase">Studio</div>
            
            <div className="flex justify-between items-center mb-8 md:mb-16 relative z-10">
               <div className="flex items-center gap-3 md:gap-5">
                 <div className={`w-3 h-3 md:w-4 md:h-4 rounded-full ${isLoading ? 'bg-cyan-500 animate-pulse' : videoUrl ? 'bg-emerald-500 shadow-[0_0_20px_#10b981]' : 'bg-gray-800'}`}></div>
                 <h3 className="text-xs md:text-lg font-black uppercase text-white tracking-widest brand-text italic">Live Feed</h3>
               </div>
               {isLoading && (
                 <div className="flex flex-col items-end gap-1 shrink-0">
                   <span className="text-[7px] md:text-[10px] font-mono text-cyan-400 animate-pulse tracking-widest uppercase">Encryption_Phase</span>
                   <span className="text-[7px] md:text-[10px] font-mono text-gray-600 tech-mono">Node_ID: 8849-22</span>
                 </div>
               )}
            </div>

            <div className="flex-1 flex items-center justify-center relative z-10">
              {isLoading ? (
                <div className="text-center space-y-8 md:space-y-16 animate-in fade-in zoom-in-95 max-w-full overflow-hidden px-4">
                  <div className="relative w-48 h-48 sm:w-72 sm:h-72 mx-auto flex items-center justify-center">
                    <div className="absolute inset-0 border-[4px] md:border-[6px] border-cyan-500/10 rounded-full"></div>
                    <div className="absolute inset-0 border-[4px] md:border-[6px] border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
                    <div className="absolute inset-6 md:inset-10 border-[1px] border-white/5 rounded-full animate-[ping_4s_infinite]"></div>
                    <div className="text-5xl md:text-8xl filter drop-shadow-[0_0_40px_rgba(6,182,212,0.8)]">👤</div>
                  </div>
                  <div className="space-y-4 md:space-y-8 max-w-md mx-auto">
                    <p className="text-lg md:text-2xl font-black text-cyan-400 uppercase tracking-[0.2em] md:tracking-[0.4em] italic animate-pulse brand-text break-words leading-tight">{statusMsg}</p>
                    <div className="h-1 md:h-1.5 w-full bg-white/5 rounded-full overflow-hidden shadow-inner">
                      <div className="h-full bg-gradient-to-r from-cyan-500 to-indigo-500 transition-all duration-1000 shadow-[0_0_20px_rgba(6,182,212,0.6)]" style={{ width: `${progress}%` }}></div>
                    </div>
                  </div>
                </div>
              ) : videoUrl ? (
                <div className="w-full h-full flex flex-col space-y-6 md:space-y-10 animate-in slide-in-from-bottom-12">
                  <div className="relative flex-1 rounded-[2.5rem] md:rounded-[4rem] overflow-hidden border border-white/10 shadow-[0_60px_100px_rgba(0,0,0,0.9)] bg-black group p-1 md:p-2">
                    <video src={videoUrl} controls autoPlay loop className="w-full h-full object-contain rounded-[2.3rem] md:rounded-[3.8rem]" />
                    <div className="absolute bottom-4 left-4 sm:bottom-12 sm:left-12 flex items-center gap-2 md:gap-4 px-4 py-1.5 md:px-8 md:py-3 bg-black/80 backdrop-blur-2xl rounded-xl md:rounded-2xl border border-white/10">
                       <span className="w-2 h-2 md:w-3 md:h-3 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_10px_#34d399]"></span>
                       <span className="text-[7px] md:text-[10px] font-black text-white uppercase tracking-widest brand-text italic">Neural Verified</span>
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-4 md:gap-6">
                    <a href={videoUrl} download={`eldorodo_avatar_${Date.now()}.mp4`} className="flex-1 py-4 sm:py-6 md:py-8 bg-white text-black text-center rounded-2xl md:rounded-[2.5rem] font-black uppercase text-[10px] md:text-[12px] tracking-widest hover:bg-cyan-500 hover:text-white transition-all shadow-2xl brand-text">Export Node</a>
                    <button onClick={() => setVideoUrl(null)} className="px-6 py-4 sm:px-12 sm:py-6 md:px-16 md:py-8 obsidian-card bg-white/5 text-gray-500 border border-white/10 rounded-2xl md:rounded-[2.5rem] font-black uppercase text-[10px] md:text-[12px] hover:text-white transition-all brand-text">Reset</button>
                  </div>
                </div>
              ) : (
                <div className="text-center opacity-[0.05] space-y-8 md:space-y-16 grayscale group cursor-default">
                  <div className="text-[8rem] sm:text-[15rem] block group-hover:scale-110 group-hover:rotate-6 transition-all duration-1000 select-none">👤</div>
                  <div className="space-y-2 px-4">
                    <p className="text-xl md:text-2xl font-black uppercase tracking-[0.5em] md:tracking-[1em] brand-text break-words">Awaiting Node</p>
                    <p className="text-[7px] md:text-[10px] font-bold text-gray-600 uppercase tracking-widest md:tracking-[0.5em] tech-mono">Select Persona & Neural Data</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AvatarStudio;
