import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import { Users, RefreshCw, MapPin, Calendar, Heart } from 'lucide-react';

export default function AdminDonors() {
  const [donors, setDonors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDonors = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.getAdminDonors();
      setDonors(data || []);
    } catch (err) {
      console.error("Failed to load donors:", err);
      setError(err.message || "Failed to load donors directory");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDonors();
  }, []);

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Registered Voluntary Donors Directory
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Community registry with anonymized profile tracking and availability state
          </p>
        </div>

        <Button variant="outline" size="sm" onClick={fetchDonors} icon={RefreshCw}>
          Refresh
        </Button>
      </div>

      {loading ? (
        <LoadingSkeleton count={3} type="table" />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchDonors} />
      ) : donors.length === 0 ? (
        <EmptyState
          title="No Registered Donors"
          message="No donors currently registered in database."
          icon={Users}
        />
      ) : (
        <Card className="p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200/80 text-slate-500 uppercase tracking-wider font-bold">
                <tr>
                  <th className="px-6 py-4">Donor ID</th>
                  <th className="px-6 py-4">Name</th>
                  <th className="px-6 py-4">Blood Group</th>
                  <th className="px-6 py-4">Service Area</th>
                  <th className="px-6 py-4">Availability</th>
                  <th className="px-6 py-4">Last Donation</th>
                  <th className="px-6 py-4">Account Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {donors.map((d) => (
                  <tr key={d.id} className="hover:bg-slate-50/60">
                    <td className="px-6 py-3.5 font-mono font-bold text-slate-700">DONOR-{d.id.toString().padStart(4, '0')}</td>
                    <td className="px-6 py-3.5 font-semibold text-slate-900">{d.full_name}</td>
                    <td className="px-6 py-3.5">
                      <span className="font-bold text-rose-600 font-mono bg-rose-50 px-2 py-0.5 rounded border border-rose-100">
                        {d.blood_group}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-slate-600">{d.area}, {d.city}</td>
                    <td className="px-6 py-3.5">
                      <Badge variant={d.is_available ? 'emerald' : 'neutral'} size="sm">
                        {d.is_available ? 'Available' : 'Unavailable'}
                      </Badge>
                    </td>
                    <td className="px-6 py-3.5 text-slate-500 font-mono">{d.last_donation_date || 'N/A (First Time)'}</td>
                    <td className="px-6 py-3.5">
                      <Badge variant={d.is_active ? 'blue' : 'neutral'} size="sm">
                        {d.is_active ? 'Active' : 'Deactivated'}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
