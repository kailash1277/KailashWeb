import React from 'react';
import { useNotifications } from '../../context/NotificationContext';
import { useLanguage } from '../../context/LanguageContext';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import EmptyState from '../../components/common/EmptyState';
import { Bell, CheckCheck, Clock, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function DonorNotifications() {
  const { notifications, markAsRead, markAllAsRead } = useNotifications();
  const { t, tMessage } = useLanguage();

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            {t('donor.notifTitle')}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            {t('donor.notifSub')}
          </p>
        </div>

        {notifications.length > 0 && (
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={markAllAsRead}
              icon={CheckCheck}
            >
              {t('donor.markAllRead')}
            </Button>
          </div>
        )}
      </div>

      {notifications.length === 0 ? (
        <EmptyState
          title={t('donor.noNotifsTitle')}
          message={t('donor.noNotifsMsg')}
          icon={Bell}
        />
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <Card
              key={n.id}
              className={`p-5 transition-all ${
                n.read ? 'bg-white opacity-85' : 'bg-rose-50/30 border-rose-200 shadow-xs'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-900">
                      {tMessage(n.title)}
                    </span>
                    {!n.read && (
                      <span className="w-2 h-2 rounded-full bg-rose-600"></span>
                    )}
                    <Badge variant="neutral" size="sm">
                      {n.type.replace(/_/g, ' ')}
                    </Badge>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {tMessage(n.message)}
                  </p>

                  <div className="flex items-center gap-3 pt-1 text-[11px] text-slate-400">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span>{new Date(n.created_at).toLocaleString()}</span>
                    </span>

                    {n.link && (
                      <Link
                        to={n.link}
                        className="font-semibold text-rose-600 hover:text-rose-700 inline-flex items-center gap-1"
                      >
                        <span>{t('common.viewDetails')}</span>
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                    )}
                  </div>
                </div>

                {!n.read && (
                  <button
                    type="button"
                    onClick={() => markAsRead(n.id)}
                    className="text-xs text-slate-400 hover:text-slate-700 flex-shrink-0 p-1 hover:bg-slate-100 rounded-lg cursor-pointer"
                    title={t('donor.markRead')}
                  >
                    {t('donor.markRead')}
                  </button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
