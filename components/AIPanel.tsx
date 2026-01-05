import React, { useState } from 'react';
import { generateImage, generateCopySuggestions, generateVideo } from '../services/gemini';

interface AIPanelProps {
  isPro: boolean;
  t: (key: string) => string;
  onAddImage: (url: string) => void;
  onUpgrade?: () => void;
}

const AIPanel: React.FC<AIPanelProps> = ({ isPro, t, onAddImage, onUpgrade }) => {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [status, setStatus] = useState('');

  const ensureApiKey = async () => {
    if (!(await (window as any).aistudio.hasSelectedApiKey())) {
      await (window as any).aistudio.openSelectKey();
    }
  };

  const handleGenerate = async () => {
    if (!prompt) return;
    if (!isPro) {
        onUpgrade?.();
        return;
    }
    try {
      await ensureApiKey();
      setIsGenerating(true);
      setStatus('Generating image...');
      const url = await generateImage(prompt, isPro);
      onAddImage(url);
      setStatus('');
    } catch (err) {
      console.error(err);
      setStatus('Error generating image');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGetCopy = async () => {
    if (!prompt) return;
    if (!isPro) {
        onUpgrade?.();
        return;
    }
    setIsGenerating(true);
    try {
      const results = await generateCopySuggestions(prompt);
      setSuggestions(results);
    } catch (err) {
      console.error(err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateVideo = async () => {
    if (!prompt) return;
    if (!isPro) {
        onUpgrade?.();
        return;
    }
    try {
      await ensureApiKey();
      setIsGenerating(true);
      setStatus('This may take a minute...');
      const url = await generateVideo(prompt);
      window.open(url, '_blank');
      setStatus('Video ready! (Opened in new tab)');
    } catch (err) {
      console.error(err);
      setStatus('Error generating video');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex flex-col gap-8 h-full overflow-y-auto custom-scrollbar">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-600/20">
            <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            </div>
            <h3 className="text-xl font-black text-slate-800 dark:text-white tracking-tight">{t('magicStudio')}</h3>
        </div>
        {!isPro && (
            <button 
                onClick={onUpgrade}
                className="text-[11px] font-black text-indigo-600 uppercase tracking-widest hover:underline"
            >
                {t('upgradeNow')}
            </button>
        )}
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 shadow-xl border border-slate-100 dark:border-slate-800 relative">
        {!isPro && (
          <div className="absolute inset-0 bg-white/60 dark:bg-slate-900/60 backdrop-blur-[1px] z-10 flex flex-col items-center justify-center p-6 text-center rounded-[2.5rem]">
             <span className="text-3xl mb-3">🔒</span>
             <p className="font-black text-indigo-600 uppercase tracking-widest text-[10px]">{t('proOnly')}</p>
          </div>
        )}
        <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3 block">AI Prompt</label>
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Describe what you want to create..."
          className="w-full h-32 p-5 rounded-2xl border-2 border-slate-50 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-sm font-bold focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 resize-none transition-all dark:text-white"
        />
        
        <div className="flex flex-col gap-3 mt-6">
          <button
            onClick={handleGenerate}
            disabled={isGenerating}
            className={`w-full py-4 rounded-2xl font-black text-sm transition-all flex items-center justify-center gap-3 ${isGenerating ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed' : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-xl shadow-indigo-600/20 active:scale-95'}`}
          >
            {isGenerating ? 'Processing...' : `✨ ${t('genMagicImg')}`}
          </button>
          
          <button
            onClick={handleGetCopy}
            disabled={isGenerating}
            className="w-full py-3.5 rounded-2xl font-black text-sm border-2 border-indigo-50 dark:border-indigo-900/30 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-all"
          >
            {t('marketingCopy')}
          </button>

          <button
            onClick={handleGenerateVideo}
            disabled={isGenerating}
            className="w-full py-3.5 rounded-2xl font-black text-sm text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all border-2 border-transparent"
          >
            {t('magicVideo')}
          </button>
        </div>
        {status && <p className="text-[11px] text-indigo-500 font-black mt-4 text-center animate-pulse">{status}</p>}
      </div>

      {suggestions.length > 0 && (
        <div className="bg-indigo-50/50 dark:bg-indigo-900/10 rounded-[2.5rem] p-8 border-2 border-indigo-100 dark:border-indigo-900/30 animate-in fade-in slide-in-from-bottom-2">
          <h4 className="text-[10px] font-black text-indigo-900 dark:text-indigo-300 uppercase tracking-widest mb-5">{t('copySuggestions')}</h4>
          <div className="flex flex-col gap-3">
            {suggestions.map((s, i) => (
              <div 
                key={i} 
                className="p-4 bg-white dark:bg-slate-950 rounded-2xl border-2 border-indigo-50 dark:border-indigo-900/50 text-xs font-bold text-slate-700 dark:text-slate-300 hover:border-indigo-300 cursor-pointer transition-colors shadow-sm"
                onClick={() => {
                  navigator.clipboard.writeText(s);
                  setStatus('Copied to clipboard!');
                  setTimeout(() => setStatus(''), 2000);
                }}
              >
                {s}
              </div>
            ))}
          </div>
        </div>
      )}

      {!isPro && (
        <div className="mt-auto pt-8">
            <div className="p-10 bg-slate-900 dark:bg-black rounded-[3rem] text-white shadow-2xl relative overflow-hidden group border border-slate-800">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 group-hover:scale-110 transition-transform" />
            <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-80 mb-2">LUMINA PRO</p>
            <p className="text-lg font-black tracking-tight mb-5 leading-tight">Unlock 4K generations and unlimited video exports.</p>
            <button 
                onClick={onUpgrade}
                className="w-full py-4 bg-indigo-600 text-white rounded-2xl text-sm font-black hover:bg-indigo-700 transition-colors shadow-xl shadow-indigo-600/30"
            >
                {t('upgradeNow')}
            </button>
            </div>
        </div>
      )}
    </div>
  );
};

export default AIPanel;