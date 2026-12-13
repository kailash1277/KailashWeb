import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import ErrorState from '../../components/common/ErrorState';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import {
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  RefreshCw
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { t, tStatus, tMessage } = useLanguage();
  const [stats, setStats] = useState(null);
  const [pendingHospitals, setPendingHospitals] = useState([]);
  const [recentRequests, setRecentRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [verifyingId, setVerifyingId] = useState(null);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [statsData, hospData, reqsData] = await Promise.all([
        api.getAdminStats(),
        api.getAdminHospitals('PENDING'),
        api.getAdminRequests()
      ]);
      setStats(statsData);
      setPendingHospitals(hospData || []);
      setRecentRequests((reqsData || []).slice(0, 5));
    } catch (err) {
      console.error("Failed to load admin dashboard:", err);
      setError(tMessage(err.message) || t('validation.requestLoadFailed'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleVerifyHospital = async (id) => {
    try {
      setVerifyingId(id);
      await api.verifyHospital(id);
      setPendingHospitals(prev => prev.filter(h => h.id !== id));
      // Refresh stats
      const newStats = await api.getAdminStats();
      setStats(newStats);
    } catch (err) {
      alert(tMessage(err.message) || t('validation.requestLoadFailed'));
    } finally {
      setVerifyingId(null);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        <LoadingSkeleton count={4} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto p-6">
        <ErrorState message={error} onRetry={loadData} />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-purple-600" />
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              {t('admin.dashboardTitle')}
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            {t('admin.dashboardSub')}
          </p>
        </div>

        <Button variant="outline" size="sm" onClick={loadData} icon={RefreshCw}>
          {t('admin.refreshOverview')}
        </Button>
      </div>

      {/* STATS STRIP */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card className="p-5 border border-slate-200/80 space-y-1">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">{t('admin.registeredDonors')}</div>
          <div className="text-3xl font-black text-slate-900">{stats?.total_donors ?? 0}</div>
          <div className="text-[11px] text-emerald-600 font-semibold">{stats?.available_donors ?? 0} {t('admin.currentlyAvailable')}</div>
        </Card>

        <Card className="p-5 border border-slate-200/80 space-y-1">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">{t('admin.healthcareFacilities')}</div>
          <div className="text-3xl font-black text-slate-900">{stats?.total_hospitals ?? 0}</div>
          <div className="text-[11px] text-purple-600 font-semibold">{stats?.pending_hospitals ?? 0} {t('admin.pendingVerification')}</div>
        </Card>

        <Card className="p-5 border border-slate-200/80 space-y-1">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">{t('admin.bloodRequests')}</div>
          <div className="text-3xl font-black text-slate-900">{stats?.total_requests ?? 0}</div>
          <div className="text-[11px] text-rose-600 font-semibold">{stats?.active_requests ?? 0} {t('admin.activeInMatching')}</div>
        </Card>

        <Card className="p-5 border border-slate-200/80 space-y-1">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">{t('admin.fulfilledRequests')}</div>
          <div className="text-3xl font-black text-slate-900">{stats?.fulfilled_requests ?? 0}</div>
          <div className="text-[11px] text-slate-500 font-semibold">{stats?.responses_recorded ?? 0} {t('admin.totalDonorReplies')}</div>
        </Card>
      </div>

      {/* PENDING VERIFICATION QUEUE */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-ping"></span>
            <h2 className="text-lg font-bold text-slate-900">
              {t('admin.verificationQueue', { count: pendingHospitals.length })}
            </h2>
          </div>
          <Button variant="ghost" size="sm" onClick={() => navigate('/admin/hospitals')} icon={ArrowRight}>
            {t('admin.viewAllFacilities')}
          </Button>
        </div>

        {pendingHospitals.length === 0 ? (
          <Card className="p-6 text-center text-xs text-slate-500 bg-slate-50">
            {t('admin.noPendingVerifications')}
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pendingHospitals.map((h) => (
              <Card key={h.id} className="p-5 border-amber-200 bg-amber-50/30 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between pb-2 border-b border-amber-100">
                    <span className="font-bold text-sm text-slate-900">{h.hospital_name}</span>
                    <Badge variant="amber" size="sm">{tStatus('PENDING')}</Badge>
                  </div>
                  <div className="py-2.5 text-xs text-slate-700 space-y-1">
                    <div>{t('admin.facilityType')} <strong>{h.facility_type}</strong></div>
                    <div>{t('admin.licenseReg')} <strong className="font-mono">{h.license_number}</strong></div>
                    <div>{t('admin.location')} <strong>{h.address}, {h.city}</strong></div>
                    <div>{t('admin.contact')} <strong>{h.contact_person}</strong> ({h.phone})</div>
                  </div>
                </div>

                <div className="pt-3 border-t border-amber-100 flex items-center justify-end gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate('/admin/hospitals')}
                  >
                    {t('admin.reviewDetails')}
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => handleVerifyHospital(h.id)}
                    loading={verifyingId === h.id}
                    icon={CheckCircle2}
                  >
                    {t('admin.approveVerification')}
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* LIVE REQUESTS MONITOR */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">
            {t('admin.liveRequestsTitle')}
          </h2>
          <Button variant="ghost" size="sm" onClick={() => navigate('/admin/requests')} icon={ArrowRight}>
            {t('admin.viewFullMonitor')}
          </Button>
        </div>

        <Card className="p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs">
              <thead className="bg-slate-50 border-b border-slate-200/80 text-slate-500 uppercase tracking-wider font-bold">
                <tr>
                  <th className="px-5 py-3.5">{t('admin.code')}</th>
                  <th className="px-5 py-3.5">{t('admin.facility')}</th>
                  <th className="px-5 py-3.5">{t('admin.requirement')}</th>
                  <th className="px-5 py-3.5">{t('admin.urgency')}</th>
                  <th className="px-5 py-3.5">{t('admin.status')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentRequests.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/60">
                    <td className="px-5 py-3 font-mono font-bold text-slate-800">#{r.request_code}</td>
                    <td className="px-5 py-3 font-semibold text-slate-900">{r.hospital_name}</td>
                    <td className="px-5 py-3">
                      <span className="font-bold text-rose-600 font-mono bg-rose-50 px-2 py-0.5 rounded border border-rose-100">
                        {r.blood_group} &bull; {r.units_required} {t('common.unit')}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <Badge variant={r.urgency === 'CRITICAL' ? 'crimson' : r.urgency === 'HIGH' ? 'rose' : 'neutral'} size="sm">
                        {tStatus(r.urgency)}
                      </Badge>
                    </td>
                    <td className="px-5 py-3">
                      <Badge variant="blue" size="sm">{tStatus(r.status)}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

    </div>
  );
}
