import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import RequestCard from '../../components/requests/RequestCard';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import {
  Heart,
  Droplet,
  Clock,
  Sparkles,
  PhoneCall,
  CheckCircle2,
  ArrowRight
} from 'lucide-react';

export default function DonorDashboard() {
  const navigate = useNavigate();
  const { t, tStatus, tMessage } = useLanguage();

  const [profile, setProfile] = useState(null);
  const [requests, setRequests] = useState([]);
  const [contactRequests, setContactRequests] = useState([]);
  const [impact, setImpact] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [togglingAvailability, setTogglingAvailability] = useState(false);
  const [respondingId, setRespondingId] = useState(null);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [profData, reqsData, crData, impData] = await Promise.all([
        api.getDonorProfile(),
        api.getDonorRequests(),
        api.getDonorContactRequests(),
        api.getDonorImpact()
      ]);
      setProfile(profData);
      setRequests(reqsData || []);
      setContactRequests(crData || []);
      setImpact(impData);
    } catch (err) {
      console.error("Dashboard load failed:", err);
      setError(tMessage(err.message) || t('validation.requestLoadFailed'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const handleToggleAvailability = async () => {
    if (!profile) return;
    try {
      setTogglingAvailability(true);
      const newStatus = !profile.is_available;
      await api.updateDonorAvailability(newStatus);
      setProfile(prev => ({ ...prev, is_available: newStatus }));
    } catch (err) {
      alert(tMessage(err.message) || t('validation.requestLoadFailed'));
    } finally {
      setTogglingAvailability(false);
    }
  };

  const handleRespond = async (requestId, status) => {
    try {
      setRespondingId(requestId);
      await api.respondToRequest(requestId, status);
      setRequests(prev =>
        prev.map(r => r.id === requestId ? { ...r, my_response: status } : r)
      );
      const newImpact = await api.getDonorImpact();
      setImpact(newImpact);
    } catch (err) {
      alert(tMessage(err.message) || t('validation.requestLoadFailed'));
    } finally {
      setRespondingId(null);
    }
  };

  const handleContactDecision = async (contactId, status) => {
    try {
      await api.decideContactRequest(contactId, status);
      setContactRequests(prev =>
        prev.map(c => c.id === contactId ? { ...c, status } : c)
      );
    } catch (err) {
      alert(tMessage(err.message) || t('validation.requestLoadFailed'));
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6">
        <div className="h-10 bg-slate-200 rounded-lg w-1/3 animate-pulse"></div>
        <LoadingSkeleton count={3} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto p-4 sm:p-6">
        <ErrorState message={error} onRetry={loadDashboardData} />
      </div>
    );
  }

  const pendingContactRequests = contactRequests.filter(c => c.status === 'REQUESTED');

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-8">

      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            {t('donor.welcomeBack', { name: profile?.full_name || tStatus('DONOR') })}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {t('donor.serviceZone')} <strong>{profile?.area}, {profile?.city}</strong> &bull; {t('donor.bloodGroup')} <strong>{profile?.blood_group}{profile?.rh_factor}</strong>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/donor/history')}
            icon={Clock}
          >
            {t('donor.donationHistory')}
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => navigate('/donor/requests')}
            icon={Droplet}
          >
            {t('donor.browseRequests')}
          </Button>
        </div>
      </div>

      {/* LARGE DONOR AVAILABILITY STATUS CARD */}
      <Card className="border-2 border-slate-200/80 p-6 sm:p-8 relative overflow-hidden bg-gradient-to-r from-white to-slate-50">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-xl">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                {t('donor.availabilityStatus')}
              </span>
              <Badge variant={profile?.is_available ? 'emerald' : 'neutral'} size="sm">
                {profile?.is_available ? tStatus('AVAILABLE') : tStatus('UNAVAILABLE')}
              </Badge>
            </div>
            <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              {profile?.is_available
                ? t('donor.availableTitle')
                : t('donor.unavailableTitle')}
            </h3>
            <p className="text-xs sm:text-sm text-slate-500">
              {profile?.is_available
                ? t('donor.availableDesc', { city: profile?.city || '' })
                : t('donor.unavailableDesc')}
            </p>
          </div>

          {/* Large Toggle Switch */}
          <div className="flex flex-col items-center sm:items-end flex-shrink-0">
            <div dir="ltr">
              <button
                type="button"
                onClick={handleToggleAvailability}
                disabled={togglingAvailability}
                className={`relative inline-flex h-10 w-20 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-offset-2 ${
                  profile?.is_available ? 'bg-emerald-600' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-9 w-9 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                    profile?.is_available ? 'translate-x-10' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
            <span className="text-[11px] font-bold text-slate-500 mt-1.5">
              {profile?.is_available ? t('donor.clickToPause') : t('donor.clickToActivate')}
            </span>
          </div>
        </div>
      </Card>

      {/* PENDING CONTACT REQUESTS (PRIVACY WORKFLOW) */}
      {pendingContactRequests.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-600 animate-ping"></span>
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              {t('donor.pendingContactRequests', { count: pendingContactRequests.length })}
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {pendingContactRequests.map((cr) => (
              <Card key={cr.id} className="border-rose-200 bg-rose-50/40 p-5">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold bg-white px-2 py-0.5 rounded border border-rose-200 text-rose-700">
                        #{cr.request_code}
                      </span>
                      <Badge variant="crimson" size="sm">{tStatus(cr.urgency)}</Badge>
                      <Badge variant="rose" size="sm">{cr.blood_group}</Badge>
                    </div>
                    <div className="text-sm font-bold text-slate-900 pt-0.5">
                      {t('donor.requestedToContact', { hospital: cr.hospital_name })}
                    </div>
                    <p className="text-xs text-slate-600">
                      {t('donor.allowContactHelp')}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleContactDecision(cr.id, 'DECLINED')}
                    >
                      {t('donor.decline')}
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => handleContactDecision(cr.id, 'APPROVED')}
                      icon={PhoneCall}
                    >
                      {t('donor.allowContact')}
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* QUICK STATS & COMMUNITY IMPACT SUMMARY */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center flex-shrink-0">
            <Heart className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900">
              {impact?.requests_responded_to ?? 0}
            </div>
            <div className="text-xs text-slate-500 font-medium">
              {t('donor.requestsResponded')}
            </div>
          </div>
        </Card>

        <Card className="p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900">
              {impact?.donation_records ?? 0}
            </div>
            <div className="text-xs text-slate-500 font-medium">
              {t('donor.donationRecords')}
            </div>
          </div>
        </Card>

        <Card className="p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center flex-shrink-0">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-900">
              {impact?.participation_score ?? 0}
            </div>
            <div className="text-xs text-slate-500 font-medium">
              {t('donor.participationScore')}
            </div>
          </div>
        </Card>
      </div>

      {/* ACTIVE BLOOD REQUESTS FEED */}
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {t('donor.activeRequestsFeed')}
            </h2>
            <p className="text-xs text-slate-500">
              {t('donor.filteredForBlood', { blood: `${profile?.blood_group || ''}${profile?.rh_factor || ''}` })}
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/donor/requests')}
            icon={ArrowRight}
          >
            {t('common.viewAll')}
          </Button>
        </div>

        {requests.length === 0 ? (
          <EmptyState
            title={t('donor.noActiveRequestsTitle')}
            message={t('donor.noActiveRequestsMsg')}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {requests.slice(0, 4).map((req) => (
              <RequestCard
                key={req.id}
                request={req}
                onRespond={handleRespond}
                responding={respondingId === req.id}
                role="donor"
              />
            ))}
          </div>
        )}
      </div>

      {/* Clinical Notice Footer */}
      <div className="p-4 rounded-2xl bg-slate-100 border border-slate-200 text-xs text-slate-500 flex items-start gap-2.5">
        <CheckCircle2 className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>{t('donor.participationNote')}</strong> {t('footer.clinicalDisclaimer')}
        </p>
      </div>

    </div>
  );
}
