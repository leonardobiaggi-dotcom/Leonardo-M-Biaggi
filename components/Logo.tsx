
import React from 'react';

const Logo: React.FC<{ className?: string }> = ({ className = "w-10 h-10" }) => (
  <div className={`${className} relative flex items-center justify-center group`}>
    {/* Background Glow */}
    <div className="absolute inset-0 bg-indigo-500/20 blur-xl group-hover:bg-indigo-500/40 transition-all rounded-full scale-150"></div>
    
    {/* Main Icon Container */}
    <div className="relative w-full h-full bg-slate-900 dark:bg-white rounded-[30%] rotate-12 group-hover:rotate-0 transition-transform duration-500 shadow-2xl flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-600 to-purple-600 opacity-90"></div>
      
      {/* Abstract 'L' + Spark */}
      <svg viewBox="0 0 100 100" className="w-1/2 h-1/2 text-white relative z-10 drop-shadow-lg" fill="none" stroke="currentColor" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round">
        {/* The 'L' formed as a path of light */}
        <path d="M35 25 V75 H65" className="opacity-90" />
        {/* The Lumina Spark */}
        <path d="M65 25 L65 35 M60 30 L70 30" strokeWidth="8" />
        <circle cx="65" cy="30" r="2" fill="currentColor" stroke="none" />
      </svg>
      
      {/* Decorative inner light */}
      <div className="absolute top-0 right-0 w-1/2 h-1/2 bg-white/20 blur-lg rounded-full -translate-y-1/2 translate-x-1/2"></div>
    </div>
  </div>
);

export default Logo;
