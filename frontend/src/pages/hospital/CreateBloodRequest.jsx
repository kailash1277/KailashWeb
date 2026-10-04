import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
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
import { BLOOD_GROUPS, URGENCY_LEVELS } from '../../utils/constants';

export default function CreateBloodRequest() {
  const navigate = useNavigate();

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
      setError(err.message || 'Failed to submit blood request');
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
          onClick={() => navigate('/hospital/dashboard')}
          className="p-2 text-slate-400 hover:text-slate-700 rounded-xl hover:bg-slate-100 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Create Blood Coordination Request
          </h1>
          <p className="text-xs text-slate-500">
            Publish clinical blood requirements to immediately trigger AI coordination matching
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
              <span>Blood Group & Units</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Select
                label="Blood Group"
                name="blood_group"
                value={formData.blood_group}
                onChange={handleChange}
                options={['O', 'A', 'B', 'AB']}
              />
              <Select
                label="Rh Factor"
                name="rh_factor"
                value={formData.rh_factor}
                onChange={handleChange}
                options={[{ value: '+', label: 'Rh Positive (+)' }, { value: '-', label: 'Rh Negative (-)' }]}
              />
              <Input
                label="Units Required"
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
                label="Urgency Level"
                name="urgency"
                value={formData.urgency}
                onChange={handleChange}
                options={[
                  { value: 'CRITICAL', label: 'CRITICAL (Immediate Trauma / OT)' },
                  { value: 'HIGH', label: 'HIGH (Within 6 to 12 Hours)' },
                  { value: 'NORMAL', label: 'NORMAL (Elective / Scheduled)' }
                ]}
              />
              <Input
                label="Required By (Timeline / Date)"
                name="required_by"
                value={formData.required_by}
                onChange={handleChange}
                required
                placeholder="e.g. Within 6 Hours, or Tomorrow 9 AM"
                icon={Clock}
              />
            </div>
          </div>

          {/* Section 2: Department & Contact */}
          <div className="space-y-4">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider pb-1 border-b border-slate-100 flex items-center gap-1.5">
              <User className="w-4 h-4 text-slate-600" />
              <span>Hospital Department & Duty Contact</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Input
                label="Department"
                name="department"
                value={formData.department}
                onChange={handleChange}
                required
                placeholder="e.g. Emergency & Trauma"
              />
              <Input
                label="Duty Officer / Contact"
                name="contact_person"
                value={formData.contact_person}
                onChange={handleChange}
                required
                placeholder="Nurse Supervisor"
                icon={User}
              />
              <Input
                label="Direct Extension / Phone"
                type="tel"
                name="contact_phone"
                value={formData.contact_phone}
                onChange={handleChange}
                required
                placeholder="+91 44 2836 1020"
                icon={Phone}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Facility City"
                name="city"
                value={formData.city}
                onChange={handleChange}
                required
                icon={MapPin}
              />
              <Input
                label="Facility Area / Zone"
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
              <span>Clinical Procedure Context (No Patient Names)</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Additional Notes & Instructions
              </label>
              <textarea
                name="notes"
                rows="3"
                value={formData.notes}
                onChange={handleChange}
                placeholder="Describe procedural urgency, patient blood test nuances, or special crossmatch instructions. Do not include patient name."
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
              Submit Blood Request
            </Button>
          </div>

        </form>
      </Card>

      {/* SECTION 29 CONFIRMATION MODAL */}
      <Modal
        isOpen={confirmModalOpen}
        onClose={() => setConfirmModalOpen(false)}
        title="Verify Blood Requirement Details"
        subtitle="Please verify all blood requirement details before submitting"
      >
        <div className="space-y-4 text-xs sm:text-sm text-slate-700">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-500">Required Blood Group:</span>
              <strong className="text-rose-600 font-mono text-base">{formData.blood_group}{formData.rh_factor}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Units Required:</span>
              <strong className="text-slate-900">{formData.units_required} Units</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Urgency Level:</span>
              <strong className="text-rose-600">{formData.urgency}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Required By:</span>
              <span className="text-slate-900 font-medium">{formData.required_by}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Facility Location:</span>
              <span className="text-slate-900 font-medium">{formData.area}, {formData.city}</span>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-amber-700 flex-shrink-0 mt-0.5" />
            <p>
              Submission will immediately initiate AI matching across registered voluntary donors in {formData.city}.
            </p>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setConfirmModalOpen(false)}
              disabled={submitting}
            >
              Modify Details
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handleFinalSubmit}
              loading={submitting}
              icon={CheckCircle2}
            >
              Confirm & Post Request
            </Button>
          </div>
        </div>
      </Modal>

    </div>
  );
}
