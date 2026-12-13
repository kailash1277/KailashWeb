import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';
import Card from '../../components/common/Card';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import {
  Droplet,
  AlertTriangle,
  Clock,
  User,
  Phone,
  MapPin,
  FileText,
  ShieldCheck,
  CheckCircle2,
  ArrowLeft
} from 'lucide-react';

export default function CreateBloodRequest() {
  const navigate = useNavigate();
  const { t, tStatus, tMessage } = useLanguage();

  const [formData, setFormData] = useState({
    blood_group: 'O',
    rh_factor: '+',
    units_required: 2,
    urgency: 'HIGH',
    required_by: 'Within 6 Hours',
    department: 'Emergency & Trauma Care',
    contact_person: 'Transfusion Coordinator',
    contact_phone: '+91 44 2836 1020',
    city: 'Chennai',
    area: 'Thousand Lights',
    notes: 'Urgent replacement for cardiac vascular surgery.'
  });

  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'units_required' ? parseInt(value, 10) || 1 : value
    }));
  };

  const handlePreSubmit = (e) => {
    e.preventDefault();
    setError('');
    setConfirmModalOpen(true);
  };

  const handleFinalSubmit = async () => {
    setSubmitting(true);
    setError('');
    try {
      const res = await api.createBloodRequest(formData);
      setConfirmModalOpen(false);
      navigate(`/hospital/requests/${res.request_id}`);
    } catch (err) {
      setError(tMessage(err.message) || t('validation.requestLoadFailed'));
      setConfirmModalOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-4 sm:p-6 space-y-6">

      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate('/hospital/dashboard')}
          className="p-2 text-slate-400 hover:text-slate-700 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
          aria-label={t('common.back')}
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            {t('hospital.createReqTitle')}
          </h1>
          <p className="text-xs text-slate-500">
            {t('hospital.createReqSub')}
          </p>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Main Request Form */}
      <Card className="p-6 sm:p-8">
        <form onSubmit={handlePreSubmit} className="space-y-6">

          {/* Section 1: Blood Specification */}
          <div className="space-y-4">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider pb-1 border-b border-slate-100 flex items-center gap-1.5">
              <Droplet className="w-4 h-4 text-rose-600" />
              <span>{t('hospital.bloodGroupUnits')}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Select
                label={t('auth.bloodGroupLabel')}
                name="blood_group"
                value={formData.blood_group}
                onChange={handleChange}
                options={['O', 'A', 'B', 'AB']}
              />
              <Select
                label={t('auth.rhFactorLabel')}
                name="rh_factor"
                value={formData.rh_factor}
                onChange={handleChange}
                options={[{ value: '+', label: t('auth.rhPositive') }, { value: '-', label: t('auth.rhNegative') }]}
              />
              <Input
                label={t('hospital.unitsRequired')}
                type="number"
                name="units_required"
                min="1"
                max="20"
                value={formData.units_required}
                onChange={handleChange}
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Select
                label={t('hospital.urgencyLevel')}
                name="urgency"
                value={formData.urgency}
                onChange={handleChange}
                options={[
                  { value: 'CRITICAL', label: tStatus('CRITICAL') },
                  { value: 'HIGH', label: tStatus('HIGH') },
                  { value: 'NORMAL', label: tStatus('NORMAL') }
                ]}
              />
              <Input
                label={t('hospital.requiredByTimeline')}
                name="required_by"
                value={formData.required_by}
                onChange={handleChange}
                required
                icon={Clock}
              />
            </div>
          </div>

          {/* Section 2: Department & Contact */}
          <div className="space-y-4">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider pb-1 border-b border-slate-100 flex items-center gap-1.5">
              <User className="w-4 h-4 text-slate-600" />
              <span>{t('hospital.deptDutyContact')}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Input
                label={t('hospital.department')}
                name="department"
                value={formData.department}
                onChange={handleChange}
                required
              />
              <Input
                label={t('hospital.dutyOfficer')}
                name="contact_person"
                value={formData.contact_person}
                onChange={handleChange}
                required
                icon={User}
              />
              <Input
                label={t('hospital.directPhone')}
                type="tel"
                name="contact_phone"
                value={formData.contact_phone}
                onChange={handleChange}
                required
                icon={Phone}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label={t('hospital.facilityCity')}
                name="city"
                value={formData.city}
                onChange={handleChange}
                required
                icon={MapPin}
              />
              <Input
                label={t('hospital.facilityArea')}
                name="area"
                value={formData.area}
                onChange={handleChange}
                required
                icon={MapPin}
              />
            </div>
          </div>

          {/* Section 3: Notes */}
          <div className="space-y-4">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider pb-1 border-b border-slate-100 flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-slate-600" />
              <span>{t('hospital.clinicalContext')}</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                {t('hospital.additionalNotes')}
              </label>
              <textarea
                name="notes"
                rows="3"
                value={formData.notes}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 hover:border-slate-300 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full sm:w-auto"
            >
              {t('hospital.submitRequestBtn')}
            </Button>
          </div>

        </form>
      </Card>

      {/* CONFIRMATION MODAL */}
      <Modal
        isOpen={confirmModalOpen}
        onClose={() => setConfirmModalOpen(false)}
        title={t('hospital.verifyModalTitle')}
        subtitle={t('hospital.verifyModalSub')}
      >
        <div className="space-y-4 text-xs sm:text-sm text-slate-700">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-500">{t('auth.bloodGroupLabel')}:</span>
              <strong className="text-rose-600 font-mono text-base">{formData.blood_group}{formData.rh_factor}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">{t('hospital.unitsRequired')}:</span>
              <strong className="text-slate-900">{formData.units_required} {t('common.units')}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">{t('hospital.urgencyLevel')}:</span>
              <strong className="text-rose-600">{tStatus(formData.urgency)}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">{t('donor.requiredBy')}</span>
              <span className="text-slate-900 font-medium">{formData.required_by}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">{t('hospital.locationLabel')}</span>
              <span className="text-slate-900 font-medium">{formData.area}, {formData.city}</span>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-amber-700 flex-shrink-0 mt-0.5" />
            <p>
              {t('footer.clinicalDisclaimer')}
            </p>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setConfirmModalOpen(false)}
              disabled={submitting}
            >
              {t('hospital.modifyDetails')}
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handleFinalSubmit}
              loading={submitting}
              icon={CheckCircle2}
            >
              {t('hospital.confirmPostBtn')}
            </Button>
          </div>
        </div>
      </Modal>

    </div>
  );
}
