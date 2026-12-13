import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import { Droplet, RefreshCw } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export default function AdminRequests() {
  const { t, tStatus, tMessage } = useLanguage();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.getAdminRequests();
      setRequests(data || []);
    } catch (err) {
      console.error("Failed to load requests:", err);
      setError(tMessage(err.message) || t('validation.requestLoadFailed'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            {t('admin.requestsTitle')}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            {t('admin.requestsSub')}
          </p>
        </div>

        <Button variant="outline" size="sm" onClick={fetchRequests} icon={RefreshCw}>
          {t('common.refresh')}
        </Button>
      </div>

      {loading ? (
        <LoadingSkeleton count={3} type="table" />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchRequests} />
      ) : requests.length === 0 ? (
        <EmptyState
          title={t('admin.noRequestsTitle')}
          message={t('admin.noRequestsMsg')}
          icon={Droplet}
        />
      ) : (
        <Card className="p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead className="bg-slate-50 border-b border-slate-200/80 text-slate-500 uppercase tracking-wider font-bold">
                <tr>
                  <th className="px-6 py-4">{t('admin.requestCode')}</th>
                  <th className="px-6 py-4">{t('admin.hospitalFacility')}</th>
                  <th className="px-6 py-4">{t('auth.bloodGroupLabel')}</th>
                  <th className="px-6 py-4">{t('common.units')}</th>
                  <th className="px-6 py-4">{t('admin.urgency')}</th>
                  <th className="px-6 py-4">{t('admin.location')}</th>
                  <th className="px-6 py-4">{t('admin.status')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {requests.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/60">
                    <td className="px-6 py-3.5 font-mono font-bold text-slate-800">#{r.request_code}</td>
                    <td className="px-6 py-3.5 font-semibold text-slate-900">{r.hospital_name}</td>
                    <td className="px-6 py-3.5">
                      <span className="font-bold text-rose-600 font-mono bg-rose-50 px-2 py-0.5 rounded border border-rose-100">
                        {r.blood_group}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 font-semibold text-slate-800">{r.units_required} {t('common.units')}</td>
                    <td className="px-6 py-3.5">
                      <Badge variant={r.urgency === 'CRITICAL' ? 'crimson' : r.urgency === 'HIGH' ? 'rose' : 'neutral'} size="sm">
                        {tStatus(r.urgency)}
                      </Badge>
                    </td>
                    <td className="px-6 py-3.5 text-slate-600">{r.area}, {r.city}</td>
                    <td className="px-6 py-3.5">
                      <Badge variant="blue" size="sm">{tStatus(r.status)}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
