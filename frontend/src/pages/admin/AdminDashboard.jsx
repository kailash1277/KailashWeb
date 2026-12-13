import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import ErrorState from '../../components/common/ErrorState';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { DonutBreakdownCard, MetricBarsCard } from '../../components/common/DashboardCharts';
import {
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  RefreshCw,
  AlertCircle,
  Clock
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

function getGreetingKey() {
  const hour = new Date().getHours();
  if (hour < 12) return 'dashboard.greetingMorning';
  if (hour < 18) return 'dashboard.greetingAfternoon';
  return 'dashboard.greetingEvening';
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t, tStatus, tMessage } = useLanguage();
  const [stats, setStats] = useState(null);
  const [allHospitals, setAllHospitals] = useState([]);
  const [pendingHospitals, setPendingHospitals] = useState([]);
  const [allRequests, setAllRequests] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionError, setActionError] = useState('');
  const [verifyingId, setVerifyingId] = useState(null);
  const [confirmVerifyHospital, setConfirmVerifyHospital] = useState(null);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [statsData, hospitalsData, reqsData, logsData] = await Promise.all([
        api.getAdminStats(),
        api.getAdminHospitals(),
        api.getAdminRequests(),
        api.getAdminAuditLogs()
      ]);
      setStats(statsData);
      setAllHospitals(hospitalsData || []);
      setPendingHospitals((hospitalsData || []).filter((h) => h.verification_status === 'PENDING'));
      setAllRequests(reqsData || []);
      setAuditLogs((logsData || []).slice(0, 5));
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

  const handleVerifyHospital = async () => {
    if (!confirmVerifyHospital) return;
    const id = confirmVerifyHospital.id;
    try {
      setActionError('');
      setVerifyingId(id);
      await api.verifyHospital(id);
      setPendingHospitals(prev => prev.filter(h => h.id !== id));
      setAllHospitals(prev =>
        prev.map(h => h.id === id ? { ...h, verification_status: 'VERIFIED' } : h)
      );
      setConfirmVerifyHospital(null);
      const [newStats, newLogs] = await Promise.all([
        api.getAdminStats(),
        api.getAdminAuditLogs()
      ]);
      setStats(newStats);
      setAuditLogs((newLogs || []).slice(0, 5));
    } catch (err) {
      setActionError(tMessage(err.message) || t('validation.requestLoadFailed'));
    } finally {
      setVerifyingId(null);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        <LoadingSkeleton type="stats" />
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

  const recentRequests = allRequests.slice(0, 5);
  const verifiedHospitalsCount = allHospitals.filter((h) => h.verification_status === 'VERIFIED').length;
  const rejectedHospitalsCount = allHospitals.filter((h) => h.verification_status === 'REJECTED').length;
  const unavailableDonors = Math.max(0, (stats?.total_donors ?? 0) - (stats?.available_donors ?? 0));

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400 mb-1">
            {t(getGreetingKey())} &bull; {user?.email || tStatus('ADMIN')}
          </div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-slate-100 tracking-tight">
              {t('admin.dashboardTitle')}
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {t('admin.dashboardSub')}
          </p>
        </div>

        <Button variant="outline" size="sm" onClick={loadData} icon={RefreshCw}>
          {t('admin.refreshOverview')}
        </Button>
      </div>

      {actionError && (
        <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/60 text-red-700 dark:text-red-300 text-xs flex items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{actionError}</span>
          </span>
          <button type="button" onClick={() => setActionError('')} className="font-bold underline cursor-pointer">
            {t('common.close')}
          </button>
        </div>
      )}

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
          <div className="text-3xl font-black text-slate-900 dark:text-slate-100">{stats?.fulfilled_requests ?? 0}</div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold">{stats?.responses_recorded ?? 0} {t('admin.totalDonorReplies')}</div>
        </Card>
      </div>

      {/* PLATFORM CHARTS & RECENT AUDIT ACTIVITY */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <DonutBreakdownCard
          title={t('dashboard.facilityPipeline')}
          subtitle={t('dashboard.visualOverviewSub')}
          centerValue={allHospitals.length}
          centerLabel={t('admin.facility')}
          emptyText={t('admin.noHospitalsTitle')}
          items={[
            { label: tStatus('VERIFIED'), value: verifiedHospitalsCount, strokeColor: '#10B981' },
            { label: tStatus('PENDING'), value: pendingHospitals.length, strokeColor: '#F59E0B' },
            { label: tStatus('REJECTED'), value: rejectedHospitalsCount, strokeColor: '#64748B' },
          ]}
        />

        <MetricBarsCard
          title={t('dashboard.platformRequestsMix')}
          subtitle={t('dashboard.visualOverviewSub')}
          emptyText={t('admin.noRequestsTitle')}
          items={[
            { label: tStatus('AVAILABLE') + ' (' + tStatus('DONOR') + ')', value: stats?.available_donors ?? 0, barClass: 'bg-emerald-500' },
            { label: tStatus('UNAVAILABLE') + ' (' + tStatus('DONOR') + ')', value: unavailableDonors, barClass: 'bg-slate-400' },
            { label: t('admin.activeInMatching'), value: stats?.active_requests ?? 0, barClass: 'bg-rose-600' },
            { label: t('admin.fulfilledRequests'), value: stats?.fulfilled_requests ?? 0, barClass: 'bg-blue-600' },
          ]}
        />

        <Card className="p-6 border border-slate-200/80 dark:border-slate-800 flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">{t('dashboard.recentActivity')}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{t('sidebar.auditTrail')}</p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => navigate('/admin/audit')}>
              {t('common.viewAll')}
            </Button>
          </div>

          {auditLogs.length === 0 ? (
            <div className="py-6 text-center text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-dashed border-slate-200 dark:border-slate-700">
              {t('admin.noAuditMsg')}
            </div>
          ) : (
            <div className="space-y-2.5">
              {auditLogs.map((log) => (
                <div
                  key={log.id}
                  className="p-2.5 rounded-xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 text-xs space-y-0.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="neutral" size="sm">{log.action}</Badge>
                    <span className="text-[10px] text-slate-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-300 truncate">
                    {log.details || `${log.entity_type} #${log.entity_id || ''}`}
                  </div>
                </div>
              ))}
            </div>
          )}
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
                    onClick={() => setConfirmVerifyHospital(h)}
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

      <ConfirmDialog
        isOpen={Boolean(confirmVerifyHospital)}
        onClose={() => setConfirmVerifyHospital(null)}
        onConfirm={handleVerifyHospital}
        title={t('dashboard.approveHospitalConfirmTitle')}
        message={t('dashboard.approveHospitalConfirmMsg', {
          name: confirmVerifyHospital?.hospital_name || '',
          license: confirmVerifyHospital?.license_number || '',
        })}
        confirmText={t('admin.approveVerification')}
        variant="primary"
        loading={Boolean(verifyingId)}
      />

    </div>
  );
}
