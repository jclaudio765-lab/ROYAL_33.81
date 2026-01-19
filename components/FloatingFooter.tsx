
import React, { useEffect, useState } from 'react';
import type { AnalysisResult, SessionStats } from '../types';
import { RED_NUMBERS } from '../constants';

interface FloatingFooterProps {
  result: AnalysisResult | null;
  visible: boolean;
  stats: SessionStats;
  isEngineOff?: boolean;
  isCalibrating?: boolean;
  lastFeedback?: 'green' | 'red' | null;
  numbersCount: number;
  isExpanded: boolean;
  setIsHUDExpanded: (val: boolean) => void;
  isAiThinking?: boolean;
  playConfirmed?: boolean;
  onToggleConfirm?: () => void;
}

export const FloatingFooter: React.FC<FloatingFooterProps> = ({ 
  result, 
  visible, 
  stats,
  isEngineOff = false,
  lastFeedback,
  numbersCount,
  isExpanded,
  setIsHUDExpanded,
  isAiThinking = false,
  playConfirmed = false,
  onToggleConfirm
}) => {
  const [activeFlash, setActiveFlash] = useState<'green' | 'red' | null>(null);

  useEffect(() => {
    if (lastFeedback) {
      setActiveFlash(lastFeedback);
      const timer = setTimeout(() => setActiveFlash(null), 2000);
      return () => clearTimeout(timer);
    }
  }, [lastFeedback]);

  if (!visible) return null;

  const MIN_GIROS = 5;
  const isSyncing = numbersCount < MIN_GIROS;
  const instruction = result?.strategy.instruction || '';
  const isSimulation = instruction.includes('SIMULANDO') || instruction.includes('AGUARDANDO');
  const isHolding = instruction.includes('HOLDING') || instruction.includes('FRACO');
  const isForceDna = result?.top4.some(t => t.label === 'FORCE_DNA');
  const hasSuggestion = !isSyncing && result && result.strategy.type !== 'BLOCK' && !isEngineOff;
  
  const getNumberBg = (num: number) => {
    if (num === 0) return 'bg-[#10b981]';
    if (RED_NUMBERS.has(num)) return 'bg-[#ef4444]';
    return 'bg-[#1a1a1a]';
  };

  const flashClass = activeFlash === 'green' ? 'animate-flash-green' : activeFlash === 'red' ? 'animate-flash-red' : 'border-white/5';

  return (
    <>
      <div className={`fixed inset-x-0 top-0 z-[1000] flex flex-col items-center pointer-events-none transition-all duration-700 ${isExpanded ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0'}`}>
        <div className={`w-full bg-[#050505]/98 backdrop-blur-2xl border-b shadow-2xl pointer-events-auto transition-colors duration-300 relative ${flashClass}`}>
          
          <div className="px-5 py-2 flex justify-between items-center bg-black/70 border-b border-white/5 relative z-[40]">
            <div className="flex flex-col">
              <span className="text-[10px] font-black text-[#d4af37] tracking-[0.2em] leading-none mb-1">R.V33.81</span>
              <div className="flex items-center gap-1.5">
                <div className={`w-1.5 h-1.5 rounded-full ${hasSuggestion ? 'bg-emerald-500 shadow-[0_0_8px_#10b981]' : (isSimulation ? 'bg-amber-500 animate-pulse' : 'bg-white/10')}`}></div>
                <span className="text-[7px] font-black text-white/30 uppercase tracking-widest">{isEngineOff ? 'MOTOR OFF' : (isSimulation ? 'SIMULANDO' : 'MOTOR ON')}</span>
              </div>
            </div>
            
            <div className="flex gap-4 items-center">
              {isForceDna && (
                <div className="flex items-center gap-1 mr-2 px-2 py-0.5 border bg-blue-500/10 border-blue-500/20 rounded-md animate-pulse">
                   <span className="text-[6px] font-black uppercase tracking-tighter text-blue-400">MODO FORÇA BRUTA</span>
                </div>
              )}
              
              <div className="flex flex-col items-end">
                <span className="text-[6px] font-black text-white/20 uppercase tracking-widest mb-0.5">Sistema</span>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black text-emerald-400/60">{stats.greens}G</span>
                  <span className="text-[10px] font-black text-red-500/60">{stats.reds}R</span>
                </div>
              </div>

              <div className="flex flex-col items-end border-l border-white/10 pl-3">
                <span className="text-[6px] font-black text-[#d4af37]/40 uppercase tracking-widest mb-0.5">Real</span>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-black text-emerald-400">{stats.userGreens}G</span>
                  <span className="text-[11px] font-black text-red-500">{stats.userReds}R</span>
                </div>
              </div>

              <div className="flex flex-col items-end border-l border-white/10 pl-3">
                 <span className="text-[6px] font-black text-white/20 uppercase tracking-widest mb-0.5">Saldo</span>
                 <span className="text-[13px] font-black text-white">R${Math.floor(stats.currentBalance)}</span>
              </div>
            </div>
          </div>

          <div className="px-3 bg-[#080808] flex flex-col items-center overflow-visible">
            {hasSuggestion && !isAiThinking && !isHolding ? (
              <>
                <div className="flex flex-wrap gap-x-4 gap-y-12 justify-center items-center w-full max-w-xl px-4 pt-8 pb-4 mt-1 overflow-visible">
                  {result?.sortedScores.map((item: any, idx: number) => (
                    <div key={idx} className="flex flex-col items-center animate-scale-in overflow-visible" style={{ animationDelay: `${idx * 40}ms` }}>
                      <div className={`w-11 h-9 ${getNumberBg(item.num)} border border-white/10 rounded-xl flex items-center justify-center shadow-inner relative transition-transform active:scale-90 overflow-visible`}>
                        <div className="absolute -top-5 bg-black/90 px-2 py-0.5 rounded-full border border-emerald-500/40 z-[50] flex gap-1 shadow-lg pointer-events-none min-w-max">
                           <span className="text-[8px] font-black text-emerald-400 uppercase leading-none italic">
                              {item.origins.join(' | ')}
                           </span>
                        </div>
                        
                        <span className="text-[15px] font-black text-white leading-none">
                          {item.num}
                        </span>

                        <div className="absolute -bottom-1.5 -right-1.5 w-4 h-4 bg-[#d4af37] text-black text-[8px] font-black rounded-full flex items-center justify-center border border-black shadow-lg z-[60]">
                           {item.origins.length || "D"}
                        </div>
                      </div>
                      <span className="text-[9px] font-black text-[#d4af37] mt-2 uppercase tracking-[0.2em] drop-shadow-sm">
                        {item.spread > 0 ? `${item.spread}v` : 'seco'}
                      </span>
                    </div>
                  ))}
                </div>
                
                <div className="pb-1.5 pt-1">
                   <h4 className="text-[7px] font-black uppercase tracking-[0.2em] text-[#d4af37]/50">
                     CONFLUÊNCIA IMPERIAL • SEAL V33.81
                   </h4>
                </div>
              </>
            ) : (
              <div className="h-20 flex flex-col items-center justify-center gap-1.5">
                <span className={`text-[10px] font-black uppercase tracking-[0.3em] ${isSyncing || isAiThinking || isHolding || isSimulation ? 'text-[#d4af37] animate-pulse' : 'text-white/20'}`}>
                  {isSyncing ? 'SINC_LENTE' : isAiThinking ? 'PROCESSANDO' : isHolding ? 'HOLDING' : (isSimulation ? instruction : 'AGUARDANDO GATILHO')}
                </span>
                {!isSyncing && !isSimulation && (
                   <div className="w-16 h-[1px] bg-white/5 rounded-full overflow-hidden relative">
                      <div className="absolute inset-y-0 left-0 bg-cyan-500/40 animate-loading-bar w-full"></div>
                   </div>
                )}
                {isSimulation && (
                  <div className="w-32 h-[2px] bg-amber-500/10 rounded-full overflow-hidden mt-2">
                    <div className="h-full bg-amber-500/40 animate-loading-bar w-full"></div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className={`fixed inset-x-0 bottom-10 z-[1100] flex justify-center pointer-events-none transition-all duration-500 ${hasSuggestion && isExpanded && !isHolding ? 'translate-y-0 opacity-100' : 'translate-y-32 opacity-0'}`}>
        <button 
          onClick={onToggleConfirm}
          className={`pointer-events-auto h-11 px-8 rounded-full border flex items-center justify-center gap-3 transition-all duration-300 active:scale-95 shadow-2xl backdrop-blur-md ${playConfirmed ? 'bg-emerald-500 border-emerald-300' : 'bg-emerald-900/40 border-emerald-500/50'}`}
        >
          {playConfirmed && <span className="text-white text-lg font-black">✓</span>}
          <span className={`text-[9px] font-black uppercase tracking-[0.2em] ${playConfirmed ? 'text-white' : 'text-emerald-500'}`}>
            {playConfirmed ? 'CONFIRMADO' : 'CONFIRMAR ENTRADA'}
          </span>
        </button>
      </div>

      <style>{`
        @keyframes loading-bar { 0% { transform: translateX(-100%); } 100% { transform: translateX(100%); } }
        .animate-loading-bar { animation: loading-bar 1.5s linear infinite; }
        @keyframes flash-green { 50% { border-color: #10b981; box-shadow: 0 0 20px rgba(16, 185, 129, 0.4); } }
        @keyframes flash-red { 50% { border-color: #ef4444; box-shadow: 0 0 20px rgba(239, 68, 68, 0.4); } }
        .animate-flash-green { animation: flash-green 1s ease-in-out 2; }
        .animate-flash-red { animation: flash-red 1s ease-in-out 2; }
      `}</style>
    </>
  );
};
