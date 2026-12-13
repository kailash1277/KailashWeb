import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import { Building2, CheckCircle2, RefreshCw } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export default function AdminHospitals() {
  const { t, tStatus, tMessage } = useLanguage();
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('');
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [verifyHospitalTarget, setVerifyHospitalTarget] = useState(null);
  const [selectedHospital, setSelectedHospital] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const fetchHospitals = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.getAdminHospitals(filter);
      setHospitals(data || []);
    } catch (err) {
      console.error("Failed to load hospitals:", err);
      setError(tMessage(err.message) || t('validation.requestLoadFailed'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHospitals();
  }, [filter]);

  const handleVerify = async () => {
    if (!verifyHospitalTarget) return;
    const id = verifyHospitalTarget.id;
    try {
      setActionLoading(true);
      await api.verifyHospital(id);
      setHospitals(prev =>
        prev.map(h => h.id === id ? { ...h, verification_status: 'VERIFIED' } : h)
      );
      setVerifyHospitalTarget(null);
    } catch (err) {
      setError(tMessage(err.message) || t('validation.requestLoadFailed'));
    } finally {
      setActionLoading(false);
    }
  };

  const openRejectModal = (hosp) => {
    setSelectedHospital(hosp);
    setRejectReason('Medical establishment license number could not be validated with state registry.');
    setRejectModalOpen(true);
  };

  const handleRejectConfirm = async () => {
    if (!selectedHospital) return;
    try {
      setActionLoading(true);
      await api.rejectHospital(selectedHospital.id, rejectReason);
      setHospitals(prev =>
        prev.map(h => h.id === selectedHospital.id ? { ...h, verification_status: 'REJECTED', rejection_reason: rejectReason } : h)
      );
      setRejectModalOpen(false);
    } catch (err) {
      alert(tMessage(err.message) || t('validation.requestLoadFailed'));
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            {t('admin.hospitalsTitle')}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            {t('admin.hospitalsSub')}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="text-xs font-semibold rounded-xl border border-slate-200 bg-white px-3 py-2"
          >
            <option value="">{t('admin.allStatuses')}</option>
            <option value="PENDING">{t('admin.pendingOnly')}</option>
            <option value="VERIFIED">{t('admin.verifiedOnly')}</option>
            <option value="REJECTED">{t('admin.rejectedOnly')}</option>
          </select>

          <Button variant="outline" size="sm" onClick={fetchHospitals} icon={RefreshCw}>
            {t('common.refresh')}
          </Button>
        </div>
      </div>

      {loading ? (
        <LoadingSkeleton count={3} type="table" />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchHospitals} />
      ) : hospitals.length === 0 ? (
        <EmptyState
          title={t('admin.noHospitalsTitle')}
          message={t('admin.noHospitalsMsg')}
          icon={Building2}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {hospitals.map((h) => (
            <Card key={h.id} className="p-6 border border-slate-200/80 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">{h.hospital_name}</h3>
                    <div className="text-xs text-slate-500">{h.facility_type} &bull; {h.city}</div>
                  </div>
                  <Badge variant={h.verification_status === 'VERIFIED' ? 'emerald' : h.verification_status === 'REJECTED' ? 'neutral' : 'amber'}>
                    {tStatus(h.verification_status)}
                  </Badge>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl text-xs text-slate-700 space-y-1">
                  <div>{t('admin.license')} <strong className="font-mono text-slate-900">{h.license_number}</strong></div>
                  <div>{t('admin.officialEmail')} <strong>{h.official_email}</strong></div>
                  <div>{t('admin.phone')} <strong>{h.phone}</strong></div>
                  <div>{t('admin.contact')} <strong>{h.contact_person}</strong></div>
                  <div>{t('admin.address')} <strong>{h.address}</strong></div>
                  {h.rejection_reason && (
                    <div className="text-red-600 pt-1 border-t border-slate-200 font-medium">
                      {t('admin.rejectionReason')} {h.rejection_reason}
                    </div>
                  )}
                </div>
              </div>

              {h.verification_status === 'PENDING' && (
                <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2 mt-4">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => openRejectModal(h)}
                    disabled={actionLoading}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    {t('admin.rejectFacility')}
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => setVerifyHospitalTarget(h)}
                    loading={actionLoading}
                    icon={CheckCircle2}
                  >
                    {t('admin.approveAndVerify')}
                  </Button>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(verifyHospitalTarget)}
        onClose={() => setVerifyHospitalTarget(null)}
        onConfirm={handleVerify}
        title={t('dashboard.approveHospitalConfirmTitle')}
        message={t('dashboard.approveHospitalConfirmMsg', {
          name: verifyHospitalTarget?.hospital_name || '',
          license: verifyHospitalTarget?.license_number || '',
        })}
        confirmText={t('admin.approveAndVerify')}
        variant="primary"
        loading={actionLoading}
      />

      {/* Reject Reason Modal */}
      <Modal
        isOpen={rejectModalOpen}
        onClose={() => setRejectModalOpen(false)}
        title={t('admin.rejectModalTitle')}
        subtitle={t('admin.rejectModalSub', { name: selectedHospital?.hospital_name || '' })}
      >
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              {t('admin.rejectionFeedbackLabel')}
            </label>
            <textarea
              rows="3"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              className="w-full rounded-xl border border-slate-200 p-3 text-xs focus:outline-none focus:ring-2 focus:ring-red-500/20"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
            <Button variant="outline" size="sm" onClick={() => setRejectModalOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={handleRejectConfirm}
              loading={actionLoading}
            >
              {t('admin.confirmRejection')}
            </Button>
          </div>
        </div>
      </Modal>

    </div>
  );
}
