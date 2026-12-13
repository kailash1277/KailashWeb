import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import { Users, RefreshCw } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export default function AdminDonors() {
  const { t, tStatus, tMessage } = useLanguage();
  const [donors, setDonors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDonors = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.getAdminDonors();
      setDonors(data || []);
    } catch (err) {
      console.error("Failed to load donors:", err);
      setError(tMessage(err.message) || t('validation.requestLoadFailed'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDonors();
  }, []);

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            {t('admin.donorsTitle')}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            {t('admin.donorsSub')}
          </p>
        </div>

        <Button variant="outline" size="sm" onClick={fetchDonors} icon={RefreshCw}>
          {t('common.refresh')}
        </Button>
      </div>

      {loading ? (
        <LoadingSkeleton count={3} type="table" />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchDonors} />
      ) : donors.length === 0 ? (
        <EmptyState
          title={t('admin.noDonorsTitle')}
          message={t('admin.noDonorsMsg')}
          icon={Users}
        />
      ) : (
        <Card className="p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead className="bg-slate-50 border-b border-slate-200/80 text-slate-500 uppercase tracking-wider font-bold">
                <tr>
                  <th className="px-6 py-4">{t('admin.donorId')}</th>
                  <th className="px-6 py-4">{t('admin.name')}</th>
                  <th className="px-6 py-4">{t('auth.bloodGroupLabel')}</th>
                  <th className="px-6 py-4">{t('admin.serviceArea')}</th>
                  <th className="px-6 py-4">{t('sidebar.availability')}</th>
                  <th className="px-6 py-4">{t('admin.lastDonation')}</th>
                  <th className="px-6 py-4">{t('admin.accountStatus')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {donors.map((d) => (
                  <tr key={d.id} className="hover:bg-slate-50/60">
                    <td className="px-6 py-3.5 font-mono font-bold text-slate-700">DONOR-{d.id.toString().padStart(4, '0')}</td>
                    <td className="px-6 py-3.5 font-semibold text-slate-900">{d.full_name}</td>
                    <td className="px-6 py-3.5">
                      <span className="font-bold text-rose-600 font-mono bg-rose-50 px-2 py-0.5 rounded border border-rose-100">
                        {d.blood_group}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-slate-600">{d.area}, {d.city}</td>
                    <td className="px-6 py-3.5">
                      <Badge variant={d.is_available ? 'emerald' : 'neutral'} size="sm">
                        {d.is_available ? tStatus('AVAILABLE') : tStatus('UNAVAILABLE')}
                      </Badge>
                    </td>
                    <td className="px-6 py-3.5 text-slate-500 font-mono">{d.last_donation_date || t('admin.firstTime')}</td>
                    <td className="px-6 py-3.5">
                      <Badge variant={d.is_active ? 'blue' : 'neutral'} size="sm">
                        {d.is_active ? t('admin.active') : t('admin.deactivated')}
                      </Badge>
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
