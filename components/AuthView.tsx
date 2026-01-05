
import React, { useState } from 'react';
import Logo from './Logo';

interface AuthViewProps {
  t: (key: string) => string;
  onLogin: (remember: boolean, authData: { email: string, password?: string, name?: string, isSignup: boolean }) => void;
  language: string;
  setLanguage: (lang: string) => void;
}

const AuthView: React.FC<AuthViewProps> = ({ t, onLogin, language, setLanguage }) => {
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const generateRandomName = () => {
    const adjectives = ['Vibrant', 'Bold', 'Creative', 'Radiant', 'Inspired', 'Dynamic', 'Minimal', 'Cosmic'];
    const nouns = ['Artist', 'Designer', 'Creator', 'Visionary', 'Maker', 'Stylist', 'Editor'];
    const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
    const noun = nouns[Math.floor(Math.random() * nouns.length)];
    const num = Math.floor(100 + Math.random() * 900);
    return `${adj}${noun}${num}`;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email || !password) {
      setError(t('loginError'));
      return;
    }

    if (!isLoginMode) {
      // Password validation: > 8 chars (9 or more) and at least one uppercase letter
      const hasUppercase = /[A-Z]/.test(password);
      const isLongEnough = password.length > 8;
      
      if (!isLongEnough || !hasUppercase) {
        setError(language === 'English' 
          ? "Password must be more than 8 digits and contain at least one uppercase letter."
          : "A senha deve ter mais de 8 dígitos e conter pelo menos uma letra maiúscula.");
        return;
      }
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError(t('loginError'));
      return;
    }

    setIsLoading(true);
    
    setTimeout(() => {
      setIsLoading(false);
      try {
        const name = !isLoginMode ? generateRandomName() : undefined;
        onLogin(rememberMe, { 
          email, 
          password, 
          name, 
          isSignup: !isLoginMode 
        });
      } catch (err: any) {
        setError(t(err.message));
      }
    }, 1200);
  };

  const languages = [
    { name: 'English', flag: '🇺🇸' },
    { name: 'Portuguese', flag: '🇵🇹' },
    { name: 'Brazilian Portuguese', flag: '🇧🇷' },
    { name: 'Spanish', flag: '🇪🇸' },
    { name: 'German', flag: '🇩🇪' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-6 relative overflow-hidden font-sans transition-colors">
      <div className="absolute top-0 left-0 w-96 h-96 bg-indigo-500/10 rounded-full -translate-x-1/2 -translate-y-1/2 blur-3xl" />
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-purple-500/10 rounded-full translate-x-1/3 translate-y-1/3 blur-3xl" />

      <div className="absolute top-8 right-8 flex gap-2">
        {languages.map(lang => (
          <button 
            key={lang.name}
            onClick={() => {
              setLanguage(lang.name);
              localStorage.setItem('lumina_lang', lang.name);
            }}
            className={`p-2 rounded-xl transition-all border-2 ${language === lang.name ? 'border-indigo-500 bg-white dark:bg-slate-900 shadow-lg' : 'border-transparent hover:bg-white/50 dark:hover:bg-slate-800'}`}
            title={lang.name}
          >
            <span className="text-xl">{lang.flag}</span>
          </button>
        ))}
      </div>

      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl p-10 border border-slate-100 dark:border-slate-800 z-10 transition-colors">
        <div className="flex flex-col items-center mb-10">
          <Logo className="w-20 h-20 mb-6" />
          <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter">{isLoginMode ? t('loginTitle') : t('signup')}</h1>
          <p className="text-slate-500 dark:text-slate-400 text-center mt-2 font-medium">{t('loginSub')}</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/50 rounded-2xl animate-in fade-in slide-in-from-top-2">
            <p className="text-xs font-bold text-red-600 dark:text-red-400 flex items-center gap-2">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
              {error}
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="text-[11px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2 block">{t('email')}</label>
            <input 
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800/50 border-2 border-slate-100 dark:border-slate-800 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none text-sm font-bold dark:text-white transition-all"
              placeholder="name@company.com"
            />
          </div>
          <div>
            <label className="text-[11px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2 block">{t('password')}</label>
            <input 
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800/50 border-2 border-slate-100 dark:border-slate-800 rounded-2xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none text-sm font-bold dark:text-white transition-all"
              placeholder="••••••••"
            />
          </div>

          <div className="flex items-center gap-2 px-1">
            <input 
              type="checkbox" 
              id="remember" 
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
            />
            <label htmlFor="remember" className="text-sm font-bold text-slate-500 dark:text-slate-400 cursor-pointer select-none">
              {t('rememberMe')}
            </label>
          </div>

          <button 
            type="submit"
            disabled={isLoading}
            className="w-full py-5 bg-indigo-600 text-white rounded-2xl font-black text-lg shadow-xl shadow-indigo-600/20 hover:bg-indigo-700 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50"
          >
            {isLoading ? (
              <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin mx-auto" />
            ) : (isLoginMode ? t('login') : t('signup'))}
          </button>
        </form>

        <div className="mt-8 pt-8 border-t border-slate-100 dark:border-slate-800 text-center">
          <p className="text-sm font-bold text-slate-500 dark:text-slate-400">
            {isLoginMode ? t('noAccount') : t('hasAccount')}{' '}
            <button 
              onClick={() => {
                setIsLoginMode(!isLoginMode);
                setError(null);
              }}
              className="text-indigo-600 hover:underline"
            >
              {isLoginMode ? t('signup') : t('login')}
            </button>
          </p>
        </div>
      </div>
      
      <p className="mt-8 text-[10px] font-black text-slate-300 dark:text-slate-700 uppercase tracking-[0.3em]">Lumina Studio &copy; 2026</p>
    </div>
  );
};

export default AuthView;
