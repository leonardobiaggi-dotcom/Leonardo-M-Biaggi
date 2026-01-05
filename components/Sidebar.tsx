import React, { useState, useRef } from 'react';
import { SidebarTab, ElementType, DesignProject } from '../types';
import { generateMagicLayout } from '../services/gemini';

interface SidebarProps {
  activeTab: SidebarTab;
  t: (key: string) => string;
  onAddElement: (type: ElementType, content?: string, extra?: any) => void;
  project: DesignProject;
  setProject: (p: DesignProject) => void;
  isPro: boolean;
  user: { name: string; email: string; avatar: string };
  setUser: (u: any) => void;
  onUpgrade?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, t, onAddElement, project, setProject, isPro, user, setUser, onUpgrade }) => {
  const [layoutPrompt, setLayoutPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [templateCategory, setTemplateCategory] = useState<string>('Modern');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleMagicLayout = async () => {
    if (!layoutPrompt) return;
    if (!isPro) {
      onUpgrade?.();
      return;
    }
    setIsGenerating(true);
    try {
      const result = await generateMagicLayout(layoutPrompt);
      setProject({ ...project, backgroundColor: result.suggestedColor });
      onAddElement('text', result.headline, { fontSize: 64, color: '#ffffff' });
      onAddElement('text', result.subheadline, { fontSize: 24, y: 250, color: '#ffffff', opacity: 0.8 });
    } catch (e) {
      console.error(e);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files[0]) {
      const reader = new FileReader();
      reader.onload = (re) => {
        onAddElement('image', re.target?.result as string);
      };
      reader.readAsDataURL(files[0]);
    }
  };

  const categories: Record<string, { name: string; color: string; width?: number; height?: number }[]> = {
    Modern: [
      { name: 'Pure Minimalist', color: '#ffffff' },
      { name: 'Dark Studio', color: '#121212' },
      { name: 'Sky Gradient', color: '#0ea5e9' },
      { name: 'Slate Gray', color: '#334155' },
      { name: 'Soft Peach', color: '#fff1f2' },
      { name: 'Midnight', color: '#0f172a' },
      { name: 'Lime Pulse', color: '#84cc16' },
      { name: 'Abstract Blue', color: '#2563eb' },
      { name: 'Warm Charcoal', color: '#1c1917' },
      { name: 'Electric Violet', color: '#8b5cf6' },
      { name: 'Cyberpunk', color: '#000000' },
      { name: 'Snowy Peak', color: '#f8fafc' },
      { name: 'Cloudy Sky', color: '#cbd5e1' },
      { name: 'Modern Clay', color: '#78716c' },
      { name: 'Sunset Glow', color: '#fca5a5' },
    ],
    Marketing: [
      { name: 'Promo Banner', color: '#dc2626', width: 1920, height: 480 },
      { name: 'Sale Story', color: '#f97316', width: 1080, height: 1920 },
      { name: 'Product Launch', color: '#10b981', width: 1200, height: 1200 },
      { name: 'Discount Card', color: '#fbbf24', width: 800, height: 400 },
      { name: 'Email Header', color: '#4f46e5', width: 600, height: 200 },
      { name: 'Flash Sale', color: '#be123c', width: 1080, height: 1350 },
      { name: 'Newsletter', color: '#064e3b', width: 1200, height: 1600 },
      { name: 'Podcast Cover', color: '#7c3aed', width: 1400, height: 1400 },
      { name: 'Ad Grid', color: '#334155', width: 1080, height: 1080 },
      { name: 'Leaderboard', color: '#1e293b', width: 728, height: 90 },
      { name: 'Vertical Ad', color: '#f59e0b', width: 160, height: 600 },
      { name: 'Skyscraper', color: '#3b82f6', width: 300, height: 600 },
    ],
    Creative: [
      { name: 'Artistic Vibe', color: '#ec4899' },
      { name: 'Graffiti Style', color: '#111827' },
      { name: 'Watercolour', color: '#e0f2fe' },
      { name: 'Retro Neon', color: '#1e1b4b' },
      { name: 'Muted Earth', color: '#78350f' },
      { name: 'Forest Green', color: '#065f46' },
      { name: 'Candy Crush', color: '#fb7185' },
      { name: 'Sunny Days', color: '#fef3c7' },
      { name: 'Moonlight', color: '#1e293b' },
      { name: 'Deep Berry', color: '#831843' },
      { name: 'Electric Lime', color: '#d9f99d' },
      { name: 'Rose Petal', color: '#ffe4e6' },
      { name: 'Deep Sea', color: '#1e3a8a' },
      { name: 'Desert Sand', color: '#fde68a' },
      { name: 'Volcanic Ash', color: '#44403c' },
    ],
    Social: [
      { name: 'Insta Square', color: '#fdf4ff', width: 1080, height: 1080 },
      { name: 'FB Banner', color: '#171717', width: 1200, height: 628 },
      { name: 'Twitter Post', color: '#ffffff', width: 1600, height: 900 },
      { name: 'LinkedIn Header', color: '#004182', width: 1584, height: 396 },
      { name: 'Snap Story', color: '#000000', width: 1080, height: 1920 },
      { name: 'Profile Pic', color: '#6366f1', width: 500, height: 500 },
      { name: 'TikTok BG', color: '#111827', width: 1080, height: 1920 },
      { name: 'Pinterest Pin', color: '#ef4444', width: 1000, height: 1500 },
    ],
    Banners: [
      { name: 'Web Wide', color: '#f3f4f6', width: 728, height: 90 },
      { name: 'Twitch Header', color: '#9146ff', width: 1920, height: 480 },
      { name: 'Youtube Cover', color: '#ff0000', width: 2560, height: 1440 },
      { name: 'Etsy Banner', color: '#fef2f2', width: 1200, height: 300 },
      { name: 'Medium Ad', color: '#cbd5e1', width: 300, height: 250 },
      { name: 'Large Ad', color: '#94a3b8', width: 336, height: 280 },
    ]
  };

  const applyTemplate = (t_item: any) => {
    setProject({
      ...project,
      backgroundColor: t_item.color,
      width: t_item.width || project.width,
      height: t_item.height || project.height,
    });
  };

  return (
    <div className="p-8 flex flex-col gap-8 h-full overflow-y-auto custom-scrollbar">
      <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tighter">{t(activeTab.toLowerCase().replace(' ', ''))}</h2>

      {activeTab === SidebarTab.Account && (
        <div className="space-y-6 animate-in fade-in duration-300">
            <div className="flex flex-col items-center gap-5 py-6 bg-slate-50 dark:bg-slate-800/50 rounded-3xl border-2 border-slate-100 dark:border-slate-800">
                <div className="w-24 h-24 rounded-[2rem] bg-slate-200 dark:bg-slate-700 border-4 border-white dark:border-slate-600 shadow-xl overflow-hidden relative">
                    <img src={user.avatar} alt="avatar" className="w-full h-full object-cover" />
                </div>
                <div className="text-center">
                    <p className="font-black text-slate-900 dark:text-white text-xl tracking-tight">{user.name}</p>
                    <div className="flex flex-col items-center gap-2 mt-1">
                        {isPro ? (
                            <span className="bg-indigo-600 text-white text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest shadow-lg shadow-indigo-600/20">✨ {t('proMember')}</span>
                        ) : (
                            <>
                              <span className="bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-400 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest">Free Plan</span>
                              <button 
                                onClick={onUpgrade}
                                className="text-[11px] font-black text-indigo-600 dark:text-indigo-400 hover:underline mt-1 tracking-widest uppercase"
                              >
                                {t('upgradeNow')}
                              </button>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
      )}

      {activeTab === SidebarTab.Uploads && (
        <div className="flex flex-col gap-6 animate-in fade-in">
          <div className="p-10 border-4 border-dashed border-slate-100 dark:border-slate-800 rounded-[3rem] flex flex-col items-center justify-center text-center gap-4 hover:border-indigo-500/30 transition-colors">
            <div className="w-16 h-16 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center text-3xl">📤</div>
            <div>
              <p className="font-black text-slate-800 dark:text-white text-lg tracking-tight">{t('uploadTitle')}</p>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">PNG, JPG up to 10MB</p>
            </div>
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="mt-4 px-8 py-3 bg-indigo-600 text-white rounded-full font-black text-sm shadow-xl shadow-indigo-600/20 hover:bg-indigo-700 transition-all"
            >
              {t('uploadBtn')}
            </button>
            <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileUpload} />
          </div>
        </div>
      )}

      {activeTab === SidebarTab.MagicLayout && (
        <div className="flex flex-col gap-6 animate-in slide-in-from-left-4 relative">
          {!isPro && (
            <div className="absolute inset-0 bg-white/60 dark:bg-slate-900/60 backdrop-blur-[2px] z-10 flex flex-col items-center justify-center p-6 text-center rounded-3xl border-2 border-dashed border-indigo-500/20">
               <span className="text-3xl mb-3">✨</span>
               <p className="font-black text-indigo-600 uppercase tracking-widest text-xs">{t('proOnly')}</p>
               <button onClick={onUpgrade} className="mt-4 px-6 py-2 bg-indigo-600 text-white rounded-full font-black text-xs">{t('upgradeNow')}</button>
            </div>
          )}
          <p className="text-sm text-slate-500 dark:text-slate-400 font-bold leading-relaxed">Describe your vision, and Lumina's AI will craft a high-conversion layout for you.</p>
          <textarea
            value={layoutPrompt}
            onChange={(e) => setLayoutPrompt(e.target.value)}
            placeholder="e.g. A luxury hotel grand opening banner with gold accents..."
            className="w-full h-40 p-5 rounded-[2rem] border-2 border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 text-sm font-bold resize-none transition-all dark:text-white"
          />
          <button
            onClick={handleMagicLayout}
            disabled={isGenerating}
            className="w-full py-5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-[2rem] font-black text-lg shadow-2xl shadow-indigo-600/30 disabled:opacity-50 hover:scale-[1.02] transition-all active:scale-95"
          >
            {isGenerating ? 'Designing...' : `✨ ${t('magiclayout')}`}
          </button>
        </div>
      )}

      {activeTab === SidebarTab.Templates && (
        <div className="flex flex-col gap-6">
          <div className="flex gap-2 overflow-x-auto pb-4 scrollbar-hide snap-x">
            {Object.keys(categories).map((cat) => (
              <button 
                key={cat}
                onClick={() => setTemplateCategory(cat)}
                className={`px-5 py-2.5 rounded-full text-[11px] font-black uppercase tracking-widest transition-all snap-start whitespace-nowrap shadow-sm ${templateCategory === cat ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'}`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-5 pr-2">
             {categories[templateCategory].map(t_item => (
               <button
                 key={t_item.name}
                 onClick={() => applyTemplate(t_item)}
                 className="group flex flex-col gap-3 text-left animate-in fade-in slide-in-from-bottom-2"
               >
                 <div className="aspect-[4/3] rounded-2xl border-2 border-slate-100 dark:border-slate-800 overflow-hidden shadow-sm transition-all group-hover:shadow-2xl group-hover:border-indigo-500/50" style={{ backgroundColor: t_item.color }}>
                   <div className="w-full h-full bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px]">
                     <span className="text-[11px] font-black text-white bg-black/40 px-3 py-1.5 rounded-full uppercase tracking-widest border border-white/20">{t('apply')}</span>
                   </div>
                 </div>
                 <div className="px-1">
                  <span className="text-[11px] font-black text-slate-800 dark:text-slate-200 uppercase tracking-widest block truncate">{t_item.name}</span>
                  {t_item.width && <span className="text-[9px] text-slate-400 font-bold">{t_item.width}x{t_item.height}</span>}
                 </div>
               </button>
             ))}
          </div>
        </div>
      )}

      {activeTab === SidebarTab.Text && (
        <div className="space-y-4 animate-in slide-in-from-right-4">
          <button onClick={() => onAddElement('text', 'HEADLINE', { fontSize: 64 })} className="w-full py-6 text-left px-6 rounded-3xl border-2 border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 hover:border-indigo-500 font-black text-3xl transition-all shadow-sm tracking-tighter dark:text-white">Headline</button>
          <button onClick={() => onAddElement('text', 'Subheading', { fontSize: 32 })} className="w-full py-5 text-left px-6 rounded-3xl border-2 border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 hover:border-indigo-500 font-black text-xl transition-all text-slate-700 dark:text-slate-300 shadow-sm tracking-tight">Subheading</button>
          <button onClick={() => onAddElement('text', 'Paragraph text content', { fontSize: 18, fontWeight: 'normal' })} className="w-full py-4 text-left px-6 rounded-3xl border-2 border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 hover:border-indigo-500 font-bold text-sm transition-all text-slate-500 dark:text-slate-400 shadow-sm">Body Text</button>
        </div>
      )}

      {activeTab === SidebarTab.Elements && (
        <div className="flex flex-col gap-6">
          <p className="text-xs text-slate-400 font-black uppercase tracking-widest">Choose a shape</p>
          <div className="grid grid-cols-2 gap-4">
            {[
              { name: 'Square', radius: 0, icon: '', bg: '#111' },
              { name: 'Pill', radius: 99, icon: '', bg: '#3b82f6' },
              { name: 'Card', radius: 24, icon: '', bg: '#ec4899' },
              { name: 'Circle', radius: 100, icon: '', bg: '#ef4444' },
              { name: 'Tag', radius: 8, icon: '', bg: '#f59e0b' },
              { name: 'Button', radius: 12, icon: '', bg: '#8b5cf6' },
              { name: 'Glass', radius: 32, icon: '', bg: 'rgba(255,255,255,0.2)' },
              { name: 'Blob', radius: 150, icon: '', bg: '#10b981' },
            ].map(s => (
              <button 
                key={s.name} 
                onClick={() => onAddElement('shape', '', { borderRadius: s.radius, backgroundColor: s.bg })} 
                className="aspect-square bg-slate-50 dark:bg-slate-800/50 rounded-3xl flex flex-col items-center justify-center hover:bg-white dark:hover:bg-slate-800 border-2 border-slate-50 dark:border-slate-800 hover:border-indigo-500 transition-all shadow-sm group overflow-hidden"
              >
                <div 
                   className="w-16 h-16 mb-2 shadow-xl flex items-center justify-center transition-transform group-hover:scale-110 border border-black/5" 
                   style={{ backgroundColor: s.bg, borderRadius: `${Math.min(s.radius / 2.5, 32)}px` }}
                >
                </div>
                <span className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">{s.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Sidebar;