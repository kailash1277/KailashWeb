import React from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Card from '../../components/common/Card';
import AIMatchPreview from '../../components/matching/AIMatchPreview';
import {
  Users,
  Building2,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  Heart,
  PhoneCall,
  Activity,
  ArrowRight
} from 'lucide-react';
import { CLINICAL_DISCLAIMER } from '../../utils/constants';

export default function HowItWorksPage() {
  const navigate = useNavigate();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <Badge variant="rose">Transparent &bull; Ethical &bull; Clinical Safety</Badge>
        <h1 className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tight">
          How OORUM BLOOD Works
        </h1>
        <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
          Bridging community willingness with critical healthcare requirements through responsible AI-assisted matching.
        </p>
      </div>

      {/* Deep Dive Steps */}
      <div className="space-y-8">
        {/* Step 1 */}
        <div className="bg-white rounded-3xl p-8 border border-slate-200/80 shadow-xs grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-2 flex items-center justify-center">
            <span className="w-16 h-16 rounded-3xl bg-rose-50 text-rose-600 font-mono font-black text-3xl flex items-center justify-center border border-rose-100">
              01
            </span>
          </div>
          <div className="md:col-span-7 space-y-2">
            <h3 className="text-xl font-bold text-slate-900">Voluntary Registration & Consent</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Donors register voluntarily with their ABO and Rh factor information. During registration, donors explicitly authorize coordination notifications while acknowledging that registration does not constitute medical eligibility. Healthcare facilities submit official license credentials which undergo administrative review before full coordination rights are granted.
            </p>
          </div>
          <div className="md:col-span-3 flex justify-start md:justify-end">
            <Button variant="outline" size="sm" onClick={() => navigate('/register/donor')}>
              Register Donor
            </Button>
          </div>
        </div>

        {/* Step 2 */}
        <div className="bg-white rounded-3xl p-8 border border-slate-200/80 shadow-xs grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-2 flex items-center justify-center">
            <span className="w-16 h-16 rounded-3xl bg-blue-50 text-blue-600 font-mono font-black text-3xl flex items-center justify-center border border-blue-100">
              02
            </span>
          </div>
          <div className="md:col-span-7 space-y-2">
            <h3 className="text-xl font-bold text-slate-900">Blood Need Specification & Urgency Classification</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              When a clinical need arises, authorized healthcare personnel create a standardized blood request specifying blood group, units, required-by timeframe, hospital department, and urgency level (Critical, High, Normal). This triggers immediate candidate evaluation across the active donor registry.
            </p>
          </div>
          <div className="md:col-span-3 flex justify-start md:justify-end">
            <Button variant="outline" size="sm" onClick={() => navigate('/login/hospital')}>
              Hospital Portal
            </Button>
          </div>
        </div>

        {/* Step 3 */}
        <div className="bg-white rounded-3xl p-8 border border-slate-200/80 shadow-xs grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-2 flex items-center justify-center">
            <span className="w-16 h-16 rounded-3xl bg-purple-50 text-purple-600 font-mono font-black text-3xl flex items-center justify-center border border-purple-100">
              03
            </span>
          </div>
          <div className="md:col-span-7 space-y-2">
            <h3 className="text-xl font-bold text-slate-900">Multi-Factor Deterministic AI Matching</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              The coordination engine evaluates candidate donors using centralized clinical matrices. Factors considered include theoretical ABO/Rh compatibility, current availability status, minimum donation interval compliance (90+ days), geographic service zone, and community responsiveness. It generates a <em>Coordination Score</em>—never a medical guarantee.
            </p>
          </div>
          <div className="md:col-span-3 flex justify-start md:justify-end">
            <Badge variant="purple">Deterministic Rules</Badge>
          </div>
        </div>

        {/* Step 4 */}
        <div className="bg-white rounded-3xl p-8 border border-slate-200/80 shadow-xs grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-2 flex items-center justify-center">
            <span className="w-16 h-16 rounded-3xl bg-emerald-50 text-emerald-600 font-mono font-black text-3xl flex items-center justify-center border border-emerald-100">
              04
            </span>
          </div>
          <div className="md:col-span-7 space-y-2">
            <h3 className="text-xl font-bold text-slate-900">Privacy-Preserving Contact & Clinical Transfusion Testing</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              To protect donor privacy, phone numbers are never publicly broadcast. The hospital requests contact authorization, and only upon the donor's affirmative consent are direct coordination phone lines unlocked. Once at the hospital, medical staff conduct routine crossmatching, donor screening, and hemoglobin checks according to statutory blood safety standards.
            </p>
          </div>
          <div className="md:col-span-3 flex justify-start md:justify-end">
            <Badge variant="emerald">Consent Protected</Badge>
          </div>
        </div>
      </div>

      {/* Visual Matching Section */}
      <AIMatchPreview />

      {/* Safety Notice Card */}
      <div className="bg-amber-50 border border-amber-200 rounded-3xl p-6 sm:p-8 flex items-start gap-4 text-amber-900">
        <ShieldCheck className="w-6 h-6 text-amber-700 flex-shrink-0 mt-1" />
        <div className="space-y-1 text-sm">
          <h4 className="font-bold text-base text-amber-950">Strict Medical Boundary Policy</h4>
          <p className="leading-relaxed">
            {CLINICAL_DISCLAIMER}
          </p>
          <p className="text-xs text-amber-800 pt-1">
            OORUM BLOOD does not replace clinical pathology laboratories, hospital blood banks, or accredited transfusion medicine specialists.
          </p>
        </div>
      </div>

    </div>
  );
}
