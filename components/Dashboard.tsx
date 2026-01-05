import React, { useState } from 'react';
import { DesignProject, UserData } from '../types';
import { generateProjectStructure } from '../services/gemini';
import Logo from './Logo';

interface DashboardProps {
  user: UserData;
  projects: DesignProject[];
  trash: DesignProject[];
  onOpenProject: (proj: DesignProject) => void;
  onDeleteProject: (id: string) => void;
  onRestoreProject: (id: string) => void;
  onPermanentDelete: (id: string) => void;
  onCreate: (config: Partial<DesignProject>) => void;
  isPro: boolean;
  t: (key: string) => string;
  onGoPro: () => void;
  onOpenSettings: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ 
  user, projects, trash, onOpenProject, onDeleteProject, onRestoreProject, onPermanentDelete, onCreate, isPro, t, onGoPro, onOpenSettings 
}) => {
  const [magicPrompt, setMagicPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [showCustom, setShowCustom] = useState(false);
  const [customDim, setCustomDim] = useState({ w: 1920, h: 1080 });
  const [viewState, setViewState] = useState<'main' | 'all' | 'trash'>('main');

  const categories = [
    { name: t('catCommercial'), width: 1920, height: 1080, icon: '📺', color: 'bg-blue-500' },
    { name: t('catYoutube'), width: 1280, height: 720, icon: '▶️', color: 'bg-red-500' },
    { name: t('catInstagram'), width: 1080, height: 1350, icon: '📸', color: 'bg-pink-500' },
    { name: t('catLinkedIn'), width: 1584, height: 396, icon: '💼', color: 'bg-indigo-700' },
    { name: t('catEvent'), width: 1200, height: 1800, icon: '🎭', color: 'bg-orange-500' },
    { name: t('catPresentation'), width: 1920, height: 1080, icon: '📊', color: 'bg-emerald-500' },
    { name: t('catBusiness'), width: 1050, height: 600, icon: '💳', color: 'bg-slate-700' },
    { name: t('catLogo'), width: 1000, height: 1000, icon: '🎨', color: 'bg-violet-500' },
  ];

  const handleMagicStart = async () => {
    if (!magicPrompt) return;
    if (!isPro) {
      onGoPro();
      return;
    }
    setIsGenerating(true);
    try {
      const structure = await generateProjectStructure(magicPrompt);
      onCreate({
        ...structure,
        width: 1920,
        height: 1080,
        elements: structure.elements.map((el: any) => ({
          ...el,
          id: Math.random().toString(36).substr(2, 9),
          rotation: 0,
          style: {
             ...el.style,
             borderRadius: el.style.borderRadius || 0,
             fontFamily: 'Inter',
             fontWeight: '700'
          }
        }))
      });
    } catch (e) {
      console.error(e);
      alert('AI Generation failed. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const renderProjectCard = (p: DesignProject, isTrash: boolean = false) => (
    <div key={p.id} className="group relative">
      <div 
        onClick={() => !isTrash && onOpenProject(p)}
        className={`aspect-video bg-white dark:bg-slate-800 rounded-[2rem] border-2 border-slate-100 dark:border-slate-700 flex items-center justify-center shadow-sm transition-all overflow-hidden ${!isTrash ? 'group-hover:shadow-2xl group-hover:border-indigo-500/50 cursor-pointer' : 'opacity-70'}`}
      >
        <div className="absolute inset-0 flex items-center justify-center bg-slate-50 dark:bg-slate-900 transition-colors" style={{ backgroundColor: p.backgroundColor }}>
          <span className="text-slate-400 dark:text-slate-600 font-black uppercase tracking-[0.3em] text-[12px]">{p.category || t('placeholderProject')}</span>
        </div>
      </div>
      
      {!isTrash ? (
        <button 
          onClick={(e) => { e.stopPropagation(); onDeleteProject(p.id); }}
          className="absolute top-4 right-4 w-10 h-10 bg-white dark:bg-slate-800 text-red-500 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all shadow-xl hover:bg-red-50"
          title={t('delete')}
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.3} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
        </button>
      ) : (
        <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-all">
          <button 
            onClick={() => onRestoreProject(p.id)}
            className="w-10 h-10 bg-white dark:bg-slate-800 text-indigo-600 rounded-full flex items-center justify-center shadow-xl hover:bg-indigo-50"
            title={t('restore')}
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.3} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
          </button>
        </div>
      )}
      <div className="mt-5 px-2">
        <p className="text-lg font-black text-slate-900 dark:text-white truncate tracking-tight">{p.name}</p>
        <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] mt-1">{t('modified')} {t('ago')}</p>
      </div>
    </div>
  );

  if (viewState === 'all' || viewState === 'trash') {
    const isTrashView = viewState === 'trash';
    const items = isTrashView ? trash : projects;
    
    return (
      <div className="min-h-full bg-slate-50 dark:bg-slate-950 p-16 transition-colors overflow-y-auto custom-scrollbar">
        <div className="max-w-[1600px] mx-auto">
          <div className="flex items-center justify-between mb-16">
            <div className="flex items-center gap-10">
              <button 
                onClick={() => setViewState('main')}
                className="w-14 h-14 bg-white dark:bg-slate-900 rounded-[2rem] flex items-center justify-center shadow-xl text-slate-400 hover:text-indigo-500 transition-all border border-slate-100 dark:border-slate-800"
              >
                <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 19l-7-7 7-7" /></svg>
              </button>
              <h2 className="text-6xl font-black text-slate-900 dark:text-white tracking-tighter">
                {isTrashView ? t('trash') : t('allProjects')}
              </h2>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-12">
            {items.map(p => renderProjectCard(p, isTrashView))}
            {items.length === 0 && (
              <div className="col-span-full py-40 text-center text-slate-400 font-bold uppercase tracking-[0.5em] border-4 border-dashed border-slate-200 dark:border-slate-800 rounded-[5rem]">
                {isTrashView ? t('emptyTrash') : 'No designs yet.'}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-full bg-slate-50 dark:bg-slate-950 font-sans relative transition-colors overflow-y-auto custom-scrollbar">
      <nav className="h-24 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-16 sticky top-0 z-50 transition-colors shadow-sm">
        <div className="flex items-center gap-5">
          <Logo />
          <span className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter ml-2">Lumina <span className="text-indigo-600">Studio</span></span>
        </div>
        <div className="flex items-center gap-8">
          <button 
            onClick={onOpenSettings}
            className="p-3 text-slate-400 hover:text-indigo-600 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-2xl transition-all border border-transparent hover:border-slate-200 dark:hover:border-slate-700"
            title={t('settings')}
          >
            <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </button>
          <div className="flex items-center gap-4 px-5 py-2.5 bg-slate-50 dark:bg-slate-800 rounded-full border border-slate-200 dark:border-slate-700 select-none shadow-inner">
            <span className="text-sm font-black text-slate-700 dark:text-slate-300 tracking-tight">{user.name}</span>
            <div className={`w-10 h-10 rounded-2xl shadow-xl overflow-hidden border-2 transition-all ${isPro ? 'border-amber-400 ring-2 ring-amber-400/20' : 'border-white dark:border-slate-600'}`}>
              <img src={user.avatar} alt="avatar" className="w-full h-full object-cover" />
            </div>
            {isPro && <span className="bg-amber-400 text-[8px] font-black text-white px-2 py-0.5 rounded-full uppercase tracking-widest -ml-2 mb-4 shadow-lg shadow-amber-400/30">PRO</span>}
          </div>
        </div>
      </nav>

      <main className="max-w-[1400px] mx-auto px-16 py-16 pb-32">
        {!isPro && (
          <div className="mb-12 p-8 bg-indigo-600 rounded-[3rem] text-white flex items-center justify-between shadow-2xl animate-in slide-in-from-top-4">
             <div className="flex items-center gap-6">
                <span className="text-5xl">⚡</span>
                <div>
                   <h2 className="text-2xl font-black">{t('adPro')}</h2>
                   <p className="font-bold opacity-80">{t('proBenefit3')} & {t('proBenefit4')}.</p>
                </div>
             </div>
             <button onClick={onGoPro} className="px-10 py-4 bg-white text-indigo-600 rounded-2xl font-black text-lg hover:bg-slate-100 transition-colors">{t('upgradeNow')}</button>
          </div>
        )}

        <div className="mb-20">
          <h1 className="text-8xl font-black text-slate-900 dark:text-white tracking-tighter leading-[0.85] mb-12">
             {t('welcome').split(' ').slice(0, -1).join(' ')} <br/><span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">{t('welcome').split(' ').slice(-1).join(' ')}</span>
          </h1>
          
          <div className="flex flex-col md:flex-row gap-6 items-center">
            <div className="relative flex-1 group w-full">
              <input 
                type="text" 
                value={magicPrompt}
                onChange={(e) => setMagicPrompt(e.target.value)}
                placeholder={t('magicPlaceholder')} 
                className="w-full h-24 pl-20 pr-48 rounded-[3rem] border-2 border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 text-2xl font-bold shadow-2xl shadow-indigo-500/5 focus:border-indigo-500 focus:ring-0 transition-all outline-none dark:text-white placeholder:text-slate-300"
              />
              <div className="absolute left-8 top-1/2 -translate-y-1/2 text-4xl">✨</div>
              <button 
                onClick={handleMagicStart}
                disabled={isGenerating}
                className="absolute right-5 top-1/2 -translate-y-1/2 px-12 py-5 bg-indigo-600 text-white rounded-[2rem] font-black text-xl hover:bg-indigo-700 transition-all active:scale-95 shadow-2xl shadow-indigo-600/30 disabled:opacity-50"
              >
                {isGenerating ? '...' : t('magicStart')}
              </button>
            </div>
            
            <button 
              onClick={() => setShowCustom(!showCustom)}
              className="h-24 px-12 bg-white dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 rounded-[3rem] font-black text-2xl text-slate-700 dark:text-slate-300 hover:border-indigo-500 shadow-2xl shadow-slate-500/5 transition-all"
            >
              {t('customSize')}
            </button>
          </div>

          {showCustom && (
            <div className="mt-8 p-12 bg-white dark:bg-slate-900 rounded-[4rem] border-2 border-slate-100 dark:border-slate-800 shadow-[0_40px_100px_rgba(0,0,0,0.1)] flex items-center gap-12 animate-in slide-in-from-top-4 duration-700">
              <div className="flex flex-col gap-3">
                <span className="text-xs font-black text-slate-400 uppercase tracking-[0.3em]">{t('width')}</span>
                <input 
                  type="number" 
                  value={customDim.w} 
                  onChange={(e) => setCustomDim({...customDim, w: parseInt(e.target.value)})}
                  className="w-48 px-8 py-5 bg-slate-50 dark:bg-slate-800 border-none rounded-3xl font-black text-2xl text-slate-800 dark:text-white"
                />
              </div>
              <div className="flex flex-col gap-3">
                <span className="text-xs font-black text-slate-400 uppercase tracking-[0.3em]">{t('height')}</span>
                <input 
                  type="number" 
                  value={customDim.h} 
                  onChange={(e) => setCustomDim({...customDim, h: parseInt(e.target.value)})}
                  className="w-48 px-8 py-5 bg-slate-50 dark:bg-slate-800 border-none rounded-3xl font-black text-2xl text-slate-800 dark:text-white"
                />
              </div>
              <button 
                onClick={() => onCreate({ width: customDim.w, height: customDim.h, name: 'Untitled Design' })}
                className="mt-6 px-16 py-6 bg-indigo-600 text-white rounded-3xl font-black text-xl shadow-[0_20px_50px_rgba(79,70,229,0.3)] hover:scale-[1.02] transition-transform"
              >
                {t('createBlank')}
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-12 mb-32">
          {categories.map((cat) => (
            <button
              key={cat.name}
              onClick={() => onCreate({ width: cat.width, height: cat.height, name: `Untitled ${cat.name}`, category: cat.name })}
              className="group bg-white dark:bg-slate-900 p-10 rounded-[3.5rem] border-2 border-slate-50 dark:border-slate-800 shadow-xl hover:shadow-[0_40px_80px_rgba(0,0,0,0.1)] hover:border-indigo-500/40 hover:-translate-y-3 transition-all text-left overflow-hidden relative"
            >
              <div className={`w-20 h-20 ${cat.color} rounded-[2rem] flex items-center justify-center text-5xl mb-8 group-hover:scale-110 transition-transform shadow-2xl`}>
                {cat.icon}
              </div>
              <h3 className="font-black text-2xl text-slate-900 dark:text-white mb-2 tracking-tight">{cat.name}</h3>
              <p className="text-sm text-slate-400 font-bold uppercase tracking-[0.2em]">{cat.width} x {cat.height} px</p>
              <div className="absolute -bottom-6 -right-6 opacity-[0.03] group-hover:opacity-10 transition-opacity">
                <span className="text-[12rem]">{cat.icon}</span>
              </div>
            </button>
          ))}
        </div>

        <div className="bg-white/40 dark:bg-slate-900/40 p-16 rounded-[5rem] border-2 border-dashed border-slate-200 dark:border-slate-800 transition-colors">
          <div className="flex items-center justify-between mb-16">
            <h2 className="text-5xl font-black text-slate-900 dark:text-white tracking-tighter">{t('recentProjects')}</h2>
            <div className="flex gap-6">
              <button 
                onClick={() => setViewState('trash')}
                className="px-8 py-3 bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-[2rem] font-black text-sm hover:scale-105 transition-all flex items-center gap-3 border border-slate-200 dark:border-slate-700 shadow-sm"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                {trash.length} {t('trash')}
              </button>
              <button 
                onClick={() => setViewState('all')}
                className="px-10 py-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-[2rem] font-black text-sm hover:scale-105 transition-all shadow-xl"
              >
                {t('viewAll')}
              </button>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
             {projects.slice(0, 4).map(p => renderProjectCard(p))}
             {projects.length === 0 && (
               <div className="col-span-full py-20 text-center text-slate-400 font-bold uppercase tracking-[0.4em] border-2 border-slate-200 dark:border-slate-800 rounded-[4rem] border-dashed">
                 {t('noRecent')}
               </div>
             )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;