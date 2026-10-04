import React, { useState, useEffect } from 'react';
import { ArrowDown, CheckCircle2, Sparkles, ShieldCheck, Activity, Users } from 'lucide-react';
import Badge from '../common/Badge';

export default function AIMatchPreview() {
  const [activeStep, setActiveStep] = useState(1);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveStep((prev) => (prev >= 3 ? 1 : prev + 1));
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="w-full max-w-4xl mx-auto bg-slate-900 rounded-3xl p-6 sm:p-10 text-white shadow-2xl border border-slate-800">
      <div className="text-center max-w-xl mx-auto mb-10">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-bold uppercase tracking-wider mb-3">
          <Sparkles className="w-3.5 h-3.5" />
          Transparent Coordination Architecture
        </div>
        <h3 className="text-2xl sm:text-3xl font-extrabold text-white">
          Intelligent Matching. Human Impact.
        </h3>
        <p className="text-slate-400 text-sm mt-2">
          From hospital requirement to willing donor outreach in seconds through multi-factor coordination heuristics.
        </p>
      </div>

      {/* 3 Step Interactive Workflow */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
        
        {/* Step 1: Hospital Blood Request */}
        <div className={`p-6 rounded-2xl border transition-all duration-300 ${
          activeStep === 1
            ? 'bg-slate-800 border-rose-500/80 shadow-lg shadow-rose-950/40 ring-2 ring-rose-500/20'
            : 'bg-slate-800/50 border-slate-700/60'
        }`}>
          <div className="flex items-center justify-between mb-4">
            <span className="text-[11px] font-bold text-rose-400 uppercase tracking-wider">Step 01 &bull; Request</span>
            <Badge variant="crimson" size="sm">Urgent Need</Badge>
          </div>
          <div className="space-y-2.5">
            <div className="text-xs text-slate-400">Incoming Hospital Need:</div>
            <div className="text-lg font-bold text-white flex items-center justify-between">
              <span>Blood Group</span>
              <span className="font-mono text-rose-400 bg-rose-950/60 px-2.5 py-0.5 rounded-lg border border-rose-800">O+</span>
            </div>
            <div className="flex justify-between text-xs text-slate-300">
              <span>Units Required:</span>
              <strong className="text-white">2 Units</strong>
            </div>
            <div className="flex justify-between text-xs text-slate-300">
              <span>Urgency:</span>
              <span className="text-rose-400 font-semibold">HIGH (Within 12h)</span>
            </div>
            <div className="flex justify-between text-xs text-slate-300">
              <span>Facility Location:</span>
              <span>Chennai Central</span>
            </div>
          </div>
        </div>

        {/* Step 2: Multi-Factor AI Analyzing */}
        <div className={`p-6 rounded-2xl border transition-all duration-300 ${
          activeStep === 2
            ? 'bg-slate-800 border-blue-500/80 shadow-lg shadow-blue-950/40 ring-2 ring-blue-500/20'
            : 'bg-slate-800/50 border-slate-700/60'
        }`}>
          <div className="flex items-center justify-between mb-4">
            <span className="text-[11px] font-bold text-blue-400 uppercase tracking-wider">Step 02 &bull; Analyzing</span>
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
            </span>
          </div>
          <div className="space-y-2 text-xs">
            <div className="flex items-center gap-2 text-slate-200">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <span>Blood Group Compatibility</span>
            </div>
            <div className="flex items-center gap-2 text-slate-200">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <span>Donor Active Availability</span>
            </div>
            <div className="flex items-center gap-2 text-slate-200">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <span>Donation Timing Interval (&gt;90d)</span>
            </div>
            <div className="flex items-center gap-2 text-slate-200">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <span>Service Area Proximity</span>
            </div>
            <div className="flex items-center gap-2 text-slate-200">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <span>Community Response History</span>
            </div>
          </div>
        </div>

        {/* Step 3: Potential Matches */}
        <div className={`p-6 rounded-2xl border transition-all duration-300 ${
          activeStep === 3
            ? 'bg-slate-800 border-emerald-500/80 shadow-lg shadow-emerald-950/40 ring-2 ring-emerald-500/20'
            : 'bg-slate-800/50 border-slate-700/60'
        }`}>
          <div className="flex items-center justify-between mb-4">
            <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider">Step 03 &bull; Coordination</span>
            <Badge variant="emerald" size="sm">Matches Ranked</Badge>
          </div>
          <div className="space-y-2.5">
            <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-700/60 flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold text-white">Donor #001 (O+)</div>
                <div className="text-[10px] text-slate-400">Thousand Lights &bull; Available</div>
              </div>
              <span className="text-xs font-bold text-emerald-400 font-mono">Score: 98</span>
            </div>

            <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-700/60 flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold text-white">Donor #004 (O-)</div>
                <div className="text-[10px] text-slate-400">Adyar &bull; Universal Donor</div>
              </div>
              <span className="text-xs font-bold text-blue-400 font-mono">Score: 81</span>
            </div>

            <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-700/60 flex items-center justify-between opacity-50">
              <div>
                <div className="text-xs font-semibold text-white">Donor #003 (B+)</div>
                <div className="text-[10px] text-slate-400">Unavailable / Incompatible</div>
              </div>
              <span className="text-xs font-bold text-slate-500 font-mono">Filtered</span>
            </div>
          </div>
        </div>

      </div>

      {/* Safety Notice & Strict Language */}
      <div className="mt-8 pt-6 border-t border-slate-800 flex items-center justify-center gap-2 text-center text-xs text-slate-400">
        <ShieldCheck className="w-4 h-4 text-rose-500 flex-shrink-0" />
        <span>
          <strong>Safety Note:</strong> AI-assisted coordination only. Final medical eligibility and compatibility must be confirmed by qualified healthcare professionals.
        </span>
      </div>
    </div>
  );
}
