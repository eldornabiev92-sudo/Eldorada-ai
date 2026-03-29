
import React, { useState, useEffect, useRef } from 'react';
// Fixed: Removed non-existent export VideoResolution which caused compilation error
import { GeminiService } from '../services/geminiService';
import { GenerationHistoryItem, Project } from '../types';

interface VideoGeneratorProps {
  onComplete: (item: Omit<GenerationHistoryItem, 'id' | 'timestamp'>) => void;
  prefilledPrompt?: string;
  clearPrefill?: () => void;
  history?: GenerationHistoryItem[];
  projects: Project[];
}

const VideoGenerator: React.FC<VideoGeneratorProps> = ({ onComplete, prefilledPrompt, clearPrefill, projects }) => {
  const [prompt, setPrompt] = useState(prefilledPrompt || '');
  const [aspectRatio, setAspectRatio] = useState<"16:9" | "9:16">("16:9");
  const [resolution, setResolution] = useState<"720p" | "1080p">("1080p");
  const [selectedProjectId, setSelectedProjectId] = useState(projects[0]?.id || '');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');
  const [result, setResult] = useState<string | null>(null);

  const [refImage, setRefImage] = useState<{ base64: string, url: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (prefilledPrompt) {
      setPrompt(prefilledPrompt);
      if (clearPrefill) clearPrefill();
    }
  }, [prefilledPrompt, clearPrefill]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = (event.target?.result as string).split(',')[1];
        setRefImage({ url: URL.createObjectURL(file), base64 });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    setResult(null);
    try {
      const { url, uri } = await GeminiService.generateVideoCinematic(
        prompt, 
        aspectRatio, 
        setStatus,
        refImage ? { base64: refImage.base64, mimeType: 'image/png' } : undefined,
        resolution
      );
      setResult(url);
      onComplete({ type: 'video', prompt, url, projectId: selectedProjectId, metadata: { uri } });
    } catch (err: any) {
      alert(err.message);
    } finally {
      setLoading(false);
      setStatus('');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 animate-in fade-in duration-1000 pb-32">
      <div className="space-y-6">
        <div className="glass p-8 rounded-[2.5rem] border border-white/10 bg-white/5 space-y-8 shadow-2xl">
          <div className="flex justify-between items-center">
             <h2 className="text-2xl font-black text-white tracking-tight brand-title">Video Generator</h2>
             <div className="flex flex-col gap-2">
                <div className="flex bg-white/5 p-1 rounded-lg border border-white/5">
                   {(["16:9", "9:16"] as const).map(ratio => (
                     <button key={ratio} onClick={() => setAspectRatio(ratio)} className={`px-3 py-1.5 rounded-md text-[9px] font-bold uppercase tracking-widest transition-all ${aspectRatio === ratio ? 'bg-indigo-600 text-white shadow-lg' : 'text-gray-500 hover:text-white'}`}>{ratio}</button>
                   ))}
                </div>
                <div className="flex bg-white/5 p-1 rounded-lg border border-white/5">
                   {(["720p", "1080p"] as const).map(res => (
                     <button key={res} onClick={() => setResolution(res)} className={`px-3 py-1.5 rounded-md text-[9px] font-bold uppercase tracking-widest transition-all ${resolution === res ? 'bg-indigo-600 text-white shadow-lg' : 'text-gray-500 hover:text-white'}`}>{res === '1080p' ? '4K ULTRA' : res}</button>
                   ))}
                </div>
             </div>
          </div>

          <div className="space-y-2">
             <label className="text-[9px] font-bold text-gray-500 uppercase tracking-widest">Workspace</label>
             <select 
               value={selectedProjectId} 
               onChange={(e) => setSelectedProjectId(e.target.value)}
               className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-[11px] font-bold uppercase text-white outline-none focus:border-indigo-500 transition-all"
             >
                {projects.map(p => <option key={p.id} value={p.id} className="bg-[#0A0A0B]">{p.name}</option>)}
             </select>
          </div>

          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe the scene you want to generate..."
            className="w-full bg-white/5 border border-white/10 rounded-2xl p-6 min-h-[150px] text-base focus:border-indigo-500 outline-none transition-all resize-none brand-title text-white placeholder:text-white/20"
            disabled={loading}
          />

          <div className="space-y-2">
             <label className="text-[9px] font-bold text-gray-500 uppercase tracking-widest">Reference Image (Optional)</label>
             <div onClick={() => fileInputRef.current?.click()} className="h-24 rounded-2xl bg-white/5 border-2 border-dashed border-white/10 flex items-center justify-center cursor-pointer hover:border-indigo-500 transition-all overflow-hidden relative group">
                {refImage ? <img src={refImage.url} className="w-full h-full object-cover" /> : <span className="text-2xl opacity-20 group-hover:opacity-100 transition-opacity">🖼️</span>}
                <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileUpload} />
             </div>
          </div>

          <button
            onClick={handleGenerate}
            disabled={loading || !prompt}
            className={`w-full py-5 rounded-xl font-bold uppercase text-[10px] tracking-widest transition-all shadow-xl ${loading ? 'bg-gray-800 text-gray-500' : 'bg-white text-black hover:bg-indigo-600 hover:text-white active:scale-95'}`}
          >
            {loading ? status || 'Generating Video...' : 'Generate Video'}
          </button>
        </div>
      </div>

      <div className="flex flex-col">
        <div className="glass flex-1 min-h-[400px] rounded-[3rem] border border-white/10 relative overflow-hidden flex flex-col p-8 bg-white/5 shadow-2xl">
          <div className="flex-1 flex flex-col justify-center items-center">
            {loading ? (
              <div className="text-center space-y-6">
                <div className="w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto shadow-lg"></div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-indigo-400 animate-pulse">{status || 'PROCESSING...'}</p>
              </div>
            ) : result ? (
              <div className="w-full h-full flex flex-col space-y-6 animate-in zoom-in-95">
                <video src={result} controls autoPlay loop className="w-full flex-1 rounded-2xl bg-black shadow-2xl border border-white/5" />
                <div className="flex gap-3">
                  <a href={result} download className="flex-1 py-4 bg-white text-black text-center rounded-xl font-bold uppercase text-[9px] tracking-widest hover:bg-indigo-600 hover:text-white transition-all">Download</a>
                  <button onClick={() => setResult(null)} className="px-8 py-4 bg-white/5 text-red-500 border border-red-500/20 rounded-xl font-bold uppercase text-[9px] hover:bg-red-500/10">Clear</button>
                </div>
              </div>
            ) : (
              <div className="text-center opacity-10 grayscale group cursor-default">
                <span className="text-9xl block transition-transform duration-700 group-hover:scale-110">🎬</span>
                <p className="text-[11px] font-bold uppercase tracking-widest mt-6 brand-title">Preview Area</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoGenerator;
