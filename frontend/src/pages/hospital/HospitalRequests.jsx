import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Select from '../../components/common/Select';
import Input from '../../components/common/Input';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import { PlusCircle, Search, Filter, RefreshCw, Users, Sparkles, Clock, Droplet } from 'lucide-react';

export default function HospitalRequests() {
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const fetchRequests = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.getHospitalRequests(statusFilter);
      setRequests(data || []);
    } catch (err) {
      console.error("Failed to load requests:", err);
      setError(err.message || "Failed to load requests");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [statusFilter]);

  const filtered = requests.filter((r) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      r.request_code.toLowerCase().includes(q) ||
      `${r.blood_group}${r.rh_factor}`.toLowerCase().includes(q) ||
      r.department.toLowerCase().includes(q) ||
      r.contact_person.toLowerCase().includes(q)
    );
  });

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Facility Blood Requests
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Manage your facility's posted requirements and monitor donor coordination
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={fetchRequests}
            icon={RefreshCw}
          >
            Refresh
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={() => navigate('/hospital/requests/new')}
            icon={PlusCircle}
          >
            New Request
          </Button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row items-center gap-4">
        <div className="w-full md:flex-1">
          <Input
            placeholder="Search by request code, blood group, or department..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            icon={Search}
          />
        </div>

        <div className="w-full md:w-56">
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={[
              { value: '', label: 'All Statuses' },
              { value: 'OPEN', label: 'Open' },
              { value: 'MATCHING', label: 'Matching' },
              { value: 'RESPONSES_RECEIVED', label: 'Responses Received' },
              { value: 'COORDINATING', label: 'Coordinating' },
              { value: 'FULFILLED', label: 'Fulfilled / Closed' },
            ]}
          />
        </div>
      </div>

      {/* Requests Grid */}
      {loading ? (
        <LoadingSkeleton count={4} />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchRequests} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No Requests Found"
          message="No blood coordination requests match your current filters. Post a new request to start matching."
          actionText="Create Blood Request"
          onAction={() => navigate('/hospital/requests/new')}
          icon={Droplet}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((r) => (
            <Card key={r.id} className="p-6 border border-slate-200 hover:border-slate-300 transition-all flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <span className="font-mono text-xs font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-lg">
                    #{r.request_code}
                  </span>
                  <Badge variant={r.urgency === 'CRITICAL' ? 'crimson' : r.urgency === 'HIGH' ? 'rose' : 'neutral'}>
                    {r.urgency}
                  </Badge>
                </div>

                <div className="py-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600 font-extrabold text-xl font-mono">
                      {r.blood_group}{r.rh_factor}
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-900">{r.units_required} Units Required</div>
                      <div className="text-xs text-slate-500">{r.department} &bull; Required: {r.required_by}</div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-xs text-slate-600 py-1">
                  <span className="flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-blue-500" />
                    <strong>{r.potential_matches_count ?? 0}</strong> Matches
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-emerald-500" />
                    <strong>{r.interested_count ?? 0}</strong> Willing
                  </span>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <Badge variant="blue" size="sm">
                  {r.status.replace(/_/g, ' ')}
                </Badge>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate(`/hospital/requests/${r.id}`)}
                >
                  View Details
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

    </div>
  );
}
