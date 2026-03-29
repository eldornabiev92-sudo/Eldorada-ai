
import React, { useState, useRef, useEffect } from 'react';
import { GeminiService, AspectRatio, ImageSize } from '../services/geminiService';
import { GenerationHistoryItem, Project } from '../types';
import { translations } from '../services/translations';

interface ImageGeneratorProps {
  onComplete: (item: Omit<GenerationHistoryItem, 'id' | 'timestamp'>) => void;
  prefilledPrompt?: string;
  clearPrefill?: () => void;
  projects: Project[];
}

type GeneratorMode = 'GENERATE' | 'EDIT';
type EngineType = 'FLASH' | 'PRO' | 'ULTRA';

interface StylePreset {
  id: string;
  name: string;
  prompt: string;
  icon: string;
}

const STYLE_PRESETS: StylePreset[] = [
  { id: 'none', name: 'Original', prompt: '', icon: '🎯' },
  { id: 'cinematic', name: 'Cinematic', prompt: 'cinematic lighting, dramatic, high fidelity, 8k, detailed, professional photography', icon: '🎬' },
  { id: '3d', name: '3D Render', prompt: 'octane render, unreal engine 5, raytraced shadows, 4k, hyper-detailed, metallic textures', icon: '🧊' },
  { id: 'cyberpunk', name: 'Cyberpunk', prompt: 'neon lights, futuristic, urban cityscape, tech-wear, glowing accents, synthwave palette', icon: '🏙️' },
  { id: 'anime', name: 'Anime', prompt: 'studio ghibli style, vibrant colors, hand-drawn aesthetic, high quality anime art', icon: '⛩️' },
  { id: 'oil', name: 'Oil Painting', prompt: 'thick brushstrokes, classical art style, canvas texture, museum quality oil painting', icon: '🎨' },
];

