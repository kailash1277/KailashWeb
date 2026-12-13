import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';
import Badge from '../../components/common/Badge';
import AIMatchCard from '../../components/matching/AIMatchCard';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import EmptyState from '../../components/common/EmptyState';
import { Sparkles, Users } from 'lucide-react';

export default function HospitalMatches() {
  const { t, tStatus, tMessage } = useLanguage();
  const [requests, setRequests] = useState([]);
  const [selectedReqId, setSelectedReqId] = useState('');
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [matchesLoading, setMatchesLoading] = useState(false);
  const [contactingDonorId, setContactingDonorId] = useState(null);

  useEffect(() => {
    async function loadRequests() {
      try {
        setLoading(true);
        const data = await api.getHospitalRequests();
        const active = (data || []).filter(r => r.status !== 'FULFILLED' && r.status !== 'CANCELLED');
        setRequests(active);
        if (active.length > 0) {
          setSelectedReqId(active[0].id.toString());
        }
      } catch (err) {
        console.error("Failed to load requests:", err);
      } finally {
        setLoading(false);
      }
    }
    loadRequests();
  }, []);

  useEffect(() => {
    async function loadMatches() {
      if (!selectedReqId) {
        setMatches([]);
        return;
      }
      try {
        setMatchesLoading(true);
        const data = await api.getHospitalMatches(selectedReqId);
        setMatches(data || []);
      } catch (err) {
        console.error("Failed to load matches:", err);
      } finally {
        setMatchesLoading(false);
      }
    }
    loadMatches();
  }, [selectedReqId]);

  const handleRequestContact = async (donorId) => {
    try {
      setContactingDonorId(donorId);
      await api.requestDonorContact(selectedReqId, donorId);
      const updated = await api.getHospitalMatches(selectedReqId);
      setMatches(updated || []);
    } catch (err) {
      alert(tMessage(err.message) || t('validation.requestLoadFailed'));
    } finally {
      setContactingDonorId(null);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto p-6 space-y-4">
        <LoadingSkeleton count={3} />
      </div>
    );
  }

  const selectedRequestObj = requests.find(r => r.id.toString() === selectedReqId);

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-rose-600" />
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              {t('hospital.matchesTitle')}
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            {t('hospital.matchesSub')}
          </p>
        </div>

        {requests.length > 0 && (
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-slate-600">{t('hospital.activeRequestLabel')}</span>
            <select
              value={selectedReqId}
              onChange={(e) => setSelectedReqId(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-rose-500/20"
            >
              {requests.map(r => (
                <option key={r.id} value={r.id}>
                  #{r.request_code} &bull; {r.blood_group}{r.rh_factor} ({r.units_required}u) &bull; {tStatus(r.urgency)}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {requests.length === 0 ? (
        <EmptyState
          title={t('hospital.noActiveMatchesTitle')}
          message={t('hospital.noActiveMatchesSub')}
          icon={Sparkles}
        />
      ) : matchesLoading ? (
        <LoadingSkeleton count={4} />
      ) : matches.length === 0 ? (
        <EmptyState
          title={t('hospital.noMatchesFoundTitle')}
          message={t('hospital.noMatchesFoundSub')}
          icon={Users}
        />
      ) : (
        <div className="space-y-4">
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-900">{t('hospital.matchingFor')}</span>
              <Badge variant="crimson">{selectedRequestObj?.blood_group}{selectedRequestObj?.rh_factor}</Badge>
              <span>{selectedRequestObj?.units_required} {t('hospital.unitsRequired')}</span>
              <span className="text-slate-400">({tStatus(selectedRequestObj?.urgency)})</span>
            </div>
            <span className="text-slate-500 font-medium">
              {t('hospital.foundCandidates', { count: matches.length })}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {matches.map((m) => (
              <AIMatchCard
                key={m.donor_id}
                match={m}
                onRequestContact={handleRequestContact}
                contacting={contactingDonorId === m.donor_id}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
