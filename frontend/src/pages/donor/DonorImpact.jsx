import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';
import Card from '../../components/common/Card';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import { Award, Heart, Sparkles, ShieldCheck, Users } from 'lucide-react';

export default function DonorImpact() {
  const { t, tStatus } = useLanguage();
  const [impact, setImpact] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const data = await api.getDonorImpact();
        setImpact(data);
      } catch (err) {
        console.error("Failed to load impact:", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-6 space-y-4">
        <LoadingSkeleton count={3} />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 space-y-8">
      <div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">
          {t('donor.impactTitle')}
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          {t('donor.impactSub')}
        </p>
      </div>

      {/* Hero Badge Card */}
      <Card className="p-8 bg-gradient-to-r from-rose-500 to-red-700 text-white shadow-xl shadow-rose-900/20 border-none">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6 text-center sm:text-start">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-white text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              {t('donor.communityStatus')}
            </span>
            <h2 className="text-3xl font-black">{impact?.badge || tStatus('DONOR')}</h2>
            <p className="text-xs sm:text-sm text-rose-100 max-w-md">
              {t('donor.impactThanks')}
            </p>
          </div>

          <div className="w-28 h-28 rounded-3xl bg-white/10 border-2 border-white/30 flex flex-col items-center justify-center p-3">
            <span className="text-4xl font-black font-mono">{impact?.participation_score ?? 0}</span>
            <span className="text-[10px] uppercase font-bold text-rose-100 tracking-wider">{t('donor.score')}</span>
          </div>
        </div>
      </Card>

      {/* Metrics Breakdown */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <Card className="p-6 text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
            <Heart className="w-6 h-6" />
          </div>
          <div className="text-3xl font-black text-slate-900">
            {impact?.requests_responded_to ?? 0}
          </div>
          <div className="text-xs font-bold text-slate-700 uppercase tracking-wider">
            {t('donor.requestsResponded')}
          </div>
          <p className="text-[11px] text-slate-500">
            {t('donor.responsesSub')}
          </p>
        </Card>

        <Card className="p-6 text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
            <Award className="w-6 h-6" />
          </div>
          <div className="text-3xl font-black text-slate-900">
            {impact?.donation_records ?? 0}
          </div>
          <div className="text-xs font-bold text-slate-700 uppercase tracking-wider">
            {t('donor.donationRecords')}
          </div>
          <p className="text-[11px] text-slate-500">
            {t('donor.recordsSub')}
          </p>
        </Card>

        <Card className="p-6 text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center mx-auto">
            <Users className="w-6 h-6" />
          </div>
          <div className="text-3xl font-black text-slate-900">
            {impact?.approved_coordinations ?? 0}
          </div>
          <div className="text-xs font-bold text-slate-700 uppercase tracking-wider">
            {tStatus('APPROVED')}
          </div>
          <p className="text-[11px] text-slate-500">
            {t('donor.coordinationsSub')}
          </p>
        </Card>
      </div>

      {/* Ethical Transparency Disclaimer */}
      <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-500 flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-slate-400 flex-shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-semibold text-slate-700">{t('donor.metricTransparency')}</p>
          <p className="leading-relaxed">
            {t('donor.metricTransparencyFallback')} {t('footer.clinicalDisclaimer')}
          </p>
        </div>
      </div>

    </div>
  );
}
