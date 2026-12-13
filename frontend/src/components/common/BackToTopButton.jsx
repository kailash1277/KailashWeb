import React, { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export default function BackToTopButton() {
  const { t } = useLanguage();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 280);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <button
      type="button"
      onClick={scrollToTop}
      data-testid="back-to-top-button"
      aria-label={t('theme.backToTop')}
      title={t('theme.backToTop')}
      className={`fixed bottom-20 md:bottom-6 end-5 z-40 inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-slate-900 dark:bg-rose-600 text-white shadow-lg shadow-slate-900/20 dark:shadow-rose-950/40 border border-slate-700/60 dark:border-rose-500/50 hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'
      }`}
    >
      <ArrowUp className="w-5 h-5" />
    </button>
  );
}
