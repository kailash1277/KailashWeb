import React from 'react';
import Card from '../common/Card';
import Badge from '../common/Badge';
import Button from '../common/Button';
import { Building2, Clock, MapPin, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';

export default function RequestCard({
  request,
  onRespond,
  responding = false,
  role = 'donor'
}) {
  const navigate = useNavigate();
  const { t, tStatus } = useLanguage();

  const getUrgencyBadge = (urgency) => {
    if (urgency === 'CRITICAL') return <Badge variant="crimson">{tStatus('CRITICAL')}</Badge>;
    if (urgency === 'HIGH') return <Badge variant="rose">{t('donor.highUrgency')}</Badge>;
    return <Badge variant="neutral">{tStatus('NORMAL')}</Badge>;
  };

  return (
    <Card className="border border-slate-200 hover:border-slate-300 transition-all flex flex-col justify-between">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-lg">
              #{request.request_code}
            </span>
            {getUrgencyBadge(request.urgency)}
          </div>
          <Badge variant="blue" size="sm">
            {tStatus(request.status)}
          </Badge>
        </div>

        {/* Content */}
        <div className="py-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600 font-extrabold text-xl shadow-xs">
                {request.blood_group}{request.rh_factor}
              </div>
              <div>
                <div className="text-xs text-slate-500 font-medium">{t('donor.requirement')}</div>
                <div className="text-sm font-bold text-slate-900">
                  {request.units_required} {request.units_required === 1 ? t('common.unit') : t('common.units')} {t('donor.needed')}
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-1.5 text-xs text-slate-600 pt-1">
            <div className="flex items-center gap-2">
              <Building2 className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
              <span className="font-medium text-slate-800">{request.hospital_name}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
              <span>{request.area}, {request.city}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
              <span>{t('donor.requiredBy')} <strong>{request.required_by}</strong></span>
            </div>
          </div>

          {request.notes && (
            <p className="text-xs text-slate-500 bg-slate-50 p-2 rounded-xl italic line-clamp-2">
              &ldquo;{request.notes}&rdquo;
            </p>
          )}
        </div>
      </div>

      {/* Footer Actions */}
      <div className="pt-3 border-t border-slate-100">
        {role === 'donor' ? (
          <div>
            {request.my_response === 'INTERESTED' ? (
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  {t('donor.willingnessExpressed')}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate(`/donor/requests/${request.id}`)}
                >
                  {t('common.viewDetails')}
                </Button>
              </div>
            ) : request.my_response === 'DECLINED' ? (
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 text-xs text-slate-500 bg-slate-100 px-3 py-1.5 rounded-xl">
                  {tStatus('DECLINED')}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate(`/donor/requests/${request.id}`)}
                >
                  {t('common.viewDetails')}
                </Button>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate(`/donor/requests/${request.id}`)}
                >
                  {t('donor.details')}
                </Button>
                <div className="flex items-center gap-1.5">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onRespond(request.id, 'DECLINED')}
                    disabled={responding}
                    className="text-slate-500 hover:text-slate-700"
                  >
                    {t('donor.decline')}
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => onRespond(request.id, 'INTERESTED')}
                    disabled={responding}
                  >
                    {t('donor.imWilling')}
                  </Button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-slate-500">
              {request.potential_matches_count !== undefined ? `${request.potential_matches_count} ${t('hospital.potentialMatches')}` : ''}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate(`/hospital/requests/${request.id}`)}
            >
              {t('hospital.manageRequest')}
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
}
