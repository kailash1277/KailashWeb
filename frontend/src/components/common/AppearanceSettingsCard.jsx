import React, { useState } from 'react';
import { Sun, Moon, Monitor, Palette, CheckCircle2 } from 'lucide-react';
import Card from './Card';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';

export default function AppearanceSettingsCard() {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const { t } = useLanguage();
  const [feedback, setFeedback] = useState(false);

  const options = [
    {
      value: 'light',
      label: t('theme.lightMode'),
      desc: t('theme.lightDesc'),
      icon: Sun,
      accent: 'text-amber-500 bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800/50',
    },
    {
      value: 'dark',
      label: t('theme.darkMode'),
      desc: t('theme.darkDesc'),
      icon: Moon,
      accent: 'text-indigo-500 bg-indigo-50 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-800/50',
    },
    {
      value: 'system',
      label: t('theme.systemMode'),
      desc: t('theme.systemDesc'),
      icon: Monitor,
      accent: 'text-rose-600 bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800/50',
    },
  ];

  const handleSelect = (nextMode) => {
    setTheme(nextMode);
    setFeedback(true);
    setTimeout(() => setFeedback(false), 2500);
  };

  return (
    <Card className="p-6 space-y-5">
      <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
            {t('theme.appearanceTitle')}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {t('theme.appearanceSub')}
          </p>
        </div>
        <div className="w-8 h-8 rounded-lg bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
          <Palette className="w-4 h-4" />
        </div>
      </div>

      {feedback && (
        <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300 rounded-xl text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>{t('common.settingsSaved')}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3" role="radiogroup" aria-label={t('theme.appearanceTitle')}>
        {options.map((opt) => {
          const Icon = opt.icon;
          const selected = theme === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              role="radio"
              aria-checked={selected}
              data-testid={`appearance-option-${opt.value}`}
              onClick={() => handleSelect(opt.value)}
              className={`text-start p-4 rounded-2xl border-2 transition-all cursor-pointer flex flex-col gap-2.5 ${
                selected
                  ? 'border-rose-600 bg-rose-50/60 dark:bg-rose-950/30 shadow-xs'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/60 hover:border-slate-300 dark:hover:border-slate-600'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className={`w-9 h-9 rounded-xl border flex items-center justify-center ${opt.accent}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <span
                  className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                    selected
                      ? 'border-rose-600 bg-rose-600'
                      : 'border-slate-300 dark:border-slate-600'
                  }`}
                >
                  {selected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                </span>
              </div>
              <div>
                <div className="text-sm font-bold text-slate-900 dark:text-slate-100">{opt.label}</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug mt-0.5">
                  {opt.desc}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <p className="text-[11px] text-slate-500 dark:text-slate-400">
        {t('theme.activeTheme', {
          mode: resolvedTheme === 'dark' ? t('theme.darkMode') : t('theme.lightMode'),
        })}
      </p>
    </Card>
  );
}
