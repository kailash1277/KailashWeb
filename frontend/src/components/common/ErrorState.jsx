import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import Button from './Button';
import { useLanguage } from '../../context/LanguageContext';

export default function ErrorState({
  title,
  message,
  onRetry
}) {
  const { t, tMessage } = useLanguage();

  return (
    <div className="flex flex-col items-center justify-center p-8 text-center bg-red-50/50 dark:bg-red-950/30 border border-red-200/80 dark:border-red-900/60 rounded-2xl">
      <div className="w-12 h-12 rounded-2xl bg-red-100 dark:bg-red-900/40 flex items-center justify-center text-red-600 dark:text-red-400 mb-3.5">
        <AlertCircle className="w-6 h-6" />
      </div>
      <h4 className="text-base font-bold text-slate-800 dark:text-slate-100 mb-1">
        {title || t('common.somethingWentWrong')}
      </h4>
      <p className="text-sm text-slate-600 dark:text-slate-300 max-w-sm mb-4">
        {message ? tMessage(message) : t('common.unexpectedError')}
      </p>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry} icon={RefreshCw}>
          {t('common.retry')}
        </Button>
      )}
    </div>
  );
}
