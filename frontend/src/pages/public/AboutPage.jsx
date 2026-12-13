import React from 'react';
import Badge from '../../components/common/Badge';
import Card from '../../components/common/Card';
import { Heart, Users, ShieldCheck, Target } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export default function AboutPage() {
  const { t } = useLanguage();

  const values = [
    {
      title: t('about.v1Title'),
      desc: t('about.v1Desc'),
      icon: Users
    },
    {
      title: t('about.v2Title'),
      desc: t('about.v2Desc'),
      icon: Target
    },
    {
      title: t('about.v3Title'),
      desc: t('about.v3Desc'),
      icon: ShieldCheck
    },
    {
      title: t('about.v4Title'),
      desc: t('about.v4Desc'),
      icon: Heart
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">

      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <Badge variant="crimson">{t('about.badge')}</Badge>
        <h1 className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tight">
          {t('about.title')}
        </h1>
        <p className="text-lg text-slate-600 leading-relaxed font-medium">
          {t('common.tagline')}
        </p>
      </div>

      {/* Story Card */}
      <div className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200/80 shadow-xs max-w-4xl mx-auto space-y-6">
        <h2 className="text-2xl font-bold text-slate-900">
          {t('about.storyTitle')}
        </h2>
        <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
          {t('about.storyP1')}
        </p>
        <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
          {t('about.storyP2')}
        </p>

        <div className="pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-100">
            <div className="font-bold text-slate-900 text-sm">{t('about.communityFirst')}</div>
            <div className="text-xs text-slate-600 mt-1">
              {t('about.communityFirstDesc')}
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <div className="font-bold text-slate-900 text-sm">{t('about.clinicalIntegrity')}</div>
            <div className="text-xs text-slate-600 mt-1">
              {t('about.clinicalIntegrityDesc')}
            </div>
          </div>
        </div>
      </div>

      {/* Core Values Grid */}
      <div className="max-w-5xl mx-auto">
        <h3 className="text-2xl font-bold text-slate-900 text-center mb-8">
          {t('about.valuesTitle')}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {values.map((v, i) => {
            const Icon = v.icon;
            return (
              <Card key={i} className="space-y-3">
                <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h4 className="text-base font-bold text-slate-900">{v.title}</h4>
                <p className="text-xs text-slate-600 leading-relaxed">{v.desc}</p>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Clinical Disclaimer */}
      <div className="max-w-4xl mx-auto p-6 bg-slate-100 rounded-2xl text-xs text-slate-500 border border-slate-200 flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-slate-400 flex-shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>{t('about.transparencyNotice')}</strong> {t('footer.clinicalDisclaimer')}
        </p>
      </div>

    </div>
  );
}
