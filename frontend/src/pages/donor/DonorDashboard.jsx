import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import RequestCard from '../../components/requests/RequestCard';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import {
  Activity,
  Heart,
  Droplet,
  Clock,
  Sparkles,
  PhoneCall,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  PlusCircle
} from 'lucide-react';
import { CLINICAL_DISCLAIMER } from '../../utils/constants';

export default function DonorDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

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
      setError(err.message || "Failed to load dashboard data");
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
      alert(err.message || "Failed to update availability");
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
      // Reload impact stats
      const newImpact = await api.getDonorImpact();
      setImpact(newImpact);
    } catch (err) {
      alert(err.message || "Failed to submit response");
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
      alert(err.message || "Failed to record contact decision");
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
            Welcome back, {profile?.full_name || 'Donor'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Service Zone: <strong>{profile?.area}, {profile?.city}</strong> &bull; Blood Group: <strong>{profile?.blood_group}{profile?.rh_factor}</strong>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/donor/history')}
            icon={Clock}
          >
            Donation History
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => navigate('/donor/requests')}
            icon={Droplet}
          >
            Browse Requests
          </Button>
        </div>
      </div>

      {/* SECTION 19: LARGE DONOR AVAILABILITY STATUS CARD */}
      <Card className="border-2 border-slate-200/80 p-6 sm:p-8 relative overflow-hidden bg-gradient-to-r from-white to-slate-50">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-xl">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Donor Availability Status
              </span>
              <Badge variant={profile?.is_available ? 'emerald' : 'neutral'} size="sm">
                {profile?.is_available ? 'AVAILABLE' : 'UNAVAILABLE'}
              </Badge>
            </div>
            <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              {profile?.is_available
                ? "You may receive relevant blood donation requests."
                : "You won't receive new donation coordination requests while unavailable."}
            </h3>
            <p className="text-xs sm:text-sm text-slate-500">
              {profile?.is_available
                ? "Your profile is active in AI matching for healthcare facilities in Chennai. Toggle off anytime you feel unwell, travel, or are unable to donate."
                : "Your status is currently set to paused. Local hospitals will not match or contact you until you toggle back to available."}
            </p>
          </div>

          {/* Large Toggle Switch */}
          <div className="flex flex-col items-center sm:items-end flex-shrink-0">
            <button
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
            <span className="text-[11px] font-bold text-slate-500 mt-1.5">
              Click to {profile?.is_available ? 'Pause' : 'Activate'}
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
              Pending Contact Requests ({pendingContactRequests.length})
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
                      <Badge variant="crimson" size="sm">{cr.urgency}</Badge>
                      <Badge variant="rose" size="sm">{cr.blood_group}</Badge>
                    </div>
                    <div className="text-sm font-bold text-slate-900 pt-0.5">
                      {cr.hospital_name} has requested to contact you
                    </div>
                    <p className="text-xs text-slate-600">
                      If you allow contact, your phone number will be shared securely with this facility's transfusion team.
                    </p>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleContactDecision(cr.id, 'DECLINED')}
                    >
                      Decline
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => handleContactDecision(cr.id, 'APPROVED')}
                      icon={PhoneCall}
                    >
                      Allow Contact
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
              Requests Responded To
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
              Donation Records On File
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
              Community Participation Score
            </div>
          </div>
        </Card>
      </div>

      {/* ACTIVE BLOOD REQUESTS FEED */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Active Blood Coordination Requests
            </h2>
            <p className="text-xs text-slate-500">
              Filtered for theoretical compatibility with your blood group ({profile?.blood_group}{profile?.rh_factor})
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/donor/requests')}
            icon={ArrowRight}
          >
            View All
          </Button>
        </div>

        {requests.length === 0 ? (
          <EmptyState
            title="No Active Requests Matching Your Profile"
            message="There are currently no urgent blood requests in your service area. We will notify you when a healthcare facility requires your blood group."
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
          <strong>Community Participation Note:</strong> {CLINICAL_DISCLAIMER}
        </p>
      </div>

    </div>
  );
}
