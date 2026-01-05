import React, { useState, useRef } from 'react';
import { ThemeMode, UserData } from '../types';

interface AccountModalProps {
  user: UserData;
  isPro: boolean;
  t: (key: string) => string;
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
  language: string;
  setLanguage: (val: string) => void;
  onClose: () => void;
  onSave: (updatedUser: any) => void;
  onUpgrade?: () => void;
  onLogout: () => void;
}

const AccountModal: React.FC<AccountModalProps> = ({ 
  user, isPro, t, themeMode, setThemeMode, language, setLanguage, onClose, onSave, onUpgrade, onLogout 
}) => {
  const [editUser, setEditUser] = useState({ ...user });
  const [activeSettingsTab, setActiveSettingsTab] = useState<'profile' | 'preferences' | 'security' | 'language'>('profile');
  const [pwdForm, setPwdForm] = useState({ current: '', next: '' });
  const [pwdStatus, setPwdStatus] = useState<{ type: 'error' | 'success', msg: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (re) => {
        setEditUser(prev => ({ ...prev, avatar: re.target?.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePasswordChange = () => {
    setPwdStatus(null);
    if (pwdForm.current !== user.password) {
      setPwdStatus({ type: 'error', msg: t('invalidCredentials') });
      return;
    }
    const hasUppercase = /[A-Z]/.test(pwdForm.next);
    if (pwdForm.next.length <= 8 || !hasUppercase) {
      setPwdStatus({ type: 'error', msg: 'Password must be > 8 chars with an uppercase letter.' });
      return;
    }
    onSave({ ...user, password: pwdForm.next });
    setPwdStatus({ type: 'success', msg: t('saveSuccess') });
    setPwdForm({ current: '', next: '' });
  };

  const languages = [
    { name: 'English', flag: '🇺🇸', code: 'en' },
    { name: 'Portuguese', flag: '🇵🇹', code: 'pt' },
    { name: 'Brazilian Portuguese', flag: '🇧🇷', code: 'pt-BR' },
    { name: 'Spanish', flag: '🇪🇸', code: 'es' },
    { name: 'German', flag: '🇩🇪', code: 'de' },
  ];

  const tabs = [
    { id: 'profile', label: t('profile'), icon: '👤' },
    { id: 'preferences', label: t('preferences'), icon: '⚙️' },
    { id: 'language', label: t('language'), icon: '🌐' },
    { id: 'security', label: t('security'), icon: '🛡️' },
  ] as const;

  return (
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md z-[100] flex items-center justify-center p-6 animate-in fade-in duration-300">
      <div className="bg-white dark:bg-slate-900 rounded-[3rem] w-full max-w-3xl overflow-hidden shadow-[0_0_100px_rgba(0,0,0,0.5)] relative animate-in zoom-in-95 duration-500 flex flex-col md:flex-row h-[650px] border border-white/10 transition-colors">
        
        <div className="w-full md:w-56 bg-slate-50 dark:bg-slate-950 border-r border-slate-100 dark:border-slate-800 p-8 flex flex-col gap-2 transition-colors">
          <h3 className="text-[11px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-[0.3em] mb-6">{t('settings')}</h3>
          <div className="flex flex-col gap-2">
            {tabs.map(tab => (
              <button 
                key={tab.id}
                onClick={() => setActiveSettingsTab(tab.id as any)}
                className={`text-left px-5 py-3 rounded-2xl text-sm font-black transition-all flex items-center gap-3 ${activeSettingsTab === tab.id ? 'bg-white dark:bg-slate-900 shadow-xl shadow-slate-200 dark:shadow-none text-indigo-600' : 'text-slate-500 hover:text-indigo-500 hover:bg-slate-200/50 dark:hover:bg-slate-800/50'}`}
              >
                <span>{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </div>
          <div className="mt-auto pt-6 border-t border-slate-200 dark:border-slate-800">
            <button 
              onClick={onLogout}
              className="text-left px-5 py-3 text-sm font-black text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 w-full rounded-2xl transition-all flex items-center gap-3"
            >
               <span>🚪</span>
               {t('logout')}
            </button>
          </div>
        </div>

        <div className="flex-1 p-10 relative overflow-y-auto custom-scrollbar dark:text-white transition-colors">
          <button 
            onClick={onClose} 
            className="absolute top-8 right-8 text-slate-300 hover:text-red-500 dark:text-slate-600 dark:hover:text-red-400 z-10 transition-all p-2 bg-slate-50 dark:bg-slate-800 rounded-full shadow-sm"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>

          {activeSettingsTab === 'profile' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <h2 className="text-4xl font-black text-slate-900 dark:text-white mb-10 tracking-tighter">{t('profile')}</h2>
              
              <div className="flex flex-col items-center gap-6 mb-10">
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="w-32 h-32 rounded-[2rem] bg-slate-100 dark:bg-slate-800 border-4 border-white dark:border-slate-700 shadow-2xl overflow-hidden relative group cursor-pointer hover:rotate-2 transition-transform"
                >
                  <img src={editUser.avatar} alt="avatar" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white text-xs font-black uppercase tracking-widest">Change Photo</div>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="image/*" 
                    onChange={handleAvatarChange}
                  />
                </div>
                <div className="text-center">
                  <div className="flex flex-col items-center gap-3">
                    {isPro ? (
                      <span className="bg-gradient-to-r from-amber-400 to-yellow-600 text-white text-[11px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest flex items-center gap-2 shadow-lg shadow-amber-500/30">
                        <span className="text-sm">✨</span> {t('proMember')}
                      </span>
                    ) : (
                      <>
                        <span className="bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-[11px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest border border-slate-200 dark:border-slate-700">{t('freeExplorer')}</span>
                        <button 
                          onClick={onUpgrade}
                          className="text-[11px] font-black text-indigo-600 hover:text-indigo-400 mt-1 uppercase tracking-widest"
                        >
                          {t('upgradeNow')}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-6 mb-10">
                <div className="group">
                  <label className="text-[11px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-widest mb-2 block">{t('displayName')}</label>
                  <input 
                    className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-700 rounded-2xl focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 text-base font-black outline-none transition-all dark:text-white"
                    value={editUser.name}
                    onChange={(e) => setEditUser({...editUser, name: e.target.value})}
                  />
                </div>
                <div className="group">
                  <label className="text-[11px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-widest mb-2 block">{t('email')}</label>
                  <input 
                    disabled
                    className="w-full px-6 py-4 bg-slate-100 dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 rounded-2xl text-base font-black outline-none opacity-50 dark:text-white"
                    value={editUser.email}
                  />
                </div>
              </div>

              <button 
                onClick={() => onSave(editUser)}
                className="w-full py-5 bg-indigo-600 text-white rounded-2xl font-black text-lg shadow-2xl shadow-indigo-600/30 hover:bg-indigo-700 transition-all active:scale-[0.98]"
              >
                {t('saveSuccess')}
              </button>
            </div>
          )}

          {activeSettingsTab === 'preferences' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <h2 className="text-4xl font-black text-slate-900 dark:text-white mb-10 tracking-tighter">{t('preferences')}</h2>
              
              <div className="space-y-8">
                <div>
                  <label className="text-[11px] font-black text-slate-400 dark:text-slate-600 uppercase tracking-widest mb-4 block">{t('theme')}</label>
                  <div className="grid grid-cols-3 gap-4">
                    {(['light', 'dark', 'system'] as ThemeMode[]).map((mode) => (
                      <button
                        key={mode}
                        onClick={() => setThemeMode(mode)}
                        className={`flex flex-col items-center gap-3 p-6 rounded-[2rem] border-2 transition-all ${themeMode === mode ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900/20 shadow-lg shadow-indigo-600/10' : 'border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 hover:border-indigo-500/30'}`}
                      >
                        <span className="text-2xl">
                          {mode === 'light' ? '☀️' : mode === 'dark' ? '🌙' : '💻'}
                        </span>
                        <span className="text-xs font-black uppercase tracking-widest">
                          {t(mode)}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeSettingsTab === 'language' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <h2 className="text-4xl font-black text-slate-900 dark:text-white mb-10 tracking-tighter">{t('language')}</h2>
              <div className="grid grid-cols-1 gap-4">
                {languages.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => setLanguage(lang.name)}
                    className={`flex items-center justify-between p-6 rounded-[2rem] border-2 transition-all ${language === lang.name ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900/20' : 'border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 hover:border-indigo-500/30'}`}
                  >
                    <div className="flex items-center gap-5">
                      <span className="text-3xl grayscale-0">{lang.flag}</span>
                      <span className={`text-lg font-black tracking-tight ${language === lang.name ? 'text-indigo-600' : 'text-slate-900 dark:text-white'}`}>
                        {lang.name}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeSettingsTab === 'security' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <h2 className="text-4xl font-black text-slate-900 dark:text-white mb-10 tracking-tighter">{t('security')}</h2>
              
              <div className="bg-slate-50 dark:bg-slate-800 rounded-[2.5rem] p-8 border-2 border-slate-100 dark:border-slate-700">
                <h4 className="font-black text-lg mb-6 flex items-center gap-3">
                  <span>🔐</span> {t('passwordManagement')}
                </h4>
                
                {pwdStatus && (
                  <div className={`mb-6 p-4 rounded-2xl border text-xs font-bold ${pwdStatus.type === 'error' ? 'bg-red-50 border-red-100 text-red-600' : 'bg-emerald-50 border-emerald-100 text-emerald-600'}`}>
                    {pwdStatus.msg}
                  </div>
                )}

                <div className="space-y-4">
                  <div>
                    <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5 block">{t('currentPassword')}</label>
                    <input 
                      type="password"
                      value={pwdForm.current}
                      onChange={(e) => setPwdForm({...pwdForm, current: e.target.value})}
                      className="w-full px-5 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm font-bold"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5 block">{t('newPassword')}</label>
                    <input 
                      type="password"
                      value={pwdForm.next}
                      onChange={(e) => setPwdForm({...pwdForm, next: e.target.value})}
                      className="w-full px-5 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm font-bold"
                    />
                  </div>
                  <button 
                    onClick={handlePasswordChange}
                    className="w-full py-4 bg-indigo-600 text-white rounded-xl font-black text-sm hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-500/20"
                  >
                    {t('savePassword')}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AccountModal;