import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import BloodNetworkVisualization from '../../components/matching/BloodNetworkVisualization';
import AIMatchPreview from '../../components/matching/AIMatchPreview';
import {
  Heart,
  Shield,
  Activity,
  Users,
  Building2,
  Clock,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  FileCheck,
  BellRing
} from 'lucide-react';

export default function HomePage() {
  const navigate = useNavigate();
  const { isHospital } = useAuth();
  const { t } = useLanguage();

  const handleRequestBlood = () => {
    if (isHospital) {
      navigate('/hospital/requests/new');
    } else {
      navigate('/login/hospital');
    }
  };

  const impactStats = [
    { label: t('home.statDonors'), value: '2,500+', note: t('home.demoMetric'), icon: Users },
    { label: t('home.statHospitals'), value: '120+', note: t('home.demoMetric'), icon: Building2 },
    { label: t('home.statRequests'), value: '850+', note: t('home.demoMetric'), icon: Activity },
    { label: t('home.statReach'), value: '10,000+', note: t('home.demoMetric'), icon: Heart }
  ];

  const steps = [
    {
      num: '01',
      title: t('home.step1Title'),
      desc: t('home.step1Desc'),
      icon: Users
    },
    {
      num: '02',
      title: t('home.step2Title'),
      desc: t('home.step2Desc'),
      icon: Activity
    },
    {
      num: '03',
      title: t('home.step3Title'),
      desc: t('home.step3Desc'),
      icon: Sparkles
    },
    {
      num: '04',
      title: t('home.step4Title'),
      desc: t('home.step4Desc'),
      icon: CheckCircle2
    }
  ];

  const donorFeatures = [
    { title: t('home.donorFeat1Title'), desc: t('home.donorFeat1Desc'), icon: Users },
    { title: t('home.donorFeat2Title'), desc: t('home.donorFeat2Desc'), icon: Heart },
    { title: t('home.donorFeat3Title'), desc: t('home.donorFeat3Desc'), icon: Activity },
    { title: t('home.donorFeat4Title'), desc: t('home.donorFeat4Desc'), icon: BellRing },
    { title: t('home.donorFeat5Title'), desc: t('home.donorFeat5Desc'), icon: Clock },
    { title: t('home.donorFeat6Title'), desc: t('home.donorFeat6Desc'), icon: Sparkles }
  ];

  const hospitalFeatures = [
    { title: t('home.hospFeat1Title'), desc: t('home.hospFeat1Desc'), icon: FileCheck },
    { title: t('home.hospFeat2Title'), desc: t('home.hospFeat2Desc'), icon: AlertTriangle },
    { title: t('home.hospFeat3Title'), desc: t('home.hospFeat3Desc'), icon: Clock },
    { title: t('home.hospFeat4Title'), desc: t('home.hospFeat4Desc'), icon: Sparkles },
    { title: t('home.hospFeat5Title'), desc: t('home.hospFeat5Desc'), icon: Users },
    { title: t('home.hospFeat6Title'), desc: t('home.hospFeat6Desc'), icon: Shield }
  ];

  return (
    <div className="space-y-24 pb-20">

      {/* 1. HERO SECTION */}
      <section className="relative pt-12 pb-8 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">

            {/* Left Copy */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-start">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-rose-50 border border-rose-200/80 text-rose-700 text-xs font-bold tracking-wide uppercase">
                <Heart className="w-3.5 h-3.5 fill-rose-600 text-rose-600" />
                {t('home.heroBadge')}
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-950 tracking-tight leading-[1.15]">
                {t('home.heroTitleStart')}{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-600 to-red-600">
                  {t('home.heroTitleAccent')}
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                {t('home.heroDesc')}
              </p>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2">
                <Button
                  variant="primary"
                  size="lg"
                  onClick={() => navigate('/register/donor')}
                  className="w-full sm:w-auto shadow-md shadow-rose-600/20"
                >
                  {t('home.ctaDonor')}
                </Button>
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={handleRequestBlood}
                  className="w-full sm:w-auto"
                >
                  {t('home.ctaHospital')}
                </Button>
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-4 text-xs text-slate-500">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{t('home.trustVerified')}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{t('home.trustPrivacy')}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{t('home.trustZeroCommercial')}</span>
                </div>
              </div>
            </div>

            {/* Right Interactive Visualization */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="w-full max-w-md bg-white rounded-3xl p-6 shadow-xl border border-slate-200/80">
                <div className="text-center mb-2">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    {t('home.networkHubTitle')}
                  </div>
                  <div className="text-sm font-semibold text-slate-800">
                    {t('home.networkHubSubtitle')}
                  </div>
                </div>
                <BloodNetworkVisualization />
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 2. TRUST / IMPACT STRIP */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
            {impactStats.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div key={idx} className="space-y-1 relative group">
                  <div className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-3">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
                    {item.value}
                  </div>
                  <div className="text-xs font-semibold text-slate-700">
                    {item.label}
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono">
                    [{item.note}]
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. HOW IT WORKS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14 space-y-2">
          <Badge variant="rose">{t('home.howBadge')}</Badge>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            {t('home.howTitle')}
          </h2>
          <p className="text-slate-600 text-sm sm:text-base">
            {t('home.howSubtitle')}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <div key={step.num} className="bg-white rounded-2xl p-6 border border-slate-200/80 relative brand-card-hover flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-2xl font-black font-mono text-rose-600 bg-rose-50 w-12 h-12 rounded-2xl flex items-center justify-center border border-rose-100">
                      {step.num}
                    </span>
                    <Icon className="w-5 h-5 text-slate-400" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mb-2">
                    {step.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. AI MATCHING VISUAL */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <AIMatchPreview />
      </section>

      {/* 5. FOR DONORS SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-rose-50/70 via-white to-rose-50/30 rounded-3xl p-8 sm:p-12 border border-rose-100 shadow-xs">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">

            <div className="lg:col-span-5 space-y-5">
              <Badge variant="crimson">{t('home.donorBadge')}</Badge>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
                {t('home.donorTitle')}
              </h2>
              <p className="text-slate-600 text-sm leading-relaxed">
                {t('home.donorDesc')}
              </p>
              <div className="pt-2">
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => navigate('/register/donor')}
                  icon={ArrowRight}
                >
                  {t('home.ctaDonor')}
                </Button>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {donorFeatures.map((feat, i) => {
                const Icon = feat.icon;
                return (
                  <div key={i} className="p-4 bg-white rounded-2xl border border-rose-100/80 shadow-xs space-y-1.5">
                    <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center mb-2">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="text-sm font-bold text-slate-900">{feat.title}</div>
                    <div className="text-xs text-slate-500 leading-relaxed">{feat.desc}</div>
                  </div>
                );
              })}
            </div>

          </div>
        </div>
      </section>

      {/* 6. FOR HOSPITALS SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-slate-900 to-slate-950 text-white rounded-3xl p-8 sm:p-12 border border-slate-800 shadow-xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">

            <div className="lg:col-span-5 space-y-5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 text-xs font-bold uppercase tracking-wider border border-blue-500/30">
                {t('home.hospitalBadge')}
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
                {t('home.hospitalTitle')}
              </h2>
              <p className="text-slate-400 text-sm leading-relaxed">
                {t('home.hospitalDesc')}
              </p>
              <div className="pt-2">
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => navigate('/register/hospital')}
                  icon={ArrowRight}
                >
                  {t('home.registerFacilityBtn')}
                </Button>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {hospitalFeatures.map((feat, i) => {
                const Icon = feat.icon;
                return (
                  <div key={i} className="p-4 bg-slate-800/80 rounded-2xl border border-slate-700/80 space-y-1.5">
                    <div className="w-8 h-8 rounded-xl bg-blue-900/50 text-blue-400 flex items-center justify-center mb-2">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="text-sm font-bold text-white">{feat.title}</div>
                    <div className="text-xs text-slate-400 leading-relaxed">{feat.desc}</div>
                  </div>
                );
              })}
            </div>

          </div>
        </div>
      </section>

      {/* 7. EMERGENCY CTA SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-red-600 text-white rounded-3xl p-8 sm:p-12 shadow-xl shadow-red-600/20 text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-white text-xs font-bold uppercase tracking-wider">
            <AlertTriangle className="w-4 h-4" />
            {t('home.emergencyBadge')}
          </div>

          <h2 className="text-3xl sm:text-5xl font-black tracking-tight max-w-xl mx-auto">
            {t('home.emergencyTitle')}
          </h2>

          <p className="text-white/90 text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
            {t('home.emergencyDesc')}
          </p>

          <div className="pt-2">
            <Button
              variant="secondary"
              size="lg"
              onClick={handleRequestBlood}
              className="bg-slate-950 hover:bg-slate-900 text-white"
            >
              {t('home.createRequestBtn')}
            </Button>
          </div>

          <p className="text-xs text-red-100 max-w-lg mx-auto pt-2">
            {t('home.emergencyNote')}
          </p>
        </div>
      </section>

    </div>
  );
}