const ImageGenerator: React.FC<ImageGeneratorProps> = ({ onComplete, prefilledPrompt, clearPrefill, projects }) => {
  const lang = localStorage.getItem('app_language') || 'uz';
  const t = (translations as any)[lang];

  const [activeTab, setActiveTab] = useState<GeneratorMode>('GENERATE');
  const [engine, setEngine] = useState<EngineType>('ULTRA');
  const [prompt, setPrompt] = useState(prefilledPrompt || '');
  const [selectedStyle, setSelectedStyle] = useState<string>('none');
  const [selectedProjectId, setSelectedProjectId] = useState(projects[0]?.id || '');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>("1:1");
  const [imageSize, setImageSize] = useState<ImageSize>("1K");
  const [useSearch, setUseSearch] = useState(false);
  
  const [sourceImage, setSourceImage] = useState<{ base64: string, url: string } | null>(null);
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
        setSourceImage({ url: URL.createObjectURL(file), base64: base64 });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAction = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    setResult(null);

    const finalPrompt = selectedStyle !== 'none' 
      ? `${prompt}, ${STYLE_PRESETS.find(s => s.id === selectedStyle)?.prompt}`
      : prompt;

    try {
      let imageResult;
      if (activeTab === 'GENERATE') {
        switch(engine) {
          case 'ULTRA': imageResult = await GeminiService.generateImageUltra(finalPrompt, aspectRatio); break;
          case 'PRO': imageResult = await GeminiService.generateImagePro(finalPrompt, aspectRatio, imageSize, useSearch); break;
          default: imageResult = await GeminiService.generateImageStandard(finalPrompt, aspectRatio); break;
        }
      } else {
        if (!sourceImage) throw new Error("Iltimos, rasm yuklang.");
        imageResult = await GeminiService.editImage(sourceImage.base64, finalPrompt);
      }
      setResult(imageResult.url);
      onComplete({ 
        type: 'image', 
        prompt: finalPrompt, 
        url: imageResult.url, 
        projectId: selectedProjectId 
      });
    } catch (err: any) {
      alert("Xatolik: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-700 max-w-7xl mx-auto pb-32">
      <div className="flex justify-center">
        <div className="glass p-1 rounded-full flex items-center border border-white/10 bg-white/5 shadow-xl">
          <button 
            onClick={() => setActiveTab('GENERATE')}
            className={`px-10 py-3 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all ${activeTab === 'GENERATE' ? 'bg-indigo-600 text-white shadow-lg' : 'text-gray-500 hover:text-white'}`}
          >
            {t.generate_t2i}
          </button>
          <button 
            onClick={() => setActiveTab('EDIT')}
            className={`px-10 py-3 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all ${activeTab === 'EDIT' ? 'bg-indigo-600 text-white shadow-lg' : 'text-gray-500 hover:text-white'}`}
          >
            {t.edit_image}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-8">
          <div className="glass p-10 rounded-[3rem] border border-white/10 space-y-8 bg-white/5 shadow-2xl">
            <h3 className="text-2xl font-black text-white tracking-tight brand-title">Image Generator</h3>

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

            {activeTab === 'GENERATE' && (
              <div className="space-y-2">
                <label className="text-[9px] font-bold text-gray-500 uppercase tracking-widest">Engine</label>
                <div className="grid grid-cols-3 gap-2">
                  {['FLASH', 'PRO', 'ULTRA'].map(id => (
                    <button
                      key={id}
                      onClick={() => setEngine(id as EngineType)}
                      className={`py-3 rounded-xl border transition-all text-center ${engine === id ? 'bg-indigo-600/20 border-indigo-500 text-white shadow-lg' : 'bg-white/5 border-white/5 text-gray-500 hover:border-white/10'}`}
                    >
                      <span className="text-[9px] font-bold uppercase tracking-widest">{id === 'ULTRA' ? 'Imagen 4' : id}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'EDIT' && (
               <div className="space-y-2">
                 <label className="text-[9px] font-bold text-gray-500 uppercase tracking-widest">Source Image</label>
                 <button onClick={() => fileInputRef.current?.click()} className="w-full p-8 rounded-2xl bg-white/5 border-2 border-dashed border-white/10 hover:border-indigo-500 transition-all flex flex-col items-center gap-3 group">
                    <span className="text-3xl group-hover:scale-110 transition-transform">📸</span>
                    <span className="text-[9px] font-bold uppercase text-gray-500 group-hover:text-white">{sourceImage ? "Change Image" : "Select Image"}</span>
                 </button>
                 <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileUpload} />
                 {sourceImage && <img src={sourceImage.url} className="w-20 h-20 rounded-xl object-cover border border-white/10 mx-auto mt-4" />}
               </div>
            )}

            <div className="space-y-2">
              <label className="text-[9px] font-bold text-gray-500 uppercase tracking-widest">Style Preset</label>
              <div className="flex overflow-x-auto gap-2 pb-2 custom-scrollbar">
                {STYLE_PRESETS.map(s => (
                  <button key={s.id} onClick={() => setSelectedStyle(s.id)} className={`shrink-0 px-5 py-2.5 rounded-lg border text-[9px] font-bold uppercase tracking-widest transition-all ${selectedStyle === s.id ? 'bg-white text-black border-white shadow-lg' : 'bg-white/5 border-white/5 text-gray-500 hover:text-white hover:border-white/10'}`}>
                    {s.icon} {s.name}
                  </button>
                ))}
              </div>
            </div>

            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={t.prompt_placeholder}
              className="w-full bg-white/5 border border-white/10 rounded-2xl p-6 min-h-[140px] text-base focus:outline-none focus:border-indigo-500 transition-all resize-none brand-title text-white"
              disabled={loading}
            />

            <button
              onClick={handleAction}
              disabled={loading || !prompt}
              className={`w-full py-5 rounded-xl font-bold uppercase tracking-widest text-[10px] transition-all shadow-xl ${loading ? 'bg-gray-800 animate-pulse text-gray-500' : 'bg-indigo-600 text-white hover:scale-[1.02] active:scale-95 shadow-indigo-600/20'}`}
            >
              {loading ? 'Generating...' : 'Generate Image'}
            </button>
          </div>
        </div>

        <div className="lg:col-span-7 flex flex-col">
          <div className="glass flex-1 min-h-[500px] rounded-[4rem] border border-white/10 relative overflow-hidden bg-white/5 flex items-center justify-center p-10 shadow-2xl">
            {loading ? (
              <div className="text-center space-y-6">
                <div className="w-20 h-20 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto shadow-lg"></div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-indigo-400 animate-pulse">PROCESSING...</p>
              </div>
            ) : result ? (
              <div className="w-full h-full relative group animate-in zoom-in-95 duration-700">
                <img src={result} className="w-full h-full object-contain rounded-3xl shadow-2xl border border-white/5" alt="AI Output" />
                <div className="absolute inset-0 flex flex-col justify-end p-10 opacity-0 group-hover:opacity-100 transition-opacity bg-gradient-to-t from-black/80 via-transparent to-transparent rounded-3xl">
                   <div className="flex gap-3">
                     <a href={result} download="eldorodo_art.png" className="flex-1 py-4 bg-white text-black text-center rounded-xl font-bold uppercase text-[9px] tracking-widest hover:bg-indigo-600 hover:text-white transition-all">Download</a>
                     <button onClick={() => setResult(null)} className="px-8 py-4 bg-white/10 text-white/60 border border-white/10 rounded-xl font-bold uppercase text-[9px] hover:text-white">Reset</button>
                   </div>
                </div>
              </div>
            ) : (
              <div className="text-center opacity-10 grayscale space-y-6 group cursor-default">
                <span className="text-9xl block transition-transform duration-1000 group-hover:scale-110">🎨</span>
                <p className="text-[11px] font-bold uppercase tracking-widest brand-title">Preview Area</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImageGenerator;
