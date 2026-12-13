import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useNavigate } from 'react-router-dom';
import { DEMO_CREDENTIALS } from '../../utils/constants';
import { ChevronDown, ChevronUp, User, Building2 } from 'lucide-react';

export default function DemoBanner() {
  const [expanded, setExpanded] = useState(false);
  const { loginDonor, loginHospital } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const handleQuickLogin = async (type) => {
    try {
      if (type === 'donor') {
        await loginDonor(DEMO_CREDENTIALS.donor.email, DEMO_CREDENTIALS.donor.password);
        navigate('/donor/dashboard');
      } else if (type === 'hospital') {
        await loginHospital(DEMO_CREDENTIALS.hospital.email, DEMO_CREDENTIALS.hospital.password);
        navigate('/hospital/dashboard');
      }
    } catch (err) {
      console.error("Quick login failed:", err);
    }
  };

  return (
    <div className="bg-slate-900 text-slate-300 text-xs border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 py-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 font-semibold border border-rose-500/30">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse"></span>
            {t('demoBanner.badge')}
          </span>
          <span className="hidden sm:inline text-slate-400">
            {t('demoBanner.subtitle')}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setExpanded(!expanded)}
            className="inline-flex items-center gap-1 text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <span>{t('demoBanner.demoLogins')}</span>
            {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Expandable Quick-Login Drawer */}
      {expanded && (
        <div className="bg-slate-950 border-t border-slate-800/80 px-4 py-3 animate-in slide-in-from-top-2 duration-150">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="text-[11px] text-slate-400">
              {t('demoBanner.quickLoginPrompt')}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleQuickLogin('donor')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-rose-950 text-rose-300 hover:text-rose-200 border border-slate-700/60 transition-colors cursor-pointer"
              >
                <User className="w-3 h-3 text-rose-400" />
                <span>{t('demoBanner.donorQuick')}</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('hospital')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-blue-950 text-blue-300 hover:text-blue-200 border border-slate-700/60 transition-colors cursor-pointer"
              >
                <Building2 className="w-3 h-3 text-blue-400" />
                <span>{t('demoBanner.hospitalQuick')}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
