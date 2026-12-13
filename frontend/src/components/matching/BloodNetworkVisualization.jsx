import React from 'react';
import { Users, Building2, Sparkles, Droplet, Stethoscope } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export default function BloodNetworkVisualization() {
  const { t, tStatus } = useLanguage();
  return (
    <div className="relative w-full max-w-lg aspect-square mx-auto flex items-center justify-center p-4">
      {/* Outer Pulse Rings */}
      <div className="absolute inset-0 rounded-full border border-rose-200/50 animate-ping opacity-20 duration-1000"></div>
      <div className="absolute inset-8 rounded-full border border-rose-100"></div>
      <div className="absolute inset-20 rounded-full border border-slate-100"></div>

      {/* Central Hub: OORUM BLOOD AI MATCHING ENGINE */}
      <div className="relative z-20 flex flex-col items-center justify-center w-36 h-36 rounded-full bg-gradient-to-br from-rose-600 to-red-800 text-white shadow-xl shadow-rose-900/20 p-3 text-center border-4 border-white">
        <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center mb-1 animate-pulse">
          <Sparkles className="w-5 h-5 text-rose-100" />
        </div>
        <span className="text-[11px] font-black tracking-wider uppercase">{t('common.appName')}</span>
        <span className="text-[9px] text-rose-200 font-medium">{tStatus('MATCHING')}</span>
      </div>

      {/* Connected Node 1: Voluntary Donor (Top Left) */}
      <div className="absolute top-4 left-6 z-10 flex flex-col items-center animate-bounce duration-1000">
        <div className="w-12 h-12 rounded-2xl bg-white border border-rose-100 shadow-md flex items-center justify-center text-rose-600">
          <Droplet className="w-6 h-6 fill-rose-600" />
        </div>
        <span className="mt-1 text-[11px] font-bold text-slate-800 bg-white/90 px-2 py-0.5 rounded-full border border-slate-100">
          {tStatus('DONOR')} O+
        </span>
      </div>

      {/* Connected Node 2: Voluntary Donor (Bottom Left) */}
      <div className="absolute bottom-8 left-4 z-10 flex flex-col items-center">
        <div className="w-12 h-12 rounded-2xl bg-white border border-rose-100 shadow-md flex items-center justify-center text-rose-600">
          <Droplet className="w-6 h-6 fill-rose-600" />
        </div>
        <span className="mt-1 text-[11px] font-bold text-slate-800 bg-white/90 px-2 py-0.5 rounded-full border border-slate-100">
          {tStatus('DONOR')} A+
        </span>
      </div>

      {/* Connected Node 3: Voluntary Universal Donor (Top) */}
      <div className="absolute -top-1 z-10 flex flex-col items-center">
        <div className="w-12 h-12 rounded-2xl bg-white border border-emerald-100 shadow-md flex items-center justify-center text-emerald-600">
          <Users className="w-6 h-6" />
        </div>
        <span className="mt-1 text-[11px] font-bold text-emerald-700 bg-white/90 px-2 py-0.5 rounded-full border border-slate-100">
          {tStatus('DONOR')} O-
        </span>
      </div>

      {/* Connected Node 4: Hospital (Top Right) */}
      <div className="absolute top-6 right-6 z-10 flex flex-col items-center">
        <div className="w-12 h-12 rounded-2xl bg-white border border-blue-100 shadow-md flex items-center justify-center text-blue-600">
          <Building2 className="w-6 h-6" />
        </div>
        <span className="mt-1 text-[11px] font-bold text-slate-800 bg-white/90 px-2 py-0.5 rounded-full border border-slate-100">
          {tStatus('HOSPITAL')}
        </span>
      </div>

      {/* Connected Node 5: Emergency Clinic (Bottom Right) */}
      <div className="absolute bottom-6 right-8 z-10 flex flex-col items-center">
        <div className="w-12 h-12 rounded-2xl bg-white border border-blue-100 shadow-md flex items-center justify-center text-blue-600">
          <Stethoscope className="w-6 h-6" />
        </div>
        <span className="mt-1 text-[11px] font-bold text-slate-800 bg-white/90 px-2 py-0.5 rounded-full border border-slate-100">
          {t('admin.facility')}
        </span>
      </div>

      {/* SVG Connecting Vectors */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none stroke-rose-300" strokeWidth="1.5" strokeDasharray="4 4">
        {/* Donor lines to center */}
        <line x1="20%" y1="18%" x2="42%" y2="44%" />
        <line x1="16%" y1="76%" x2="40%" y2="56%" />
        <line x1="50%" y1="12%" x2="50%" y2="36%" />
        {/* Hospital lines from center */}
        <line x1="58%" y1="44%" x2="80%" y2="20%" />
        <line x1="58%" y1="56%" x2="78%" y2="76%" />
      </svg>
    </div>
  );
}
