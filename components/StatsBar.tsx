
import React from 'react';

interface StatsBarProps {
  label: string;
  value1: number;
  value2: number;
  label1: string;
  label2: string;
  color1: string;
  color2: string;
}

export const StatsBar: React.FC<StatsBarProps> = ({ label, value1, value2, label1, label2, color1, color2 }) => {
  const total = value1 + value2 || 1;
  const p1 = Math.round((value1 / total) * 100);
  const p2 = 100 - p1;

  return (
    <div className="mb-4">
      <div className="flex justify-between text-xs font-semibold text-slate-400 mb-1 uppercase tracking-wider">
        <span>{label1} ({value1})</span>
        <span>{label}</span>
        <span>{label2} ({value2})</span>
      </div>
      <div className="h-3 w-full bg-slate-900 rounded-full overflow-hidden flex border border-slate-700">
        <div className={`${color1} transition-all duration-500`} style={{ width: `${p1}%` }} />
        <div className={`${color2} transition-all duration-500`} style={{ width: `${p2}%` }} />
      </div>
    </div>
  );
};
