import React from 'react';
import Badge from '../../components/common/Badge';
import Card from '../../components/common/Card';
import { Heart, Users, ShieldCheck, Sparkles, MapPin, Target } from 'lucide-react';
import { CLINICAL_DISCLAIMER } from '../../utils/constants';

export default function AboutPage() {
  const values = [
    {
      title: 'Community ("Oorum")',
      desc: 'In Tamil and South Indian tradition, "Oorum" denotes home, neighborhood, and shared belonging. Blood coordination works best when rooted in localized community solidarity.',
      icon: Users
    },
    {
      title: 'Human-Centered Speed',
      desc: 'When blood is needed urgently, seconds matter. By eliminating manual phone trees through AI-assisted matching, coordination time drops dramatically.',
      icon: Target
    },
    {
      title: 'Absolute Privacy & Dignity',
      desc: 'Voluntary donors deserve respect. We never publish phone numbers or sell contact lists. Every communication happens through consent-driven workflows.',
      icon: ShieldCheck
    },
    {
      title: 'Medical Truth & Safety',
      desc: 'We never pretend AI replaces doctors. All AI suggestions are clearly labeled as coordination assistance, leaving clinical testing to certified healthcare professionals.',
      icon: Heart
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <Badge variant="crimson">Our Mission & Identity</Badge>
        <h1 className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tight">
          About OORUM BLOOD
        </h1>
        <p className="text-lg text-slate-600 leading-relaxed font-medium">
          Every Drop. One Community. One Life.
        </p>
      </div>

      {/* Story Card */}
      <div className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200/80 shadow-xs max-w-4xl mx-auto space-y-6">
        <h2 className="text-2xl font-bold text-slate-900">
          The Story Behind Oorum
        </h2>
        <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
          In urban and peri-urban hospitals, unexpected blood shortages occur daily. Patients' families are frequently thrust into panic, scrambling to message friends and post unverified pleas across social media.
        </p>
        <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
          <strong>OORUM BLOOD</strong> was conceptualized to replace chaotic emergency messaging with an intelligent, community-powered coordination infrastructure. By bridging willingness with clinical requirements, we empower voluntary donors to act when their specific blood profile is genuinely needed in their neighborhood.
        </p>

        <div className="pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-100">
            <div className="font-bold text-slate-900 text-sm">Community First</div>
            <div className="text-xs text-slate-600 mt-1">
              Zero monetization of blood units. Rooted entirely in voluntary altruism and healthcare coordination.
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <div className="font-bold text-slate-900 text-sm">Clinical Integrity</div>
            <div className="text-xs text-slate-600 mt-1">
              Final screening, crossmatching, and transfusions remain strictly within licensed hospital blood banks.
            </div>
          </div>
        </div>
      </div>

      {/* Core Values Grid */}
      <div className="max-w-5xl mx-auto">
        <h3 className="text-2xl font-bold text-slate-900 text-center mb-8">
          Our Guiding Principles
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
          <strong>Transparency Notice:</strong> {CLINICAL_DISCLAIMER}
        </p>
      </div>

    </div>
  );
}
