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
    <div className="flex flex-col items-center justify-center p-8 text-center bg-red-50/50 border border-red-200/80 rounded-2xl">
      <div className="w-12 h-12 rounded-2xl bg-red-100 flex items-center justify-center text-red-600 mb-3.5">
        <AlertCircle className="w-6 h-6" />
      </div>
      <h4 className="text-base font-bold text-slate-800 mb-1">
        {title || t('common.somethingWentWrong')}
      </h4>
      <p className="text-sm text-slate-600 max-w-sm mb-4">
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
