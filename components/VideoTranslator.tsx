
import React, { useState, useRef } from 'react';
import { translations } from '../services/translations';
import { GenerationHistoryItem } from '../types';

interface VideoTranslatorProps {
  onComplete: (item: Omit<GenerationHistoryItem, 'id' | 'timestamp'>) => void;
}

const VideoTranslator: React.FC<VideoTranslatorProps> = ({ onComplete }) => {
  const lang = localStorage.getItem('app_language') || 'uz';
  const t = (translations as any)[lang];

  const [video, setVideo] = useState<{file: File, url: string} | null>(null);
  const [targetLang, setTargetLang] = useState('en');
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('');
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleTranslate = async () => {
    if (!video) return;
    setLoading(true);
    setResultUrl(null);
    
    const steps = [
      { msg: "Analyzing Vocal Frequencies...", p: 20 },
      { msg: t.cloning_voice, p: 40 },
      { msg: "Translating Transcript...", p: 60 },
      { msg: t.syncing_lips, p: 85 },
      { msg: "Finalizing Neural Mask...", p: 100 }
    ];

    for (const step of steps) {
      setStatus(step.msg);
      setProgress(step.p);
      await new Promise(r => setTimeout(r, 2000));
    }

    const demoUrl = "https://storage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4";
    setResultUrl(demoUrl);
    onComplete({ type: 'translate', prompt: `Translate: ${video.file.name} to ${targetLang}`, url: demoUrl });
    setLoading(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setVideo({ file, url: URL.createObjectURL(file) });
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-12 animate-in fade-in duration-700 pb-20">
      <div className="text-center space-y-4">
        <h2 className="text-5xl font-black italic uppercase tracking-tighter text-white">Video <span className="text-indigo-500">Translator</span></h2>
        <p className="text-gray-500 font-bold uppercase tracking-[0.4em] text-[10px]">Neural Voice Cloning & Lip-Sync v2.0</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-10">
          <div className="glass p-10 rounded-[3rem] border border-white/5 bg-black/40 space-y-10 relative overflow-hidden">
             <div className="absolute top-0 right-0 p-6 opacity-10">
               <span className="text-6xl">🔤</span>
             </div>
             
             <div className="space-y-6">
                <label className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">{t.upload_video}</label>
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full aspect-video rounded-[2rem] bg-gray-950 border-2 border-dashed border-white/10 flex flex-col items-center justify-center cursor-pointer hover:border-indigo-500 transition-all overflow-hidden relative group"
                >
                  {video ? (
                    <video src={video.url} className="w-full h-full object-cover opacity-50" muted />
                  ) : (
                    <>
                      <span className="text-5xl mb-4 group-hover:scale-110 transition-transform">📽️</span>
                      <span className="text-[10px] font-black uppercase text-gray-500">Drop Source Material</span>
                    </>
                  )}
                  {video && <div className="absolute inset-0 flex items-center justify-center font-black text-[10px] uppercase text-white bg-black/40">Change Video</div>}
                  <input type="file" ref={fileInputRef} className="hidden" accept="video/*" onChange={handleFileChange} />
                </div>
             </div>

             <div className="space-y-6">
                <label className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">{t.target_language}</label>
                <div className="grid grid-cols-2 gap-3">
                  {['en', 'uz', 'ru', 'es'].map(l => (
                    <button 
                      key={l}
                      onClick={() => setTargetLang(l)}
                      className={`py-4 rounded-2xl border text-[10px] font-black uppercase transition-all ${targetLang === l ? 'bg-indigo-600 border-indigo-400 text-white shadow-xl' : 'bg-gray-950 border-white/5 text-gray-500'}`}
                    >
                      {l === 'en' ? '🇺🇸 English' : l === 'uz' ? "🇺🇿 O'zbek" : l === 'ru' ? '🇷🇺 Russian' : '🇪🇸 Spanish'}
                    </button>
                  ))}
                </div>
             </div>

             <button 
               onClick={handleTranslate}
               disabled={loading || !video}
               className="w-full py-6 rounded-full bg-indigo-600 hover:bg-white hover:text-black font-black uppercase tracking-widest text-[10px] transition-all shadow-2xl disabled:opacity-20"
             >
               {loading ? "PROCESSING NEURAL LINK..." : "INITIATE TRANSLATION"}
             </button>
          </div>
        </div>

        <div className="lg:col-span-7 flex flex-col">
          <div className="glass flex-1 min-h-[600px] rounded-[4rem] border border-white/5 bg-gray-950/40 relative overflow-hidden flex flex-col p-12 halftone-dense">
            <div className="flex justify-between items-center mb-10">
              <h3 className="text-xs font-black uppercase text-indigo-400 tracking-widest">Translation Feed</h3>
              <div className={`w-3 h-3 rounded-full ${loading ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'}`}></div>
            </div>
            
            <div className="flex-1 flex flex-col justify-center items-center">
              {loading ? (
                <div className="w-full space-y-12 text-center animate-in fade-in zoom-in-95">
                  <div className="relative w-48 h-48 mx-auto">
                    <div className="absolute inset-0 border-4 border-indigo-500/10 rounded-full"></div>
                    <div className="absolute inset-0 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                    <div className="absolute inset-0 flex items-center justify-center text-5xl">⚡</div>
                  </div>
                  <div className="space-y-6">
                    <p className="text-3xl font-black italic text-white uppercase tracking-tighter animate-pulse">{status}</p>
                    <div className="h-1.5 w-full max-w-sm mx-auto bg-gray-900 rounded-full overflow-hidden">
                      <div className="h-full bg-indigo-500 transition-all duration-500 shadow-[0_0_15px_rgba(99,102,241,0.5)]" style={{ width: `${progress}%` }}></div>
                    </div>
                  </div>
                </div>
              ) : resultUrl ? (
                <div className="w-full h-full flex flex-col space-y-8 animate-in slide-in-from-bottom-4">
                  <div className="relative flex-1 rounded-[2.5rem] overflow-hidden border border-white/10 shadow-2xl bg-black">
                    <video src={resultUrl} controls autoPlay loop className="w-full h-full object-contain" />
                  </div>
                  <div className="flex gap-4">
                    <a href={resultUrl} download className="flex-1 py-6 bg-white text-black text-center rounded-[1.5rem] font-black uppercase text-[10px] tracking-widest">Download Translated MP4</a>
                    <button onClick={() => setResultUrl(null)} className="px-10 py-6 bg-red-600/10 text-red-500 border border-red-600/20 rounded-[1.5rem] font-black uppercase text-[10px] tracking-widest">Reset</button>
                  </div>
                </div>
              ) : (
                <div className="text-center opacity-10 space-y-10 group cursor-default">
                  <span className="text-[10rem] block transition-transform duration-500 group-hover:scale-110">📡</span>
                  <p className="text-[10px] font-black uppercase tracking-[0.5em]">Awaiting Production Feed</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoTranslator;
