import React from 'react';
import { Inbox } from 'lucide-react';
import Button from './Button';
import { useLanguage } from '../../context/LanguageContext';

export default function EmptyState({
  title,
  message,
  actionText,
  onAction,
  icon: Icon = Inbox
}) {
  const { t } = useLanguage();

  return (
    <div className="flex flex-col items-center justify-center p-10 text-center bg-white dark:bg-slate-900 border border-dashed border-slate-200 dark:border-slate-700 rounded-2xl">
      <div className="w-14 h-14 rounded-2xl bg-rose-50 dark:bg-rose-950/50 flex items-center justify-center text-rose-500 dark:text-rose-400 mb-4 shadow-inner">
        <Icon className="w-7 h-7" />
      </div>
      <h4 className="text-base font-bold text-slate-800 dark:text-slate-100 mb-1">
        {title || t('common.noDataTitle')}
      </h4>
      <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mb-5 leading-relaxed">
        {message || t('common.noDataMessage')}
      </p>
      {actionText && onAction && (
        <Button variant="primary" size="sm" onClick={onAction}>
          {actionText}
        </Button>
      )}
    </div>
  );
}
