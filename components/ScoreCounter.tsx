
import React, { useEffect, useState } from 'react';
import { SessionStats } from '../types';

interface ScoreCounterProps {
  stats: SessionStats;
  setStats: React.Dispatch<React.SetStateAction<SessionStats>>;
  lastFeedback: 'green' | 'red' | null;
}

export const ScoreCounter: React.FC<ScoreCounterProps> = ({ stats, lastFeedback }) => {
  const [flash, setFlash] = useState<'green' | 'red' | null>(null);

  useEffect(() => {
    if (lastFeedback) {
      setFlash(lastFeedback);
      const timer = setTimeout(() => setFlash(null), 1500);
      return () => clearTimeout(timer);
    }
  }, [lastFeedback]);

  const isPaused = stats.pauseCount > 0 || stats.accuracy <= -30;

  const borderStyle = isPaused 
    ? 'border-amber-400 shadow-[0_0_15px_rgba(251,191,36,0.5)]' 
    : flash === 'green' 
      ? 'border-emerald-400 shadow-[0_0_20px_#10b981]' 
      : flash === 'red' 
        ? 'border-red-400 shadow-[0_0_20px_#ef4444]' 
        : 'border-[#d4af37]/40 shadow-none';

  return (
    <div className="fixed bottom-[280px] left-4 z-[1100] transition-all duration-500 pointer-events-none flex flex-col items-center">
      <div 
        className={`
          relative w-14 h-14 rounded-2xl flex flex-col items-center justify-center shadow-2xl transition-all duration-500 z-10 border-2
          ${flash === 'green' ? 'bg-emerald-500/80 scale-110 shadow-[0_0_30px_#10b981]' : 
            flash === 'red' ? 'bg-red-500/80 scale-110 shadow-[0_0_30px_#ef4444]' : 
            isPaused ? 'bg-amber-500/80 animate-pulse' : 'bg-black/60 backdrop-blur-md'}
          ${borderStyle}
        `}
      >
        <span className="text-[12px] font-black leading-none">👑</span>
        <span className="text-[9px] font-black uppercase tracking-widest mt-1 text-white leading-none">
           ROYAL
        </span>
        
        {flash && (
          <div className={`absolute inset-0 rounded-2xl animate-ping opacity-30 ${flash === 'green' ? 'bg-emerald-400' : 'bg-red-400'}`} />
        )}
      </div>
    </div>
  );
};
