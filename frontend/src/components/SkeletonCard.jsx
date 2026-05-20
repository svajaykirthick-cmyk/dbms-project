import React from 'react';

/**
 * Shimmer skeleton component for loading states.
 * Replaces boring "Loading..." text with a premium animated effect.
 */
const SkeletonCard = ({ className = '', rows = 1 }) => {
  return (
    <div className={`animate-pulse ${className}`}>
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="h-4 bg-gradient-to-r from-slate-700 via-slate-600 to-slate-700 rounded mb-3 last:mb-0"
          style={{
            backgroundSize: '200% 100%',
            animation: 'shimmer 1.5s infinite',
            width: i === rows - 1 ? '60%' : '100%',
          }}
        />
      ))}
    </div>
  );
};

// Skeleton for a full stat card
export const SkeletonStatCard = () => (
  <div className="glass-panel p-6 animate-pulse">
    <div className="flex items-center justify-between">
      <div className="flex-1">
        <div className="h-3 bg-slate-700 rounded mb-3 w-24" />
        <div className="h-7 bg-slate-600 rounded w-16" />
      </div>
      <div className="w-12 h-12 rounded-xl bg-slate-700" />
    </div>
  </div>
);

// Skeleton for a chart panel
export const SkeletonChart = ({ height = 200 }) => (
  <div className="glass-panel p-6 animate-pulse">
    <div className="h-4 bg-slate-700 rounded w-40 mb-4" />
    <div
      className="bg-gradient-to-t from-slate-800 to-slate-700 rounded-lg"
      style={{ height }}
    />
  </div>
);

// Skeleton for a table row
export const SkeletonTableRow = () => (
  <tr className="border-b border-slate-700/50 animate-pulse">
    {[1, 2, 3, 4, 5, 6].map((i) => (
      <td key={i} className="px-4 py-4">
        <div className="h-3 bg-slate-700 rounded" style={{ width: `${50 + i * 8}%` }} />
      </td>
    ))}
  </tr>
);

export default SkeletonCard;
