import React, { useState, useEffect, useRef } from 'react';
import { SidebarTab, DesignProject, CanvasElement, ElementType, AppView, ThemeMode, UserData } from './types';
import Sidebar from './components/Sidebar';
import Canvas from './components/Canvas';
import Toolbar from './components/Toolbar';
import Dashboard from './components/Dashboard';
import ProModal from './components/ProModal';
import AccountModal from './components/AccountModal';
import AuthView from './components/AuthView';
import Logo from './components/Logo';
import { translations } from './services/translations';

const App: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return localStorage.getItem('lumina_session') === 'active';
  });

  const [view, setView] = useState<AppView>('dashboard');
  const [activeTab, setActiveTab] = useState<SidebarTab>(SidebarTab.Templates);
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
  const [showProModal, setShowProModal] = useState(false);
  const [showAccountModal, setShowAccountModal] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [currentProject, setCurrentProject] = useState<DesignProject | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  // User accounts storage key
  const ACCOUNTS_KEY = 'lumina_stored_accounts';

  // Helper to get or set accounts
  const getAccounts = (): any[] => JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || '[]');
  const saveAccount = (user: UserData) => {
    const accounts = getAccounts();
    const index = accounts.findIndex(a => a.email === user.email);
    if (index >= 0) {
      accounts[index] = user;
    } else {
      accounts.push(user);
    }
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  };

  const [userData, setUserData] = useState<UserData>(() => {
    const activeEmail = localStorage.getItem('lumina_active_user');
    if (activeEmail) {
      const accounts = getAccounts();
      const found = accounts.find(a => a.email === activeEmail);
      if (found) return found;
    }
    return {
      name: 'Guest',
      email: 'guest@lumina.studio',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Guest',
      projects: [],
      trash: [],
      isPro: false,
      themeMode: 'system',
      language: localStorage.getItem('lumina_lang') || 'English'
    };
  });

  // Sync current user data with accounts storage whenever it changes
  useEffect(() => {
    if (isLoggedIn && userData.email !== 'guest@lumina.studio') {
      saveAccount(userData);
      localStorage.setItem('lumina_active_user', userData.email);
    }
    localStorage.setItem('lumina_lang', userData.language);
  }, [userData, isLoggedIn]);

  useEffect(() => {
    const applyTheme = () => {
      const mode = userData.themeMode;
      let isDark = false;
      if (mode === 'system') {
        isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      } else {
        isDark = mode === 'dark';
      }

      if (isDark) {
        document.documentElement.classList.add('dark');
        document.body.className = 'bg-slate-950 text-slate-100 overflow-hidden';
      } else {
        document.documentElement.classList.remove('dark');
        document.body.className = 'bg-slate-50 text-slate-900 overflow-hidden';
      }
    };

    applyTheme();
    
    if (userData.themeMode === 'system') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const listener = () => applyTheme();
      mediaQuery.addEventListener('change', listener);
      return () => mediaQuery.removeEventListener('change', listener);
    }
  }, [userData.themeMode]);

  const t = (key: string) => {
    const lang = userData.language;
    return translations[lang]?.[key] || translations['English'][key] || key;
  };

  const handleLogin = (remember: boolean, authData: { email: string, password?: string, name?: string, isSignup: boolean }) => {
    const accounts = getAccounts();
    
    if (authData.isSignup) {
      const newAvatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${authData.email}`;
      const newUser: UserData = {
        name: authData.name || 'Creator',
        email: authData.email,
        password: authData.password,
        avatar: newAvatar,
        projects: [],
        trash: [],
        isPro: false,
        themeMode: 'system',
        language: userData.language
      };
      saveAccount(newUser);
      setUserData(newUser);
    } else {
      const found = accounts.find(u => u.email === authData.email && u.password === authData.password);
      if (found) {
        setUserData(found);
      } else {
        throw new Error('invalidCredentials');
      }
    }
    
    setIsLoggedIn(true);
    localStorage.setItem('lumina_active_user', authData.email);
    if (remember) {
      localStorage.setItem('lumina_session', 'active');
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    localStorage.removeItem('lumina_session');
    localStorage.removeItem('lumina_active_user');
    setShowAccountModal(false);
    setView('dashboard');
    setUserData({
      name: 'Guest',
      email: 'guest@lumina.studio',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Guest',
      projects: [],
      trash: [],
      isPro: false,
      themeMode: 'system',
      language: 'English'
    });
  };

  const createNewProject = (config: Partial<DesignProject>) => {
    const newProj: DesignProject = {
      id: Math.random().toString(36).substr(2, 9),
      name: config.name || 'New Design',
      width: config.width || 1280,
      height: config.height || 720,
      elements: config.elements || [],
      backgroundColor: config.backgroundColor || '#ffffff',
      category: config.category
    };
    setUserData(prev => ({ ...prev, projects: [newProj, ...prev.projects] }));
    setCurrentProject(newProj);
    setView('editor');
  };

  const openProject = (proj: DesignProject) => {
    setCurrentProject(proj);
    setView('editor');
  };

  const moveToTrash = (id: string) => {
    const project = userData.projects.find(p => p.id === id);
    if (project) {
      setUserData(prev => ({
        ...prev,
        projects: prev.projects.filter(p => p.id !== id),
        trash: [{ ...project, deletedAt: Date.now() }, ...prev.trash]
      }));
      if (currentProject?.id === id) {
        setCurrentProject(null);
        setView('dashboard');
      }
    }
  };

  const restoreFromTrash = (id: string) => {
    const project = userData.trash.find(p => p.id === id);
    if (project) {
      setUserData(prev => ({
        ...prev,
        trash: prev.trash.filter(p => p.id !== id),
        projects: [project, ...prev.projects]
      }));
    }
  };

  const deletePermanently = (id: string) => {
    if (window.confirm(t('confirmDelete'))) {
      setUserData(prev => ({
        ...prev,
        trash: prev.trash.filter(p => p.id !== id)
      }));
    }
  };

  const updateCurrentProject = (updates: Partial<DesignProject>) => {
    if (!currentProject) return;
    const updated = { ...currentProject, ...updates };
    setCurrentProject(updated);
    setUserData(prev => ({
      ...prev,
      projects: prev.projects.map(p => p.id === updated.id ? updated : p)
    }));
  };

  const addElement = (type: ElementType, content: string = '', extraStyle: any = {}) => {
    if (!currentProject) return;
    
    // Spawns items in the exact middle
    const defaultWidth = type === 'text' ? 600 : 400;
    const defaultHeight = type === 'text' ? 120 : 400;
    const centerX = (currentProject.width / 2) - (defaultWidth / 2);
    const centerY = (currentProject.height / 2) - (defaultHeight / 2);

    const newElement: CanvasElement = {
      id: Math.random().toString(36).substr(2, 9),
      type,
      x: centerX,
      y: centerY,
      width: defaultWidth,
      height: defaultHeight,
      content: content || (type === 'text' ? 'New Element' : ''),
      rotation: 0,
      style: {
        fontSize: type === 'text' ? 42 : undefined,
        color: type === 'text' ? '#000000' : undefined,
        backgroundColor: type === 'shape' ? '#3b82f6' : 'transparent',
        borderRadius: 0,
        fontWeight: '700',
        textAlign: 'center',
        fontFamily: 'Inter',
        ...extraStyle
      }
    };
    updateCurrentProject({ elements: [...currentProject.elements, newElement] });
    setSelectedElementId(newElement.id);
  };

  const updateElement = (id: string, updates: Partial<CanvasElement>) => {
    if (!currentProject) return;
    updateCurrentProject({
      elements: currentProject.elements.map(el => (el.id === id ? { ...el, ...updates } : el))
    });
  };

  const deleteElement = (id: string) => {
    if (!currentProject) return;
    updateCurrentProject({
      elements: currentProject.elements.filter(el => el.id !== id)
    });
    setSelectedElementId(null);
  };

  const handleDownload = async () => {
    if (!currentProject) return;
    setIsDownloading(true);

    const canvas = document.createElement('canvas');
    canvas.width = currentProject.width;
    canvas.height = currentProject.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = currentProject.backgroundColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (const el of currentProject.elements) {
      ctx.save();
      ctx.translate(el.x + el.width / 2, el.y + el.height / 2);
      ctx.rotate((el.rotation * Math.PI) / 180);
      ctx.translate(-(el.width / 2), -(el.height / 2));

      if (el.type === 'shape') {
        ctx.fillStyle = el.style.backgroundColor || '#000';
        ctx.beginPath();
        const r = el.style.borderRadius || 0;
        ctx.roundRect(0, 0, el.width, el.height, r);
        ctx.fill();
      } else if (el.type === 'image') {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.src = el.content;
        await new Promise((resolve) => {
          img.onload = () => {
            ctx.drawImage(img, 0, 0, el.width, el.height);
            resolve(null);
          };
          img.onerror = () => resolve(null);
        });
      } else if (el.type === 'text') {
        ctx.fillStyle = el.style.color || '#000';
        ctx.font = `${el.style.fontWeight || '700'} ${el.style.fontSize}px ${el.style.fontFamily || 'Inter'}`;
        ctx.textAlign = el.style.textAlign || 'center';
        ctx.textBaseline = 'middle';
        const lines = el.content.split('\n');
        const lineHeight = (el.style.fontSize || 16) * 1.2;
        lines.forEach((line, i) => {
          const xPos = el.style.textAlign === 'center' ? el.width / 2 : (el.style.textAlign === 'right' ? el.width : 0);
          ctx.fillText(line, xPos, (el.height / 2) + (i - (lines.length - 1) / 2) * lineHeight);
        });
      }
      ctx.restore();
    }

    const link = document.createElement('a');
    link.download = `${currentProject.name.replace(/\s+/g, '_')}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    setIsDownloading(false);
  };

  const selectedElement = currentProject?.elements.find(el => el.id === selectedElementId);

  if (!isLoggedIn) {
    return (
      <AuthView 
        t={t} 
        onLogin={handleLogin} 
        language={userData.language} 
        setLanguage={(l) => setUserData(prev => ({ ...prev, language: l }))} 
      />
    );
  }

  return (
    <div className={`flex h-screen w-screen overflow-hidden font-sans transition-colors bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100`}>
      {view === 'dashboard' ? (
        <Dashboard 
          user={userData}
          t={t}
          projects={userData.projects}
          trash={userData.trash}
          onOpenProject={openProject}
          onDeleteProject={moveToTrash}
          onRestoreProject={restoreFromTrash}
          onPermanentDelete={deletePermanently}
          onCreate={createNewProject} 
          isPro={userData.isPro} 
          onGoPro={() => setShowProModal(true)} 
          onOpenSettings={() => setShowAccountModal(true)}
        />
      ) : (
        <>
          <div className="w-24 bg-slate-900 dark:bg-black flex flex-col items-center py-8 gap-10 text-white z-50 shadow-2xl transition-colors shrink-0">
            <button onClick={() => setView('dashboard')} className="hover:scale-110 transition-transform">
              <Logo className="w-14 h-14" />
            </button>
            <div className="flex flex-col gap-8">
              {Object.values(SidebarTab).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`group flex flex-col items-center gap-2 transition-all ${activeTab === tab ? 'text-indigo-400' : 'text-slate-500 hover:text-white'}`}
                >
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors ${activeTab === tab ? 'bg-white/10 shadow-inner' : 'group-hover:bg-white/5'}`}>
                    <span className="text-xl">{
                        tab === SidebarTab.Templates ? '🎨' : 
                        tab === SidebarTab.Elements ? '🧩' : 
                        tab === SidebarTab.Text ? 'T' : 
                        tab === SidebarTab.MagicLayout ? '✨' : 
                        tab === SidebarTab.Uploads ? '📤' : '👤'
                    }</span>
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-widest">{t(tab.toLowerCase().replace(' ', ''))}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="w-96 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 shadow-xl z-40 overflow-y-auto custom-scrollbar transition-colors shrink-0">
            <Sidebar 
              activeTab={activeTab} 
              t={t}
              onAddElement={addElement} 
              project={currentProject!} 
              setProject={updateCurrentProject}
              isPro={userData.isPro}
              user={userData}
              setUser={(u) => setUserData(prev => ({ ...prev, ...u }))}
              onUpgrade={() => setShowProModal(true)}
            />
          </div>

          <div className="flex-1 flex flex-col relative overflow-hidden bg-slate-100 dark:bg-slate-950 transition-colors">
            <header className="h-20 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-10 z-30 transition-colors">
              <div className="flex items-center gap-8">
                <button onClick={() => setView('dashboard')} className="text-slate-400 hover:text-indigo-500 transition-colors">
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                </button>
                <div className="flex flex-col">
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{t('rename')}</span>
                    <input 
                    value={currentProject?.name} 
                    onChange={(e) => updateCurrentProject({ name: e.target.value })}
                    className="font-black text-slate-800 dark:text-white bg-transparent border-none focus:ring-0 text-xl w-80 tracking-tight p-0 -mt-1"
                    />
                </div>
              </div>
              <div className="flex items-center gap-6">
                <button 
                  onClick={() => setShowAccountModal(true)}
                  className="p-3 text-slate-400 hover:text-indigo-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-2xl transition-all"
                  title={t('settings')}
                >
                  <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </button>
                <button 
                  onClick={() => setShowPreview(true)}
                  className="px-8 py-2.5 rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-200/50 dark:hover:bg-slate-800/50 font-black text-sm transition-all border border-slate-200 dark:border-slate-700"
                >
                  {t('preview')}
                </button>
                <button 
                  onClick={handleDownload}
                  disabled={isDownloading}
                  className="px-10 py-2.5 rounded-full bg-indigo-600 text-white hover:bg-indigo-700 font-black text-sm shadow-xl shadow-indigo-600/20 transition-all flex items-center gap-2"
                >
                  {isDownloading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Saving...
                    </>
                  ) : 'Download'}
                </button>
              </div>
            </header>

            {selectedElement && (
              <Toolbar 
                element={selectedElement} 
                onUpdate={(updates) => updateElement(selectedElement.id, updates)}
                onDelete={() => deleteElement(selectedElement.id)}
                t={t}
              />
            )}

            <main className="flex-1 overflow-auto p-20 flex items-center justify-center canvas-bg custom-scrollbar">
              <Canvas 
                project={currentProject!}
                selectedElementId={selectedElementId}
                onSelectElement={setSelectedElementId}
                onUpdateElement={updateElement}
              />
            </main>
          </div>
        </>
      )}

      {showProModal && <ProModal t={t} onClose={() => setShowProModal(false)} onSubscribe={() => { setUserData(prev => ({ ...prev, isPro: true })); setShowProModal(false); }} />}
      {showAccountModal && (
        <AccountModal 
          user={userData}
          t={t}
          isPro={userData.isPro}
          themeMode={userData.themeMode}
          setThemeMode={(m) => setUserData(prev => ({ ...prev, themeMode: m }))}
          language={userData.language}
          setLanguage={(l) => setUserData(prev => ({ ...prev, language: l }))}
          onClose={() => setShowAccountModal(false)}
          onSave={(updatedUser) => { setUserData(prev => ({ ...prev, ...updatedUser })); setShowAccountModal(false); }}
          onUpgrade={() => { setShowAccountModal(false); setShowProModal(true); }}
          onLogout={handleLogout}
        />
      )}
      
      {showPreview && (
        <div className="fixed inset-0 z-[100] bg-slate-950/90 backdrop-blur-xl flex items-center justify-center p-12">
           <button onClick={() => setShowPreview(false)} className="absolute top-10 right-10 w-16 h-16 bg-white/10 text-white rounded-full flex items-center justify-center hover:bg-white/20 transition-colors">
              <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" /></svg>
           </button>
           <div className="max-w-full max-h-full shadow-[0_0_100px_rgba(0,0,0,0.5)] overflow-hidden scale-90">
             <Canvas project={currentProject!} selectedElementId={null} onSelectElement={() => {}} onUpdateElement={() => {}} />
           </div>
        </div>
      )}
    </div>
  );
};

export default App;