import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import ErrorState from '../../components/common/ErrorState';
import StatusTimeline from '../../components/requests/StatusTimeline';
import {
  Building2,
  Clock,
  MapPin,
  CheckCircle2,
  XCircle,
  ArrowLeft,
  ShieldCheck,
  PhoneCall,
  AlertTriangle
} from 'lucide-react';
import { CLINICAL_DISCLAIMER } from '../../utils/constants';

export default function DonorRequestDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [responding, setResponding] = useState(false);
  const [responseSuccessMsg, setResponseSuccessMsg] = useState('');

  const loadDetail = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.getDonorRequestDetail(id);
      setRequest(data);
    } catch (err) {
      console.error("Failed to load request detail:", err);
      setError(err.message || "Failed to load request details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDetail();
  }, [id]);

  const handleRespond = async (status) => {
    try {
      setResponding(true);
      const res = await api.respondToRequest(id, status);
      setRequest(prev => ({ ...prev, my_response: status }));
      setResponseSuccessMsg(res.message || "Your response has been sent to the healthcare facility.");
    } catch (err) {
      alert(err.message || "Failed to submit response");
    } finally {
      setResponding(false);
    }
  };

  const handleContactDecision = async (status) => {
    if (!request?.contact_request_id) return;
    try {
      await api.decideContactRequest(request.contact_request_id, status);
      setRequest(prev => ({ ...prev, contact_status: status }));
    } catch (err) {
      alert(err.message || "Failed to update contact authorization");
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-6 space-y-4">
        <LoadingSkeleton count={2} />
      </div>
    );
  }

  if (error || !request) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <ErrorState message={error || "Request not found"} onRetry={loadDetail} />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 space-y-6">
      
      {/* Back link */}
      <button
        onClick={() => navigate('/donor/requests')}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to All Requests</span>
      </button>

      {/* Main Request Header */}
      <Card className="p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm font-bold text-slate-700 bg-slate-100 px-3 py-1 rounded-lg">
                Blood Request #{request.request_code}
              </span>
              <Badge variant={request.urgency === 'CRITICAL' ? 'crimson' : request.urgency === 'HIGH' ? 'rose' : 'neutral'}>
                {request.urgency} Urgency
              </Badge>
            </div>
            <h1 className="text-2xl font-black text-slate-900 mt-2">
              Requirement for {request.blood_group}{request.rh_factor} Blood
            </h1>
            <div className="text-xs text-slate-500 mt-1 flex items-center gap-2">
              <Building2 className="w-3.5 h-3.5" />
              <span>{request.hospital_name} &bull; {request.department}</span>
            </div>
          </div>

          <div className="flex flex-col items-start sm:items-end">
            <div className="text-3xl font-black text-rose-600 font-mono">
              {request.units_required} {request.units_required === 1 ? 'Unit' : 'Units'}
            </div>
            <span className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider">
              Required Volume
            </span>
          </div>
        </div>

        {/* Timeline Progression */}
        <div className="py-2">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
            Coordination Stage
          </div>
          <StatusTimeline currentStatus={request.status} />
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
            <div className="text-xs text-slate-400 font-semibold uppercase">Healthcare Facility</div>
            <div className="text-sm font-bold text-slate-900">{request.hospital_name}</div>
            <div className="text-xs text-slate-600 flex items-center gap-1 mt-1">
              <MapPin className="w-3 h-3 text-slate-400" />
              <span>{request.area}, {request.city}</span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
            <div className="text-xs text-slate-400 font-semibold uppercase">Required By Deadline</div>
            <div className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-rose-500" />
              <span>{request.required_by}</span>
            </div>
            <div className="text-xs text-slate-500 mt-1">
              Please coordinate in advance of the scheduled clinical procedure.
            </div>
          </div>
        </div>

        {request.notes && (
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-700">
            <span className="font-bold text-slate-900">Clinical Department Notes:</span> {request.notes}
          </div>
        )}

        {/* Response Notification Message */}
        {responseSuccessMsg && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{responseSuccessMsg}</span>
          </div>
        )}

        {/* Donor Action Area */}
        <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <div className="text-xs font-bold text-slate-800">Your Response Status</div>
            <div className="text-xs text-slate-500 mt-0.5">
              {request.my_response === 'INTERESTED'
                ? "You expressed willingness to assist with this blood need."
                : request.my_response === 'DECLINED'
                ? "You declined this blood donation request."
                : "Have not responded yet."}
            </div>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            {request.my_response ? (
              <div className="flex items-center gap-2">
                <Badge variant={request.my_response === 'INTERESTED' ? 'emerald' : 'neutral'} size="md">
                  {request.my_response === 'INTERESTED' ? 'Willingness Expressed' : 'Declined'}
                </Badge>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleRespond(request.my_response === 'INTERESTED' ? 'DECLINED' : 'INTERESTED')}
                  disabled={responding}
                  className="text-xs text-slate-500"
                >
                  Change Response
                </Button>
              </div>
            ) : (
              <>
                <Button
                  variant="outline"
                  size="md"
                  onClick={() => handleRespond('DECLINED')}
                  disabled={responding}
                  className="flex-1 sm:flex-initial"
                >
                  Decline
                </Button>
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => handleRespond('INTERESTED')}
                  loading={responding}
                  icon={CheckCircle2}
                  className="flex-1 sm:flex-initial"
                >
                  I'm Interested
                </Button>
              </>
            )}
          </div>
        </div>

        {/* Contact Consent Workflow if Hospital Requested */}
        {request.contact_status && (
          <div className="p-4 rounded-2xl bg-rose-50/70 border border-rose-200 mt-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <PhoneCall className="w-4 h-4 text-rose-600" />
                <span className="text-xs font-bold text-slate-900">Hospital Contact Request</span>
              </div>
              <Badge variant={request.contact_status === 'APPROVED' ? 'emerald' : request.contact_status === 'REQUESTED' ? 'amber' : 'neutral'}>
                {request.contact_status}
              </Badge>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              {request.contact_status === 'APPROVED'
                ? "You have consented to share your phone number with this hospital. Their transfusion team may contact you to arrange timing."
                : request.contact_status === 'REQUESTED'
                ? "The hospital has formally requested to contact you. If you allow contact, your phone number will be shared securely with them."
                : "You declined to share your phone number with this hospital."}
            </p>

            {request.contact_status === 'REQUESTED' && (
              <div className="flex items-center gap-2 pt-1">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleContactDecision('DECLINED')}
                >
                  Decline Contact
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => handleContactDecision('APPROVED')}
                  icon={PhoneCall}
                >
                  Allow Contact
                </Button>
              </div>
            )}
          </div>
        )}

      </Card>

      {/* Safety Notice */}
      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-500 flex items-start gap-2.5">
        <ShieldCheck className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          {CLINICAL_DISCLAIMER} No medical patient identifying details are exposed on this platform.
        </p>
      </div>

    </div>
  );
}
