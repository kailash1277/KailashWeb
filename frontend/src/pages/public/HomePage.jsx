import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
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

  const handleRequestBlood = () => {
    if (isHospital) {
      navigate('/hospital/requests/new');
    } else {
      navigate('/login/hospital');
    }
  };

  // Demo values clearly marked
  const impactStats = [
    { label: 'Registered Donors', value: '2,500+', note: 'Demo Metric', icon: Users },
    { label: 'Healthcare Facilities', value: '120+', note: 'Demo Metric', icon: Building2 },
    { label: 'Requests Coordinated', value: '850+', note: 'Demo Metric', icon: Activity },
    { label: 'Community Reach', value: '10,000+', note: 'Demo Metric', icon: Heart }
  ];

  const steps = [
    {
      num: '01',
      title: 'Register',
      desc: 'Create your donor or healthcare facility account in under two minutes with medical safety consent.',
      icon: Users
    },
    {
      num: '02',
      title: 'Set Availability / Request',
      desc: 'Donors toggle availability with one tap. Hospitals initiate standardized blood requirements with urgency levels.',
      icon: Activity
    },
    {
      num: '03',
      title: 'AI-Assisted Matching',
      desc: 'The deterministic coordination engine scores proximity, availability, intervals, and blood group compatibility.',
      icon: Sparkles
    },
    {
      num: '04',
      title: 'Coordinate & Verify',
      desc: 'Hospitals request contact, donors approve consent, and clinical teams execute transfusion testing safely.',
      icon: CheckCircle2
    }
  ];

  const donorFeatures = [
    { title: 'Simple Registration', desc: 'Fast, secure onboarding with voluntary donor consent.', icon: Users },
    { title: 'Blood Group Profile', desc: 'Accurate ABO and Rh factor profile stored securely.', icon: Heart },
    { title: 'Availability Control', desc: 'One-tap toggle when you are available or unavailable to donate.', icon: Activity },
    { title: 'Relevant Alerts', desc: 'Get notified only when urgent needs match your blood group and city.', icon: BellRing },
    { title: 'Donation History', desc: 'Maintain records of past blood donations and intervals.', icon: Clock },
    { title: 'Community Impact', desc: 'Track your participation score and lifesaving voluntary engagement.', icon: Sparkles }
  ];

  const hospitalFeatures = [
    { title: 'Create Blood Requests', desc: 'Standardized requests with units, required-by time, and notes.', icon: FileCheck },
    { title: 'Urgency Priority', desc: 'Mark requests as Critical, High, or Normal to focus coordination.', icon: AlertTriangle },
    { title: 'Track Live Status', desc: 'Real-time progression from matching to donor response and fulfillment.', icon: Clock },
    { title: 'View Potential Matches', desc: 'Ranked donor suggestions with coordination scores and match factors.', icon: Sparkles },
    { title: 'Manage Donor Responses', desc: 'Receive instant responses from willing local donors.', icon: Users },
    { title: 'Request History & Audit', desc: 'Comprehensive historical logs for regulatory compliance.', icon: Shield }
  ];

  return (
    <div className="space-y-24 pb-20">
      
      {/* 1. HERO SECTION */}
      <section className="relative pt-12 pb-8 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Copy */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-rose-50 border border-rose-200/80 text-rose-700 text-xs font-bold tracking-wide uppercase">
                <Heart className="w-3.5 h-3.5 fill-rose-600 text-rose-600" />
                Community Blood Coordination Platform
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-950 tracking-tight leading-[1.1]">
                Every Drop Can Find the <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-600 to-red-600">Right Person.</span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                <strong>OORUM BLOOD</strong> connects willing donors with blood requests from hospitals and clinics through transparent, AI-assisted coordination. Community trust meets intelligent healthcare logistics.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2">
                <Button
                  variant="primary"
                  size="lg"
                  onClick={() => navigate('/register/donor')}
                  className="w-full sm:w-auto shadow-md shadow-rose-600/20"
                >
                  Become a Donor
                </Button>
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={handleRequestBlood}
                  className="w-full sm:w-auto"
                >
                  Request Blood (Hospitals)
                </Button>
              </div>

              <div className="pt-2 flex items-center justify-center lg:justify-start gap-4 text-xs text-slate-500">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Verified Facilities</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Privacy-Preserving Contact</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Zero Commercial Intermediaries</span>
                </div>
              </div>
            </div>

            {/* Right Interactive Visualization */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="w-full max-w-md bg-white rounded-3xl p-6 shadow-xl border border-slate-200/80">
                <div className="text-center mb-2">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Live Coordination Network</div>
                  <div className="text-sm font-semibold text-slate-800">Donor &bull; AI Coordination &bull; Facility</div>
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
          <Badge variant="rose">Simple &bull; Transparent &bull; Safe</Badge>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            How OORUM BLOOD Works
          </h2>
          <p className="text-slate-600 text-sm sm:text-base">
            A reliable 4-step workflow engineered to expedite voluntary coordination while strictly upholding medical protocol.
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
              <Badge variant="crimson">For Voluntary Donors</Badge>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
                Your willingness can become someone's hope.
              </h2>
              <p className="text-slate-600 text-sm leading-relaxed">
                Register as a potential donor and receive relevant blood donation requests based on your profile, city, and active availability. You remain completely in control.
              </p>
              <div className="pt-2">
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => navigate('/register/donor')}
                  icon={ArrowRight}
                >
                  Become a Donor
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
                Authorized Healthcare Facilities
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
                Coordinate blood requests faster.
              </h2>
              <p className="text-slate-400 text-sm leading-relaxed">
                Hospitals and clinics can post verified blood requests and identify potential community donors through deterministic, AI-assisted matching within minutes.
              </p>
              <div className="pt-2">
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => navigate('/register/hospital')}
                  icon={ArrowRight}
                >
                  Register Hospital / Clinic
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
            Hospital Blood Coordination
          </div>

          <h2 className="text-3xl sm:text-5xl font-black tracking-tight max-w-xl mx-auto">
            Need Blood Urgently?
          </h2>

          <p className="text-white/90 text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
            Create an official blood request now to trigger automated AI matching across verified local voluntary donors.
          </p>

          <div className="pt-2">
            <Button
              variant="secondary"
              size="lg"
              onClick={handleRequestBlood}
              className="bg-slate-950 hover:bg-slate-900 text-white"
            >
              Create Blood Request (Hospitals)
            </Button>
          </div>

          <p className="text-xs text-red-100 max-w-lg mx-auto pt-2">
            * For critical trauma emergencies, healthcare facilities should continue to follow their established emergency blood bank and transfusion protocols.
          </p>
        </div>
      </section>

    </div>
  );
}
