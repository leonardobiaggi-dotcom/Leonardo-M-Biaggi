import React, { useState } from 'react';

interface ProModalProps {
  t: (key: string) => string;
  onClose: () => void;
  onSubscribe: () => void;
}

const ProModal: React.FC<ProModalProps> = ({ t, onClose, onSubscribe }) => {
  const [step, setStep] = useState<'info' | 'payment' | 'processing' | 'success'>('info');
  const [ccData, setCcData] = useState({ number: '', name: '', expiry: '', cvc: '' });
  const [error, setError] = useState<string | null>(null);

  const handleStartPayment = () => setStep('payment');
  
  const validateLuhn = (number: string) => {
    let sum = 0;
    let shouldDouble = false;
    for (let i = number.length - 1; i >= 0; i--) {
      let digit = parseInt(number.charAt(i));
      if (shouldDouble) {
        if ((digit *= 2) > 9) digit -= 9;
      }
      sum += digit;
      shouldDouble = !shouldDouble;
    }
    return (sum % 10) === 0;
  };

  const handleProcessPayment = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanNumber = ccData.number.replace(/\s/g, '');
    const isCardValid = cleanNumber.length >= 13 && cleanNumber.length <= 19 && validateLuhn(cleanNumber);
    const isNameValid = ccData.name.trim().length >= 3;
    const isExpiryValid = /^\d{2}\/\d{2}$/.test(ccData.expiry);
    const isCvcValid = /^\d{3,4}$/.test(ccData.cvc);

    if (!isCardValid || !isNameValid || !isExpiryValid || !isCvcValid) {
      setError(t('invalidCard'));
      return;
    }

    setStep('processing');
    setTimeout(() => {
      setStep('success');
      setTimeout(() => {
        onSubscribe();
      }, 2000);
    }, 3000);
  };

  const benefits = [
    t('proBenefit1'),
    t('proBenefit2'),
    t('proBenefit3'),
    t('proBenefit4'),
    t('proBenefit5'),
  ];

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-6">
      <div className="bg-white dark:bg-slate-900 rounded-[32px] w-full max-w-xl overflow-hidden shadow-2xl relative animate-in zoom-in-95 duration-300 border border-white/10">
        <button onClick={onClose} className="absolute top-6 right-6 text-slate-400 hover:text-slate-600 z-10 transition-colors">
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
        </button>

        <div className="h-48 bg-gradient-to-br from-indigo-600 to-purple-700 flex flex-col items-center justify-center text-white relative">
          <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '16px 16px' }}></div>
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center text-3xl mb-3 backdrop-blur-md">✨</div>
          <h2 className="text-3xl font-black italic tracking-tight">Lumina Pro</h2>
        </div>

        <div className="p-10 min-h-[400px] flex flex-col">
          {error && (
            <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/50 rounded-2xl animate-in shake duration-300">
               <p className="text-xs font-bold text-red-600 dark:text-red-400 text-center">{error}</p>
            </div>
          )}

          {step === 'info' && (
            <>
              <div className="space-y-4 mb-8 flex-1">
                {benefits.map((feature, i) => (
                  <div key={i} className="flex items-center gap-4 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800 transition-transform hover:scale-[1.01]">
                    <div className="w-8 h-8 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-xl flex items-center justify-center shrink-0">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                    </div>
                    <span className="text-slate-700 dark:text-slate-300 font-bold text-sm">
                      {feature}
                    </span>
                  </div>
                ))}
              </div>
              <div className="bg-slate-900 dark:bg-black p-6 rounded-2xl mb-8 border border-white/5 flex items-center justify-between shadow-xl">
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t('pricing')}</p>
                  <p className="text-2xl font-black text-white">R$ 19,99<span className="text-sm font-medium text-slate-500">/mês</span></p>
                </div>
                <div className="bg-indigo-600 text-white px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg shadow-indigo-600/30">{t('bestValue')}</div>
              </div>
              <button 
                onClick={handleStartPayment}
                className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black text-lg shadow-xl shadow-indigo-500/20 hover:bg-indigo-700 hover:scale-[1.02] active:scale-95 transition-all"
              >
                {t('upgradeNow')}
              </button>
            </>
          )}

          {step === 'payment' && (
            <form onSubmit={handleProcessPayment} className="flex flex-col flex-1 animate-in fade-in slide-in-from-right-4">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-6">{t('paymentMethod')}</h3>
              <div className="space-y-4 mb-8">
                <div>
                  <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5 block">{t('cardName')}</label>
                  <input 
                    required
                    placeholder="JOHN DOE"
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm font-medium dark:text-white uppercase"
                    value={ccData.name}
                    onChange={(e) => setCcData({...ccData, name: e.target.value})}
                  />
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5 block">{t('cardNumber')}</label>
                  <input 
                    required
                    placeholder="0000 0000 0000 0000"
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm font-medium dark:text-white"
                    value={ccData.number}
                    onChange={(e) => setCcData({...ccData, number: e.target.value.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim().slice(0, 19)})}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5 block">{t('expiryDate')}</label>
                    <input 
                      required
                      placeholder="MM/YY"
                      className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm font-medium dark:text-white"
                      value={ccData.expiry}
                      onChange={(e) => setCcData({...ccData, expiry: e.target.value.replace(/\D/g, '').replace(/(.{2})/g, '$1/').replace(/\/$/, '').slice(0, 5)})}
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1.5 block">{t('cvc')}</label>
                    <input 
                      required
                      placeholder="123"
                      className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm font-medium dark:text-white"
                      value={ccData.cvc}
                      onChange={(e) => setCcData({...ccData, cvc: e.target.value.replace(/\D/g, '').slice(0, 3)})}
                    />
                  </div>
                </div>
              </div>
              <div className="mt-auto">
                <p className="text-[10px] text-slate-400 dark:text-slate-500 text-center mb-4">Total due today: <span className="font-bold text-slate-800 dark:text-slate-200">R$ 19,99</span></p>
                <button 
                  type="submit"
                  className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black text-lg shadow-xl shadow-indigo-500/20 hover:bg-indigo-700 transition-all"
                >
                  {t('paySubscribe')}
                </button>
                <button 
                  type="button"
                  onClick={() => setStep('info')}
                  className="w-full py-2 text-slate-400 dark:text-slate-500 font-bold text-xs mt-2 hover:text-slate-600 dark:hover:text-slate-300"
                >
                  {t('goBack')}
                </button>
              </div>
            </form>
          )}

          {step === 'processing' && (
            <div className="flex-1 flex flex-col items-center justify-center animate-in fade-in">
              <div className="w-16 h-16 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin mb-4" />
              <p className="text-lg font-bold text-slate-900 dark:text-white">{t('processing')}</p>
            </div>
          )}

          {step === 'success' && (
            <div className="flex-1 flex flex-col items-center justify-center animate-in zoom-in-95 text-center">
              <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center text-4xl mb-6">✓</div>
              <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-2">{t('successTitle')}</h3>
              <p className="text-slate-500 dark:text-slate-400 max-w-xs">{t('successSub')}</p>
              <p className="mt-4 text-[10px] font-bold text-emerald-500 uppercase tracking-widest">Deduction: R$ 19,99 / Month</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProModal;