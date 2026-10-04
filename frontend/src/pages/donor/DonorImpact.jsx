import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import { Award, Heart, Sparkles, CheckCircle2, ShieldCheck, Users } from 'lucide-react';

export default function DonorImpact() {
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
          Community Participation & Impact
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Your voluntary engagement in the local healthcare network
        </p>
      </div>

      {/* Hero Badge Card */}
      <Card className="p-8 bg-gradient-to-r from-rose-500 to-red-700 text-white shadow-xl shadow-rose-900/20 border-none">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6 text-center sm:text-left">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-white text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              Community Status
            </span>
            <h2 className="text-3xl font-black">{impact?.badge || 'Active Donor'}</h2>
            <p className="text-xs sm:text-sm text-rose-100 max-w-md">
              Thank you for contributing to your local neighborhood blood security through consistent responsiveness and willingness.
            </p>
          </div>

          <div className="w-28 h-28 rounded-3xl bg-white/10 border-2 border-white/30 flex flex-col items-center justify-center p-3">
            <span className="text-4xl font-black font-mono">{impact?.participation_score ?? 0}</span>
            <span className="text-[10px] uppercase font-bold text-rose-100 tracking-wider">Score</span>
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
            Requests Responded To
          </div>
          <p className="text-[11px] text-slate-500">
            Timely responses to hospital blood requests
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
            Donation Records
          </div>
          <p className="text-[11px] text-slate-500">
            Completed whole blood donations on record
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
            Approved Coordinations
          </div>
          <p className="text-[11px] text-slate-500">
            Direct facility contact authorizations
          </p>
        </Card>
      </div>

      {/* Ethical Transparency Disclaimer */}
      <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-500 flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-slate-400 flex-shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-semibold text-slate-700">Participation Metric Transparency</p>
          <p className="leading-relaxed">
            {impact?.disclaimer || "Participation score reflects community responsiveness and voluntary engagement."} To preserve medical integrity, OORUM BLOOD does not claim an individual blood unit saved a specific patient's life, as clinical transfusion efficacy involves multiple patient therapies and clinical parameters.
          </p>
        </div>
      </div>

    </div>
  );
}
