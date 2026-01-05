import React from 'react';
import { CanvasElement } from '../types';

interface ToolbarProps {
  element: CanvasElement;
  onUpdate: (updates: Partial<CanvasElement>) => void;
  onDelete: () => void;
  t: (key: string) => string;
}

const Toolbar: React.FC<ToolbarProps> = ({ element, onUpdate, onDelete, t }) => {
  const fontOptions = [
    'Inter', 'Georgia', 'Monaco', 'Arial', 'Playfair Display', 
    'Poppins', 'Montserrat', 'Dancing Script', 'Bebas Neue', 'Oswald'
  ];

  const colorPalette = [
    '#000000', '#ffffff', '#dc2626', '#2563eb', '#16a34a', '#ca8a04', 
    '#9333ea', '#db2777', '#f97316', '#0ea5e9', '#10b981', '#6366f1'
  ];

  return (
    <div className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center px-10 gap-6 animate-in fade-in slide-in-from-top-2 duration-300 shadow-sm overflow-x-auto custom-scrollbar">
      {/* Dimension Controls */}
      <div className="flex items-center gap-4 border-r border-slate-100 dark:border-slate-800 pr-6 mr-2">
         <div className="flex flex-col gap-1">
            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{t('width')}</span>
            <input 
               type="number"
               className="w-20 text-xs font-bold bg-slate-100 dark:bg-slate-800 rounded-xl px-2 py-1.5 focus:ring-2 focus:ring-indigo-500 outline-none dark:text-white"
               value={Math.round(element.width)}
               onChange={(e) => onUpdate({ width: parseInt(e.target.value) || 1 })}
            />
         </div>
         <div className="flex flex-col gap-1">
            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{t('height')}</span>
            <input 
               type="number"
               className="w-20 text-xs font-bold bg-slate-100 dark:bg-slate-800 rounded-xl px-2 py-1.5 focus:ring-2 focus:ring-indigo-500 outline-none dark:text-white"
               value={Math.round(element.height)}
               onChange={(e) => onUpdate({ height: parseInt(e.target.value) || 1 })}
            />
         </div>
      </div>

      {element.type === 'text' && (
        <>
          <div className="flex flex-col gap-1">
            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{t('font')}</span>
            <select 
              className="text-sm border-none bg-slate-100 dark:bg-slate-800 rounded-xl px-3 py-2 focus:ring-2 focus:ring-indigo-500 dark:text-white outline-none font-bold"
              value={element.style.fontFamily}
              onChange={(e) => onUpdate({ style: { ...element.style, fontFamily: e.target.value } })}
            >
              {fontOptions.map(f => <option key={f}>{f}</option>)}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{t('fontSize')}</span>
            <div className="flex items-center gap-2">
              <button 
                className="w-8 h-8 flex items-center justify-center bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors font-black dark:text-white"
                onClick={() => onUpdate({ style: { ...element.style, fontSize: Math.max(10, (element.style.fontSize || 0) - 4) } })}
              >-</button>
              <span className="text-sm font-black w-10 text-center dark:text-white">{element.style.fontSize}</span>
              <button 
                className="w-8 h-8 flex items-center justify-center bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors font-black dark:text-white"
                onClick={() => onUpdate({ style: { ...element.style, fontSize: (element.style.fontSize || 0) + 4 } })}
              >+</button>
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{t('color')}</span>
            <div className="flex items-center gap-2">
              <input 
                type="color" 
                value={element.style.color || '#000000'}
                onChange={(e) => onUpdate({ style: { ...element.style, color: e.target.value } })}
                className="w-10 h-10 rounded-xl cursor-pointer border-none bg-transparent"
              />
              <div className="flex gap-1">
                {colorPalette.slice(0, 6).map(c => (
                  <button 
                    key={c}
                    onClick={() => onUpdate({ style: { ...element.style, color: c } })}
                    className="w-4 h-4 rounded-full border border-slate-200"
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {element.type === 'shape' && (
        <>
          <div className="flex flex-col gap-1">
            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{t('color')}</span>
            <input 
              type="color" 
              value={element.style.backgroundColor}
              onChange={(e) => onUpdate({ style: { ...element.style, backgroundColor: e.target.value } })}
              className="w-10 h-10 rounded-xl cursor-pointer border-none bg-transparent"
            />
          </div>
          <div className="flex flex-col gap-1 flex-1 min-w-[150px] max-w-[200px]">
            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{t('radius')}</span>
            <input 
              type="range" min="0" max="200" 
              value={element.style.borderRadius}
              onChange={(e) => onUpdate({ style: { ...element.style, borderRadius: parseInt(e.target.value) } })}
              className="w-full accent-indigo-500"
            />
          </div>
        </>
      )}

      <div className="flex-1" />

      <button 
        onClick={onDelete}
        className="w-12 h-12 flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-2xl transition-all shrink-0"
        title={t('delete')}
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
        </svg>
      </button>
    </div>
  );
};

export default Toolbar;