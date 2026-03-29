
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { GenerationHistoryItem } from '../types';

interface Message {
  role: 'user' | 'model';
  text: string;
}

interface NeuralChatProps {
  onComplete: (item: Omit<GenerationHistoryItem, 'id' | 'timestamp'>) => void;
}

const NeuralChat: React.FC<NeuralChatProps> = ({ onComplete }) => {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', text: 'Salom! Men Eldorodo AI yordamchisiman. Sizga qanday yordam bera olaman?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo(0, scrollRef.current.scrollHeight);
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setLoading(true);

    try {
      const customKey = localStorage.getItem('custom_gemini_key');
      const apiKey = (customKey && customKey.trim() !== '') ? customKey : process.env.API_KEY;
      const ai = new GoogleGenAI({ apiKey });
      const chat = ai.chats.create({
        model: 'gemini-3-flash-preview',
        config: {
          systemInstruction: 'Siz Eldorodo AI tizimining professional yordamchisiz. Foydalanuvchiga kreativ loyihalar, marketing va video yaratishda yordam berasiz. Javoblaringiz qisqa, professional va foydali bo\'lsin.'
        }
      });

      const responseStream = await chat.sendMessageStream({ message: userMsg });
      let fullText = '';
      
      setMessages(prev => [...prev, { role: 'model', text: '' }]);
      
      for await (const chunk of responseStream) {
        fullText += chunk.text;
        setMessages(prev => {
          const newMsgs = [...prev];
          newMsgs[newMsgs.length - 1].text = fullText;
          return newMsgs;
        });
      }
      onComplete({ type: 'chat', prompt: `Chat: ${userMsg.substring(0, 30)}`, url: '' });
    } catch (err: any) {
      setMessages(prev => [...prev, { role: 'model', text: "Xatolik yuz berdi: " + err.message }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto h-[calc(100vh-250px)] flex flex-col space-y-6 animate-in fade-in duration-700">
      <div className="flex flex-col gap-1">
        <h1 className="text-4xl font-black text-white tracking-tight brand-title">AI Assistant</h1>
        <p className="text-gray-500 text-[10px] font-bold uppercase tracking-widest">Powered by Gemini 3 Pro</p>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-6 p-8 glass rounded-[2.5rem] border border-white/10 bg-white/5 custom-scrollbar shadow-2xl">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] p-6 rounded-[1.5rem] text-sm leading-relaxed font-medium ${
              msg.role === 'user' 
              ? 'bg-indigo-600 text-white rounded-tr-none shadow-lg' 
              : 'bg-white/10 text-white border border-white/5 rounded-tl-none'
            }`}>
              {msg.text || <div className="flex gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-white/40 animate-bounce"></span><span className="w-1.5 h-1.5 rounded-full bg-white/40 animate-bounce delay-100"></span><span className="w-1.5 h-1.5 rounded-full bg-white/40 animate-bounce delay-200"></span></div>}
            </div>
          </div>
        ))}
      </div>

      <div className="flex gap-4 p-2 glass rounded-full border border-white/10 bg-white/5 shadow-2xl">
        <input 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Type your message..."
          className="flex-1 bg-transparent px-8 py-4 text-base text-white focus:outline-none brand-title placeholder:text-white/20"
        />
        <button 
          onClick={handleSend}
          disabled={loading || !input.trim()}
          className={`w-14 h-14 rounded-full flex items-center justify-center text-xl transition-all duration-300 ${loading ? 'bg-gray-800 animate-pulse' : 'bg-white text-black hover:bg-indigo-500 hover:text-white active:scale-95 shadow-xl'}`}
        >
          {loading ? '⏳' : '➔'}
        </button>
      </div>
    </div>
  );
};

export default NeuralChat;
