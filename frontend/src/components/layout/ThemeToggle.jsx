import React, { useState, useRef, useEffect } from 'react';
import { Sun, Moon, Monitor, ChevronDown, Check } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';

export default function ThemeToggle() {
  const { theme, resolvedTheme, isDark, setTheme, toggleTheme } = useTheme();
  const { t } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    function handleOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }
    function handleEscape(e) {
      if (e.key === 'Escape') setMenuOpen(false);
    }
    if (menuOpen) {
      document.addEventListener('mousedown', handleOutside);
      document.addEventListener('keydown', handleEscape);
    }
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [menuOpen]);

  const options = [
    { value: 'light', label: t('theme.lightMode'), icon: Sun },
    { value: 'dark', label: t('theme.darkMode'), icon: Moon },
    { value: 'system', label: t('theme.systemMode'), icon: Monitor },
  ];

  return (
    <div ref={containerRef} className="relative inline-flex items-center">
      <div className="inline-flex items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/90 shadow-2xs overflow-hidden">
        <button
          type="button"
          onClick={toggleTheme}
          data-testid="theme-toggle-button"
          aria-label={t('theme.toggleTheme')}
          title={t('theme.toggleTheme')}
          className="inline-flex items-center justify-center p-2 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700/80 transition-colors cursor-pointer"
        >
          {isDark ? (
            <Moon className="w-4 h-4 text-indigo-400" />
          ) : (
            <Sun className="w-4 h-4 text-amber-500" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          data-testid="theme-mode-menu-button"
          aria-label={t('theme.appearanceTitle')}
          aria-expanded={menuOpen}
          aria-haspopup="menu"
          className="hidden sm:inline-flex items-center justify-center px-1.5 py-2 border-s border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/80 hover:text-slate-800 dark:hover:text-slate-100 transition-colors cursor-pointer"
        >
          <ChevronDown className="w-3.5 h-3.5" />
        </button>
      </div>

      {menuOpen && (
        <div
          role="menu"
          data-testid="theme-mode-menu"
          className="absolute end-0 top-full mt-2 w-44 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xl py-1.5 z-50 animate-in fade-in zoom-in-95 duration-150"
        >
          {options.map((opt) => {
            const Icon = opt.icon;
            const active = theme === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                data-testid={`theme-option-${opt.value}`}
                onClick={() => {
                  setTheme(opt.value);
                  setMenuOpen(false);
                }}
                className={`w-full px-3.5 py-2 text-xs font-semibold flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                  active
                    ? 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Icon className="w-3.5 h-3.5" />
                  <span>{opt.label}</span>
                </span>
                {active && <Check className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />}
              </button>
            );
          })}
          <div className="px-3.5 pt-1.5 pb-1 mt-1 border-t border-slate-100 dark:border-slate-800 text-[10px] text-slate-400 dark:text-slate-500">
            {t('theme.activeTheme', {
              mode: resolvedTheme === 'dark' ? t('theme.darkMode') : t('theme.lightMode'),
            })}
          </div>
        </div>
      )}
    </div>
  );
}
