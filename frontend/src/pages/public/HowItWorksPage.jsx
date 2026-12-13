import React from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import AIMatchPreview from '../../components/matching/AIMatchPreview';
import { ShieldCheck } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export default function HowItWorksPage() {
  const navigate = useNavigate();
  const { t } = useLanguage();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">

      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <Badge variant="rose">{t('howItWorks.badge')}</Badge>
        <h1 className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tight">
          {t('howItWorks.title')}
        </h1>
        <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
          {t('howItWorks.subtitle')}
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
            <h3 className="text-xl font-bold text-slate-900">{t('howItWorks.s1Title')}</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              {t('howItWorks.s1Desc')}
            </p>
          </div>
          <div className="md:col-span-3 flex justify-start md:justify-end">
            <Button variant="outline" size="sm" onClick={() => navigate('/register/donor')}>
              {t('howItWorks.s1Btn')}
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
            <h3 className="text-xl font-bold text-slate-900">{t('howItWorks.s2Title')}</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              {t('howItWorks.s2Desc')}
            </p>
          </div>
          <div className="md:col-span-3 flex justify-start md:justify-end">
            <Button variant="outline" size="sm" onClick={() => navigate('/login/hospital')}>
              {t('howItWorks.s2Btn')}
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
            <h3 className="text-xl font-bold text-slate-900">{t('howItWorks.s3Title')}</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              {t('howItWorks.s3Desc')}
            </p>
          </div>
          <div className="md:col-span-3 flex justify-start md:justify-end">
            <Badge variant="purple">{t('howItWorks.s3Badge')}</Badge>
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
            <h3 className="text-xl font-bold text-slate-900">{t('howItWorks.s4Title')}</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              {t('howItWorks.s4Desc')}
            </p>
          </div>
          <div className="md:col-span-3 flex justify-start md:justify-end">
            <Badge variant="emerald">{t('howItWorks.s4Badge')}</Badge>
          </div>
        </div>
      </div>

      {/* Visual Matching Section */}
      <AIMatchPreview />

      {/* Safety Notice Card */}
      <div className="bg-amber-50 border border-amber-200 rounded-3xl p-6 sm:p-8 flex items-start gap-4 text-amber-900">
        <ShieldCheck className="w-6 h-6 text-amber-700 flex-shrink-0 mt-1" />
        <div className="space-y-1 text-sm">
          <h4 className="font-bold text-base text-amber-950">{t('howItWorks.policyTitle')}</h4>
          <p className="leading-relaxed">
            {t('footer.clinicalDisclaimer')}
          </p>
          <p className="text-xs text-amber-800 pt-1">
            {t('howItWorks.policySub')}
          </p>
        </div>
      </div>

    </div>
  );
}
