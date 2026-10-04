import React from 'react';

export default function LoadingSkeleton({ count = 3, type = 'card' }) {
  if (type === 'table') {
    return (
      <div className="w-full space-y-3 animate-pulse">
        <div className="h-10 bg-slate-100 rounded-lg w-full"></div>
        {[...Array(count)].map((_, i) => (
          <div key={i} className="h-12 bg-slate-100 rounded-lg w-full"></div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-pulse">
      {[...Array(count)].map((_, i) => (
        <div key={i} className="p-5 bg-white border border-slate-200 rounded-2xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="h-4 bg-slate-200 rounded w-1/3"></div>
            <div className="h-6 bg-slate-100 rounded-full w-16"></div>
          </div>
          <div className="space-y-2">
            <div className="h-3.5 bg-slate-100 rounded w-3/4"></div>
            <div className="h-3.5 bg-slate-100 rounded w-1/2"></div>
          </div>
          <div className="pt-2 flex justify-between items-center">
            <div className="h-3 bg-slate-100 rounded w-1/4"></div>
            <div className="h-8 bg-slate-100 rounded-lg w-20"></div>
          </div>
        </div>
      ))}
    </div>
  );
}
