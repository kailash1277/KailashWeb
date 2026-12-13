import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import ErrorState from '../../components/common/ErrorState';
import {
  Activity,
  Users,
  PlusCircle,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  ShieldAlert
} from 'lucide-react';

export default function HospitalDashboard() {
  const navigate = useNavigate();
  const { t, tStatus, tMessage } = useLanguage();
  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState(null);
  const [recentRequests, setRecentRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [profData, statsData, reqsData] = await Promise.all([
        api.getHospitalProfile(),
        api.getHospitalStats(),
        api.getHospitalRequests()
      ]);
      setProfile(profData);
      setStats(statsData);
      setRecentRequests(reqsData || []);
    } catch (err) {
      console.error("Failed to load hospital dashboard:", err);
      setError(tMessage(err.message) || t('validation.requestLoadFailed'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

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

  const isPendingVerification = profile?.verification_status === 'PENDING';

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-8">

      {/* Top Welcome Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              {profile?.hospital_name || tStatus('HOSPITAL')}
            </h1>
            <Badge variant={profile?.verification_status === 'VERIFIED' ? 'emerald' : 'amber'}>
              {tStatus(profile?.verification_status)}
            </Badge>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {t('hospital.licenseLabel')} <strong>{profile?.license_number}</strong> &bull; {t('hospital.locationLabel')} <strong>{profile?.city}</strong>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="primary"
            size="md"
            onClick={() => navigate('/hospital/requests/new')}
            icon={PlusCircle}
          >
            {t('hospital.createRequest')}
          </Button>
        </div>
      </div>

      {/* Verification Notice Banner if Pending */}
      {isPendingVerification && (
        <div className="p-5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 flex items-start gap-3.5">
          <ShieldAlert className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div className="space-y-1 text-xs sm:text-sm">
            <div className="font-bold text-amber-950">
              {t('hospital.pendingBannerTitle')}
            </div>
            <p className="text-amber-800 leading-relaxed">
              {t('hospital.pendingBannerBody', { license: profile?.license_number || '' })}
            </p>
          </div>
        </div>
      )}

      {/* FOUR SUMMARY CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <Card className="p-6 border border-slate-200/80 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">{t('hospital.activeRequestsCard')}</span>
            <Activity className="w-4 h-4 text-rose-500" />
          </div>
          <div className="text-3xl font-black text-slate-900">
            {stats?.active_requests ?? 0}
          </div>
          <div className="text-xs text-slate-500">{t('hospital.currentlyCoordinating')}</div>
        </Card>

        <Card className="p-6 border border-slate-200/80 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">{t('hospital.potentialMatchesCard')}</span>
            <Sparkles className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-3xl font-black text-slate-900">
            {stats?.potential_matches ?? 0}
          </div>
          <div className="text-xs text-slate-500">{t('hospital.aiSuggestedDonors')}</div>
        </Card>

        <Card className="p-6 border border-slate-200/80 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">{t('hospital.responsesReceivedCard')}</span>
            <Users className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-3xl font-black text-slate-900">
            {stats?.responses_received ?? 0}
          </div>
          <div className="text-xs text-slate-500">{t('hospital.willingnessReplies')}</div>
        </Card>

        <Card className="p-6 border border-slate-200/80 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">{t('hospital.completedRequestsCard')}</span>
            <CheckCircle2 className="w-4 h-4 text-purple-500" />
          </div>
          <div className="text-3xl font-black text-slate-900">
            {stats?.completed_requests ?? 0}
          </div>
          <div className="text-xs text-slate-500">{t('hospital.fulfilledClosed')}</div>
        </Card>
      </div>

      {/* ACTIVE REQUESTS OVERVIEW */}
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {t('hospital.recentRequestsTitle')}
            </h2>
            <p className="text-xs text-slate-500">
              {t('hospital.recentRequestsSub')}
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/hospital/requests')}
            icon={ArrowRight}
          >
            {t('common.viewAll')}
          </Button>
        </div>

        {recentRequests.length === 0 ? (
          <Card className="p-8 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
              <PlusCircle className="w-6 h-6" />
            </div>
            <div className="text-base font-bold text-slate-800">{t('hospital.noRequestsActive')}</div>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              {t('hospital.noRequestsActiveSub')}
            </p>
            <Button
              variant="primary"
              size="sm"
              onClick={() => navigate('/hospital/requests/new')}
            >
              {t('hospital.postFirstRequest')}
            </Button>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {recentRequests.slice(0, 4).map((r) => (
              <Card key={r.id} className="p-6 border border-slate-200 hover:border-slate-300 transition-all flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <span className="font-mono text-xs font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-lg">
                      #{r.request_code}
                    </span>
                    <Badge variant={r.urgency === 'CRITICAL' ? 'crimson' : r.urgency === 'HIGH' ? 'rose' : 'neutral'}>
                      {tStatus(r.urgency)}
                    </Badge>
                  </div>

                  <div className="py-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600 font-extrabold text-xl font-mono">
                        {r.blood_group}{r.rh_factor}
                      </div>
                      <div>
                        <div className="text-sm font-bold text-slate-900">{r.units_required} {t('hospital.unitsRequired')}</div>
                        <div className="text-xs text-slate-500">{r.department} &bull; {t('donor.requiredBy')} {r.required_by}</div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-xs text-slate-600 py-1">
                    <span className="flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-blue-500" />
                      <strong>{r.potential_matches_count ?? 0}</strong> {t('hospital.potentialMatches')}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-emerald-500" />
                      <strong>{r.interested_count ?? 0}</strong> {t('hospital.willingDonors')}
                    </span>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                  <Badge variant="blue" size="sm">
                    {tStatus(r.status)}
                  </Badge>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate(`/hospital/requests/${r.id}`)}
                  >
                    {t('hospital.viewMatchesDetails')}
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Safety Notice */}
      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-500 flex items-start gap-2.5">
        <ShieldCheck className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          {t('footer.clinicalDisclaimer')}
        </p>
      </div>

    </div>
  );
}
