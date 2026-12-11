import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import EmptyState from '../../components/common/EmptyState';
import ErrorState from '../../components/common/ErrorState';
import { FileText, RefreshCw, Clock, ShieldCheck } from 'lucide-react';

export default function AdminAudit() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.getAdminAuditLogs();
      setLogs(data || []);
    } catch (err) {
      console.error("Failed to load audit logs:", err);
      setError(err.message || "Failed to load audit logs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Security & Regulatory Audit Trail
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Immutable log of critical system operations, verifications, and contact releases
          </p>
        </div>

        <Button variant="outline" size="sm" onClick={fetchLogs} icon={RefreshCw}>
          Refresh Logs
        </Button>
      </div>

      {loading ? (
        <LoadingSkeleton count={4} type="table" />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchLogs} />
      ) : logs.length === 0 ? (
        <EmptyState
          title="No Audit Logs"
          message="No recorded system audit entries found."
          icon={FileText}
        />
      ) : (
        <Card className="p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-50 border-b border-slate-200/80 text-slate-500 uppercase tracking-wider font-bold">
                <tr>
                  <th className="px-5 py-3.5">Timestamp</th>
                  <th className="px-5 py-3.5">Action</th>
                  <th className="px-5 py-3.5">Entity</th>
                  <th className="px-5 py-3.5">Entity ID</th>
                  <th className="px-5 py-3.5">Initiator Email</th>
                  <th className="px-5 py-3.5">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {logs.map((l) => (
                  <tr key={l.id} className="hover:bg-slate-50/60 font-sans">
                    <td className="px-5 py-3 text-slate-500 text-[11px] whitespace-nowrap">
                      {new Date(l.timestamp).toLocaleString()}
                    </td>
                    <td className="px-5 py-3">
                      <Badge variant="neutral" size="sm">
                        {l.action}
                      </Badge>
                    </td>
                    <td className="px-5 py-3 text-slate-700 font-semibold">{l.entity_type}</td>
                    <td className="px-5 py-3 font-mono text-slate-500">{l.entity_id || '—'}</td>
                    <td className="px-5 py-3 text-slate-600">{l.user_email || 'System'}</td>
                    <td className="px-5 py-3 text-slate-600 text-xs max-w-xs truncate" title={l.details}>
                      {l.details || '—'}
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
