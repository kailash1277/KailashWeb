import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import { Activity, ShieldCheck, CheckCircle2, AlertTriangle } from 'lucide-react';

export default function DonorAvailability() {
  const [isAvailable, setIsAvailable] = useState(true);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const data = await api.getDonorAvailability();
        setIsAvailable(data.is_available);
        setMessage(data.message);
      } catch (err) {
        console.error("Failed to load availability:", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handleToggle = async () => {
    try {
      setUpdating(true);
      const newStatus = !isAvailable;
      const res = await api.updateDonorAvailability(newStatus);
      setIsAvailable(res.is_available);
      setMessage(res.message);
    } catch (err) {
      alert(err.message || 'Failed to update availability');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto p-6 space-y-4">
        <LoadingSkeleton count={2} />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto p-4 sm:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">
          Donor Availability Control
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Control whether you are currently ready to receive blood donation requests
        </p>
      </div>

      {/* Large Status Card */}
      <Card className="p-8 border-2 border-slate-200/90 shadow-md">
        <div className="space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-rose-600" />
              <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Current Status
              </span>
            </div>
            <Badge variant={isAvailable ? 'emerald' : 'neutral'} size="md">
              {isAvailable ? 'AVAILABLE' : 'UNAVAILABLE'}
            </Badge>
          </div>

          <div className="text-center py-6 space-y-3">
            <div className={`w-20 h-20 rounded-3xl mx-auto flex items-center justify-center transition-all ${
              isAvailable ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' : 'bg-slate-100 text-slate-500 border border-slate-200'
            }`}>
              <Activity className="w-10 h-10" />
            </div>

            <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
              {isAvailable ? "You are marked AVAILABLE" : "You are marked UNAVAILABLE"}
            </h2>

            <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
              {message}
            </p>
          </div>

          {/* Toggle Action */}
          <div className="flex justify-center pt-2">
            <Button
              variant={isAvailable ? 'outline' : 'primary'}
              size="lg"
              onClick={handleToggle}
              loading={updating}
            >
              {isAvailable ? 'Pause Availability (Mark Unavailable)' : 'Activate Availability (Mark Available)'}
            </Button>
          </div>
        </div>
      </Card>

      {/* Guidance Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card className="p-5 space-y-2 bg-emerald-50/40 border-emerald-100">
          <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>When to stay AVAILABLE</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            When you feel in good health, are between 18 and 65 years old, meet standard weight guidelines, and have not donated whole blood in the last 90 days.
          </p>
        </Card>

        <Card className="p-5 space-y-2 bg-slate-50 border-slate-200">
          <div className="flex items-center gap-2 text-slate-800 font-bold text-sm">
            <AlertTriangle className="w-4 h-4 text-slate-500" />
            <span>When to switch to UNAVAILABLE</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            If you have a fever, are currently taking antibiotics, traveled recently to restricted areas, received a tattoo recently, or are traveling out of town.
          </p>
        </Card>
      </div>

    </div>
  );
}
