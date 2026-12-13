import React from 'react';

export default function Badge({
  children,
  variant = 'neutral', // 'crimson', 'rose', 'emerald', 'blue', 'amber', 'purple', 'neutral'
  size = 'md', // 'sm', 'md'
  className = ''
}) {
  const sizeClasses = {
    sm: "text-[11px] px-2 py-0.5",
    md: "text-xs px-2.5 py-1"
  };

  const variants = {
    crimson: "bg-rose-600 text-white font-semibold",
    rose: "bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200/80 dark:border-rose-800/60 font-medium",
    emerald: "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60 font-medium",
    blue: "bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800/60 font-medium",
    amber: "bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60 font-medium",
    purple: "bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800/60 font-medium",
    neutral: "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 font-medium"
  };

  return (
    <span className={`inline-flex items-center gap-1 rounded-full uppercase tracking-wide leading-none ${sizeClasses[size] || sizeClasses.md} ${variants[variant] || variants.neutral} ${className}`}>
      {children}
    </span>
  );
}
