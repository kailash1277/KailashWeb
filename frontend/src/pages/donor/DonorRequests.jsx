import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import RequestCard from '../../components/requests/RequestCard';
import Select from '../../components/common/Select';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import { Filter, Search, RefreshCw, Droplet } from 'lucide-react';
import { BLOOD_GROUPS, URGENCY_LEVELS } from '../../utils/constants';

export default function DonorRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [urgencyFilter, setUrgencyFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [compatibleOnly, setCompatibleOnly] = useState(true);
  const [respondingId, setRespondingId] = useState(null);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      setError(null);
      let query = `?compatible_only=${compatibleOnly}`;
      if (urgencyFilter) query += `&urgency=${urgencyFilter}`;
      const data = await api.getDonorRequests(query);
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
  }, [urgencyFilter, compatibleOnly]);

  const handleRespond = async (requestId, status) => {
    try {
      setRespondingId(requestId);
      await api.respondToRequest(requestId, status);
      setRequests(prev =>
        prev.map(r => r.id === requestId ? { ...r, my_response: status } : r)
      );
    } catch (err) {
      alert(err.message || "Failed to submit response");
    } finally {
      setRespondingId(null);
    }
  };

  const filtered = requests.filter((r) => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      r.request_code.toLowerCase().includes(query) ||
      r.hospital_name.toLowerCase().includes(query) ||
      r.area.toLowerCase().includes(query) ||
      r.city.toLowerCase().includes(query) ||
      `${r.blood_group}${r.rh_factor}`.toLowerCase().includes(query)
    );
  });

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Blood Donation Coordination Requests
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Review real-time needs submitted by verified healthcare facilities
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={fetchRequests}
          icon={RefreshCw}
        >
          Refresh
        </Button>
      </div>

      {/* Filter Bar */}
      <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row items-center gap-4">
        <div className="w-full md:flex-1">
          <Input
            placeholder="Search by facility, area, or request code..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            icon={Search}
          />
        </div>

        <div className="w-full md:w-48">
          <Select
            value={urgencyFilter}
            onChange={(e) => setUrgencyFilter(e.target.value)}
            options={[
              { value: '', label: 'All Urgencies' },
              { value: 'CRITICAL', label: 'Critical Only' },
              { value: 'HIGH', label: 'High Urgency' },
              { value: 'NORMAL', label: 'Normal' },
            ]}
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto flex-shrink-0">
          <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700 bg-slate-50 px-3 py-2.5 rounded-xl border border-slate-200">
            <input
              type="checkbox"
              checked={compatibleOnly}
              onChange={(e) => setCompatibleOnly(e.target.checked)}
              className="rounded text-rose-600 focus:ring-rose-500 border-slate-300"
            />
            <span>Compatible Blood Only</span>
          </label>
        </div>
      </div>

      {/* Requests Grid */}
      {loading ? (
        <LoadingSkeleton count={4} />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchRequests} />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No Matching Requests Found"
          message="There are no blood coordination requests matching your filter criteria right now. Check back soon or widen your filters."
          icon={Droplet}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((req) => (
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
  );
}
