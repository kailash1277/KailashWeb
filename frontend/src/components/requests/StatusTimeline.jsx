import React from 'react';
import { Check, Clock, Sparkles, Users, PhoneCall, CheckCircle } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export default function StatusTimeline({ currentStatus = 'OPEN' }) {
  const { t, tStatus } = useLanguage();

  const steps = [
    { key: 'CREATED', label: tStatus('OPEN'), icon: Clock },
    { key: 'MATCHING', label: tStatus('MATCHING'), icon: Sparkles },
    { key: 'RESPONSES_RECEIVED', label: tStatus('RESPONSES_RECEIVED'), icon: Users },
    { key: 'COORDINATING', label: tStatus('COORDINATING'), icon: PhoneCall },
    { key: 'FULFILLED', label: tStatus('FULFILLED'), icon: CheckCircle },
  ];

  const statusPriority = {
    'OPEN': 1,
    'MATCHING': 2,
    'RESPONSES_RECEIVED': 3,
    'COORDINATING': 4,
    'FULFILLED': 5,
    'CANCELLED': -1
  };

  const currentLevel = statusPriority[currentStatus] || 1;

  if (currentStatus === 'CANCELLED') {
    return (
      <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm font-semibold flex items-center gap-2">
        <span>{tStatus('CANCELLED')}</span>
      </div>
    );
  }

  return (
    <div className="w-full py-4">
      <div className="relative flex items-center justify-between">
        {/* Progress connecting line */}
        <div className="absolute top-1/2 left-0 right-0 h-1 bg-slate-200 -translate-y-1/2 z-0"></div>
        <div
          className="absolute top-1/2 start-0 h-1 bg-rose-600 -translate-y-1/2 z-0 transition-all duration-500"
          style={{ width: `${Math.min(100, Math.max(0, ((currentLevel - 1) / (steps.length - 1)) * 100))}%` }}
        ></div>

        {/* Steps */}
        {steps.map((step, idx) => {
          const stepLevel = idx + 1;
          const isDone = stepLevel < currentLevel;
          const isCurrent = stepLevel === currentLevel;
          const Icon = step.icon;

          return (
            <div key={step.key} className="relative z-10 flex flex-col items-center">
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs transition-all duration-300 ${
                  isDone
                    ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30 ring-4 ring-white'
                    : isCurrent
                    ? 'bg-white border-2 border-rose-600 text-rose-600 shadow-md shadow-rose-600/20 ring-4 ring-rose-50'
                    : 'bg-white border-2 border-slate-200 text-slate-400 ring-4 ring-white'
                }`}
              >
                {isDone ? <Check className="w-4 h-4 stroke-[3]" /> : <Icon className="w-4 h-4" />}
              </div>
              <span
                className={`mt-2 text-[11px] font-semibold text-center whitespace-nowrap hidden sm:block ${
                  isCurrent ? 'text-rose-600' : isDone ? 'text-slate-800' : 'text-slate-400'
                }`}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
      <div className="text-center sm:hidden mt-3 text-xs font-semibold text-rose-600">
        {t('donor.coordinationStage')}: {steps[Math.min(steps.length - 1, currentLevel - 1)]?.label}
      </div>
    </div>
  );
}
