import React from 'react';
import Card from './Card';

/**
 * Pure SVG donut breakdown + legend built strictly from real API counts.
 */
export function DonutBreakdownCard({ title, subtitle, items = [], centerLabel = '', centerValue = 0, emptyText = '' }) {
  const total = items.reduce((acc, item) => acc + (Number(item.value) || 0), 0);
  const radius = 38;
  const circumference = 2 * Math.PI * radius;

  let offsetAcc = 0;
  const segments = total > 0
    ? items
        .filter((item) => (Number(item.value) || 0) > 0)
        .map((item) => {
          const val = Number(item.value) || 0;
          const length = (val / total) * circumference;
          const seg = {
            ...item,
            length,
            dashOffset: -offsetAcc,
          };
          offsetAcc += length;
          return seg;
        })
    : [];

  return (
    <Card className="p-6 border border-slate-200/80 dark:border-slate-800 space-y-4">
      <div>
        <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">{title}</h3>
        {subtitle && <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</p>}
      </div>

      {total === 0 ? (
        <div className="py-6 text-center text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-dashed border-slate-200 dark:border-slate-700">
          {emptyText}
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <div className="relative w-28 h-28 shrink-0">
            <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
              <circle
                cx="50"
                cy="50"
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth="12"
                className="text-slate-100 dark:text-slate-800"
              />
              {segments.map((seg, idx) => (
                <circle
                  key={idx}
                  cx="50"
                  cy="50"
                  r={radius}
                  fill="none"
                  stroke={seg.strokeColor || '#E11D48'}
                  strokeWidth="12"
                  strokeDasharray={`${seg.length} ${circumference}`}
                  strokeDashoffset={seg.dashOffset}
                  strokeLinecap="butt"
                />
              ))}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-xl font-black text-slate-900 dark:text-slate-100 leading-none">
                {centerValue}
              </span>
              {centerLabel && (
                <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 mt-0.5">
                  {centerLabel}
                </span>
              )}
            </div>
          </div>

          <div className="flex-1 w-full space-y-2">
            {items.map((item, idx) => {
              const val = Number(item.value) || 0;
              const pct = total > 0 ? Math.round((val / total) * 100) : 0;
              return (
                <div key={idx} className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: item.strokeColor || '#E11D48' }}
                    />
                    <span className="font-semibold text-slate-700 dark:text-slate-300 truncate">
                      {item.label}
                    </span>
                  </div>
                  <div className="font-mono font-bold text-slate-900 dark:text-slate-100 shrink-0">
                    {val} <span className="text-slate-400 dark:text-slate-500 font-normal">({pct}%)</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </Card>
  );
}

/**
 * Horizontal proportional bars built strictly from real API metrics.
 */
export function MetricBarsCard({ title, subtitle, items = [], emptyText = '' }) {
  const maxVal = Math.max(...items.map((item) => Number(item.value) || 0), 0);

  return (
    <Card className="p-6 border border-slate-200/80 dark:border-slate-800 space-y-4">
      <div>
        <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">{title}</h3>
        {subtitle && <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</p>}
      </div>

      {items.length === 0 || maxVal === 0 ? (
        <div className="py-6 text-center text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-dashed border-slate-200 dark:border-slate-700">
          {emptyText}
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item, idx) => {
            const val = Number(item.value) || 0;
            const widthPct = maxVal > 0 ? Math.max(val > 0 ? 6 : 0, Math.round((val / maxVal) * 100)) : 0;
            return (
              <div key={idx} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">{item.label}</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-slate-100">{val}</span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${item.barClass || 'bg-rose-600'}`}
                    style={{ width: `${widthPct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}
