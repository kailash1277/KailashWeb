import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import ErrorState from '../../components/common/ErrorState';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import StatusTimeline from '../../components/requests/StatusTimeline';
import AIMatchCard from '../../components/matching/AIMatchCard';
import {
  Building2,
  Sparkles,
  PhoneCall,
  ArrowLeft,
  Check
} from 'lucide-react';

export default function HospitalRequestDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t, tStatus, tMessage } = useLanguage();

  const [request, setRequest] = useState(null);
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [contactingDonorId, setContactingDonorId] = useState(null);
  const [confirmContactDonorId, setConfirmContactDonorId] = useState(null);
  const [closeModalOpen, setCloseModalOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const [alertMsg, setAlertMsg] = useState('');

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [reqData, matchesData] = await Promise.all([
        api.getHospitalRequestDetail(id),
        api.getHospitalMatches(id)
      ]);
      setRequest(reqData);
      setMatches(matchesData || []);
    } catch (err) {
      console.error("Failed to load request details:", err);
      setError(tMessage(err.message) || t('validation.requestLoadFailed'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [id]);

  const handleRequestContactConfirm = async () => {
    if (!confirmContactDonorId) return;
    const donorId = confirmContactDonorId;
    try {
      setContactingDonorId(donorId);
      const res = await api.requestDonorContact(id, donorId);
      setAlertMsg(tMessage(res.message) || t('hospital.contactAuthRequested'));
      setTimeout(() => setAlertMsg(''), 5000);
      setConfirmContactDonorId(null);
      const updatedMatches = await api.getHospitalMatches(id);
      setMatches(updatedMatches || []);
    } catch (err) {
      setAlertMsg(tMessage(err.message) || t('validation.requestLoadFailed'));
    } finally {
      setContactingDonorId(null);
    }
  };

  const handleCloseRequest = async () => {
    try {
      setClosing(true);
      const res = await api.closeBloodRequest(id);
      setRequest(prev => ({ ...prev, status: res.status }));
      setCloseModalOpen(false);
    } catch (err) {
      alert(tMessage(err.message) || t('validation.requestLoadFailed'));
    } finally {
      setClosing(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto p-6 space-y-4">
        <LoadingSkeleton count={3} />
      </div>
    );
  }

  if (error || !request) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <ErrorState message={error || t('common.noDataTitle')} onRetry={loadData} />
      </div>
    );
  }

  const isClosed = request.status === 'FULFILLED' || request.status === 'CANCELLED';

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-6">

      {/* Back button */}
      <button
        type="button"
        onClick={() => navigate('/hospital/requests')}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>{t('hospital.backToFacilityRequests')}</span>
      </button>

      {alertMsg && (
        <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 text-xs font-semibold flex items-center gap-2">
          <Check className="w-4 h-4 text-blue-600" />
          <span>{alertMsg}</span>
        </div>
      )}

      {/* Main Request Card */}
      <Card className="p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-slate-100">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-sm font-bold text-slate-700 bg-slate-100 px-3 py-1 rounded-lg">
                #{request.request_code}
              </span>
              <Badge variant={request.urgency === 'CRITICAL' ? 'crimson' : request.urgency === 'HIGH' ? 'rose' : 'neutral'}>
                {tStatus(request.urgency)}
              </Badge>
              <Badge variant="blue">
                {tStatus(request.status)}
              </Badge>
            </div>
            <h1 className="text-2xl font-black text-slate-900 mt-2">
              {request.units_required} {request.units_required === 1 ? t('common.unit') : t('common.units')} &bull; {request.blood_group}{request.rh_factor}
            </h1>
            <div className="text-xs text-slate-500 mt-1 flex items-center gap-2">
              <Building2 className="w-3.5 h-3.5" />
              <span>{request.hospital_name} &bull; {request.department}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!isClosed && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCloseModalOpen(true)}
              >
                {t('hospital.markFulfilledClose')}
              </Button>
            )}
          </div>
        </div>

        {/* Timeline */}
        <div className="py-2">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
            {t('hospital.coordinationTimeline')}
          </div>
          <StatusTimeline currentStatus={request.status} />
        </div>

        {/* Request Details Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-100 text-xs">
          <div className="p-3 bg-slate-50 rounded-xl">
            <span className="text-slate-400 font-semibold uppercase">{t('donor.requiredBy')}</span>
            <div className="text-slate-900 font-bold text-sm mt-0.5">{request.required_by}</div>
          </div>
          <div className="p-3 bg-slate-50 rounded-xl">
            <span className="text-slate-400 font-semibold uppercase">{t('hospital.dutyContact')}</span>
            <div className="text-slate-900 font-bold text-sm mt-0.5">{request.contact_person} (<span dir="ltr">{request.contact_phone}</span>)</div>
          </div>
          <div className="p-3 bg-slate-50 rounded-xl">
            <span className="text-slate-400 font-semibold uppercase">{t('hospital.locationArea')}</span>
            <div className="text-slate-900 font-bold text-sm mt-0.5">{request.area}, {request.city}</div>
          </div>
        </div>

        {request.notes && (
          <div className="p-3.5 rounded-xl bg-slate-50 text-xs text-slate-700">
            <strong className="text-slate-900">{t('donor.clinicalNotes')}</strong> {request.notes}
          </div>
        )}
      </Card>

      {/* DONOR RESPONSES RECEIVED */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {t('hospital.donorResponses', { count: request.responses?.length || 0 })}
            </h2>
            <p className="text-xs text-slate-500">
              {t('hospital.directRepliesArea')}
            </p>
          </div>
        </div>

        {request.responses?.length === 0 ? (
          <Card className="p-6 text-center text-xs text-slate-500 bg-slate-50/50">
            {t('hospital.noDonorRepliesYet')}
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {request.responses.map((resp) => (
              <Card key={resp.response_id} className="p-5 border border-slate-200">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-slate-700">{resp.donor_code}</span>
                    <Badge variant="crimson" size="sm">{resp.blood_group}</Badge>
                  </div>
                  <Badge variant={resp.status === 'INTERESTED' ? 'emerald' : 'neutral'} size="sm">
                    {tStatus(resp.status)}
                  </Badge>
                </div>

                <div className="py-2.5 text-xs text-slate-600 space-y-1">
                  <div>{t('hospital.locationLabel')} <strong>{resp.area}, {resp.city}</strong></div>
                  <div>{t('hospital.respondedAt')} <strong>{new Date(resp.created_at).toLocaleString()}</strong></div>
                </div>

                <div className="pt-2 border-t border-slate-100 text-xs flex items-center justify-between">
                  {resp.contact_status === 'APPROVED' ? (
                    <div className="text-emerald-700 font-bold flex items-center gap-1.5">
                      <PhoneCall className="w-3.5 h-3.5" />
                      <span>{t('admin.phone')} <span dir="ltr">{resp.donor_phone}</span></span>
                    </div>
                  ) : resp.contact_status === 'REQUESTED' ? (
                    <span className="text-amber-700 font-medium">{t('hospital.contactAuthRequested')}</span>
                  ) : (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => setConfirmContactDonorId(resp.donor_id)}
                      disabled={contactingDonorId === resp.donor_id}
                    >
                      {t('hospital.requestPhoneAuth')}
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* AI MATCH RESULTS */}
      <div className="space-y-4 pt-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-rose-600" />
              <h2 className="text-lg font-bold text-slate-900">
                {t('hospital.aiPotentialMatches', { count: matches.length })}
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {t('hospital.deterministicScoring')}
            </p>
          </div>
          <div className="text-[11px] text-slate-400 font-mono">
            {matches[0]?.engine_version || '1.0-deterministic'}
          </div>
        </div>

        {matches.length === 0 ? (
          <Card className="p-8 text-center text-slate-500 text-xs">
            {t('hospital.noMatchesFoundSub')}
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {matches.map((m) => (
              <AIMatchCard
                key={m.donor_id}
                match={m}
                onRequestContact={(donorId) => setConfirmContactDonorId(donorId)}
                contacting={contactingDonorId === m.donor_id}
              />
            ))}
          </div>
        )}
      </div>

      {/* Contact Authorization Confirmation Modal */}
      <ConfirmDialog
        isOpen={Boolean(confirmContactDonorId)}
        onClose={() => setConfirmContactDonorId(null)}
        onConfirm={handleRequestContactConfirm}
        title={t('dashboard.requestContactConfirmTitle')}
        message={t('dashboard.requestContactConfirmMsg', {
          code: request?.request_code || '',
        })}
        confirmText={t('hospital.requestPhoneAuth')}
        variant="primary"
        loading={Boolean(contactingDonorId)}
      />

      {/* Close Request Modal */}
      <ConfirmDialog
        isOpen={closeModalOpen}
        onClose={() => setCloseModalOpen(false)}
        onConfirm={handleCloseRequest}
        title={t('hospital.closeModalTitle')}
        message={t('hospital.closeModalMsg')}
        confirmText={t('hospital.yesCloseRequest')}
        variant="primary"
        loading={closing}
      />

    </div>
  );
}
