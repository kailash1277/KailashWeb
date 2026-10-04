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
    rose: "bg-rose-50 text-rose-700 border border-rose-200/80 font-medium",
    emerald: "bg-emerald-50 text-emerald-700 border border-emerald-200 font-medium",
    blue: "bg-blue-50 text-blue-700 border border-blue-200 font-medium",
    amber: "bg-amber-50 text-amber-700 border border-amber-200 font-medium",
    purple: "bg-purple-50 text-purple-700 border border-purple-200 font-medium",
    neutral: "bg-slate-100 text-slate-700 border border-slate-200 font-medium"
  };

  return (
    <span className={`inline-flex items-center gap-1 rounded-full uppercase tracking-wide leading-none ${sizeClasses[size] || sizeClasses.md} ${variants[variant] || variants.neutral} ${className}`}>
      {children}
    </span>
  );
}
