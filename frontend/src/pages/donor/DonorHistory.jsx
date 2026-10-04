import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import EmptyState from '../../components/common/EmptyState';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import { Clock, Droplet, Building2, Calendar, ShieldCheck } from 'lucide-react';

export default function DonorHistory() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const data = await api.getDonorHistory();
        setHistory(data || []);
      } catch (err) {
        console.error("Failed to load donation history:", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-6 space-y-4">
        <LoadingSkeleton count={3} type="table" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">
          Blood Donation History
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Verified historical donation logs and interval compliance records
        </p>
      </div>

      {history.length === 0 ? (
        <EmptyState
          title="No Donation Records On File"
          message="You have no recorded completed donations yet. When you complete a donation at a verified healthcare facility, it will be catalogued here."
          icon={Clock}
        />
      ) : (
        <Card className="overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200/80 text-xs font-bold text-slate-500 uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4">Donation Date</th>
                  <th className="px-6 py-4">Healthcare Facility</th>
                  <th className="px-6 py-4">Blood Group</th>
                  <th className="px-6 py-4">Units</th>
                  <th className="px-6 py-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {history.map((record) => (
                  <tr key={record.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-900 flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-slate-400" />
                      <span>{record.donation_date}</span>
                    </td>
                    <td className="px-6 py-4 text-slate-700">
                      <div className="font-semibold text-slate-900">{record.facility_name}</div>
                      <div className="text-[11px] text-slate-400">Verified Center</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-bold text-rose-600 font-mono bg-rose-50 px-2 py-0.5 rounded-md border border-rose-100">
                        {record.blood_group}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-mono text-slate-800 font-semibold">
                      {record.units} Unit
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant="emerald" size="sm">
                        {record.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-500 flex items-start gap-2.5">
        <ShieldCheck className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          Statutory medical rules recommend a minimum interval of 90 days between whole blood donations to ensure adequate hemoglobin and iron replenishment.
        </p>
      </div>

    </div>
  );
}
