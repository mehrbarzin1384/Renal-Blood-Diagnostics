import React from 'react';

interface SkeletonProps {
  variant?: 'Text' | 'Card' | 'Table';
  rows?: number;
  className?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({ variant = 'Text', rows = 3, className = '' }) => {
  if (variant === 'Text') {
    return (
      <div className={`space-y-2.5 ${className}`}>
        {Array.from({ length: rows }).map((_, i) => (
          <div
            key={i}
            className="h-4 rounded-md shimmer-loading"
            style={{ width: i === rows - 1 ? '60%' : '100%' }}
          />
        ))}
      </div>
    );
  }

  if (variant === 'Card') {
    return (
      <div className={`medical-card p-6 rounded-2xl space-y-4 ${className}`}>
        <div className="flex items-center justify-between">
          <div className="w-12 h-12 rounded-xl shimmer-loading" />
          <div className="w-20 h-4 rounded-md shimmer-loading" />
        </div>
        <div className="space-y-2">
          <div className="h-6 w-1/3 rounded-md shimmer-loading" />
          <div className="h-4 w-2/3 rounded-md shimmer-loading" />
        </div>
      </div>
    );
  }

  // Table skeleton
  return (
    <div className={`medical-card rounded-2xl overflow-hidden ${className}`}>
      <div className="p-4 bg-slate-50 border-b border-slate-200 flex gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-4 flex-1 rounded-md shimmer-loading" />
        ))}
      </div>
      <div className="divide-y divide-slate-100">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="p-4 flex gap-4 items-center">
            {Array.from({ length: 4 }).map((_, j) => (
              <div key={j} className="h-4 flex-1 rounded-md shimmer-loading" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};
