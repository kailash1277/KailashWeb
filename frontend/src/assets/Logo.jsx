import React from 'react';
import { useLanguage } from '../context/LanguageContext';

export default function Logo({ className = "w-8 h-8", showText = true, textDark = true, subtitle = true }) {
  const { t } = useLanguage();

  return (
    <div className="flex items-center gap-3 select-none">
      <div className={`relative flex-shrink-0 ${className}`}>
        <svg viewBox="0 0 100 100" fill="none" className="w-full h-full drop-shadow-sm">
          <defs>
            <linearGradient id="logoDropGrad" x1="20" y1="10" x2="80" y2="90" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#E11D48" />
              <stop offset="50%" stopColor="#D92338" />
              <stop offset="100%" stopColor="#881337" />
            </linearGradient>
          </defs>
          <path d="M50 10 C50 10 18 50 18 68 C18 85.67 32.33 100 50 100 C67.67 100 82 85.67 82 68 C82 50 50 10 50 10 Z" fill="url(#logoDropGrad)" />
          <circle cx="50" cy="46" r="5" fill="#FFFFFF" fillOpacity="0.95" />
          <circle cx="36" cy="66" r="4" fill="#FFFFFF" fillOpacity="0.9" />
          <circle cx="64" cy="66" r="4" fill="#FFFFFF" fillOpacity="0.9" />
          <circle cx="50" cy="80" r="4.5" fill="#FFFFFF" fillOpacity="0.95" />
          <line x1="50" y1="46" x2="36" y2="66" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.8" />
          <line x1="50" y1="46" x2="64" y2="66" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.8" />
          <line x1="36" y1="66" x2="50" y2="80" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.8" />
          <line x1="64" y1="66" x2="50" y2="80" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.8" />
        </svg>
      </div>

      {showText && (
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5 leading-none">
            <span className={`font-extrabold tracking-tight text-xl ${textDark ? 'text-slate-900 dark:text-white' : 'text-white'}`}>
              OORUM
            </span>
            <span className="font-extrabold tracking-tight text-xl text-rose-600">
              BLOOD
            </span>
          </div>
          {subtitle && (
            <span className={`text-[10px] tracking-wider uppercase font-semibold mt-0.5 ${textDark ? 'text-slate-500 dark:text-slate-400' : 'text-slate-400'}`}>
              {t('common.taglineShort')}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
