import React, { useState } from 'react';
import Card from '../common/Card';
import Badge from '../common/Badge';
import Button from '../common/Button';
import { Sparkles, CheckCircle2, Phone, ShieldCheck, ChevronDown, ChevronUp, Lock } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export default function AIMatchCard({ match, onRequestContact, contacting = false }) {
  const [showFactors, setShowFactors] = useState(false);
  const { t, tStatus } = useLanguage();

  const getScoreColor = (score) => {
    if (score >= 90) return 'text-emerald-700 bg-emerald-50 border-emerald-200';
    if (score >= 75) return 'text-blue-700 bg-blue-50 border-blue-200';
    return 'text-amber-700 bg-amber-50 border-amber-200';
  };

  return (
    <Card className="border border-slate-200 hover:border-slate-300 transition-all shadow-xs">
      {/* Top Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-slate-100">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
              {match.donor_code}
            </span>
            <Badge variant="crimson">
              {t('donor.bloodGroup')} {match.blood_group}
            </Badge>
            <Badge variant="emerald">
              {match.is_available ? tStatus('AVAILABLE') : tStatus('UNAVAILABLE')}
            </Badge>
          </div>
          <div className="text-sm font-semibold text-slate-800 mt-1.5">
            {match.full_name} &bull; <span className="text-slate-500 font-normal">{match.area}, {match.city}</span>
          </div>
        </div>

        {/* Coordination Score Display */}
        <div className="flex flex-col items-end">
          <div className={`px-3 py-1 rounded-xl border font-bold text-sm flex items-center gap-1.5 ${getScoreColor(match.coordination_score)}`}>
            <Sparkles className="w-3.5 h-3.5 text-current" />
            <span>{t('hospital.coordinationScore', { score: match.coordination_score })}</span>
          </div>
          <span className="text-[10px] text-slate-400 mt-0.5 uppercase tracking-wider font-semibold">
            {t('hospital.aiSuggestion')}
          </span>
        </div>
      </div>

      {/* Body: Match Factors Breakdown */}
      <div className="py-3">
        <button
          type="button"
          onClick={() => setShowFactors(!showFactors)}
          className="w-full flex items-center justify-between text-xs font-semibold text-slate-600 hover:text-slate-900 py-1 cursor-pointer"
        >
          <span className="flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-rose-500" />
            <span>{t('hospital.whyThisMatch', { count: match.match_factors?.length || 0 })}</span>
          </span>
          {showFactors ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
        </button>

        {showFactors && (
          <div className="mt-2.5 p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1.5 animate-in fade-in duration-150">
            {match.match_factors?.map((factor, idx) => (
              <div key={idx} className="flex items-start gap-2 text-xs text-slate-700">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0 mt-0.5" />
                <span>{factor}</span>
              </div>
            ))}
            {match.last_donation_date && (
              <div className="text-[11px] text-slate-500 pt-1 border-t border-slate-200/60 mt-2">
                {t('hospital.lastRecordedDonation')} <strong>{match.last_donation_date}</strong>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Contact Section with Consent Privacy */}
      <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-slate-500 flex items-center gap-1.5">
          {match.contact_status === 'APPROVED' ? (
            <div className="flex items-center gap-2 text-emerald-700 font-semibold bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200">
              <Phone className="w-3.5 h-3.5" />
              <span>{t('hospital.contactConsented')} <strong dir="ltr">{match.contact_phone}</strong></span>
            </div>
          ) : match.contact_status === 'REQUESTED' ? (
            <div className="flex items-center gap-1.5 text-amber-700 font-medium bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200">
              <Lock className="w-3 h-3" />
              <span>{t('hospital.contactAuthRequested')}</span>
            </div>
          ) : match.contact_status === 'DECLINED' ? (
            <div className="text-slate-500 bg-slate-100 px-2.5 py-1 rounded-lg">
              {t('hospital.donorDeclinedContact')}
            </div>
          ) : (
            <div className="flex items-center gap-1 text-slate-400">
              <Lock className="w-3 h-3" />
              <span>{t('hospital.phoneProtectedPrivacy')}</span>
            </div>
          )}
        </div>

        {/* Request Contact CTA */}
        {!match.contact_status && (
          <Button
            variant="primary"
            size="sm"
            onClick={() => onRequestContact(match.donor_id)}
            loading={contacting}
            icon={Phone}
          >
            {t('hospital.requestContact')}
          </Button>
        )}
      </div>

      {/* Mandatory Clinical Disclaimer Footer */}
      <div className="mt-3 pt-2 border-t border-dashed border-slate-100 text-[10px] text-slate-400 flex items-center gap-1.5">
        <ShieldCheck className="w-3 h-3 text-slate-400 flex-shrink-0" />
        <span>{t('footer.clinicalDisclaimer')}</span>
      </div>
    </Card>
  );
}
