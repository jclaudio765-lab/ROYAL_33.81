
import React, { useState } from 'react';
import { KnowledgeBase, SessionStats, AnalysisResult } from '../types';
import { SYSTEM_LAWS } from '../constants';

interface MemoryCheckoutProps {
  knowledgeBase: KnowledgeBase;
  stats: SessionStats;
  numbers: number[];
  result: AnalysisResult | null;
  onClose: () => void;
}

export const MemoryCheckout: React.FC<MemoryCheckoutProps> = ({ knowledgeBase, stats, numbers, result, onClose }) => {
  const [view, setView] = useState<'METRICS' | 'CHECKLIST'>('METRICS');
  
  const weights = result?.dynamicWeights || {};
  const activeLawsCount = result?.strategy.dominantOrigins.length || 0;
  const isPurged = activeLawsCount === 0 || numbers.length === 0;

  // Lista REAL de IDs implementados no motor lógico
  const implementedLaws = ['l1', 'l4', 'l6', 'l7', 'l13', 'l30', 'l32', 'l33', 'l34', 'l35', 'l37', 'l38'];

  return (
    <div className="fixed inset-0 z-[6000] bg-[#050505]/95 backdrop-blur-3xl flex flex-col p-6 animate-fade-in font-sans overflow-hidden">
      <header className="flex justify-between items-center mb-6 shrink-0">
        <div className="flex flex-col">
          <h1 className="text-[#d4af37] text-2xl font-black uppercase tracking-tighter italic">Auditoria Imperial</h1>
          <div className="flex items-center gap-2">
            <div className={`w-1.5 h-1.5 rounded-full animate-pulse ${isPurged ? 'bg-blue-400' : 'bg-emerald-500'}`}></div>
            <span className="text-white/60 text-[7px] font-black tracking-[0.4em] uppercase">AUDITORIA INTEGRADA V33.81</span>
          </div>
        </div>
        <button onClick={onClose} className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center text-white/50 text-lg active:scale-95 transition-all">✕</button>
      </header>

      <div className="flex bg-white/5 rounded-2xl p-1 mb-6 shrink-0">
        <button 
          onClick={() => setView('METRICS')} 
          className={`flex-1 py-3 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${view === 'METRICS' ? 'bg-[#d4af37] text-black' : 'text-white/40'}`}
        >
          Métricas de Performance
        </button>
        <button 
          onClick={() => setView('CHECKLIST')} 
          className={`flex-1 py-3 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${view === 'CHECKLIST' ? 'bg-[#d4af37] text-black' : 'text-white/40'}`}
        >
          Checklist de Leis
        </button>
      </div>

      {view === 'METRICS' ? (
        <>
          <div className={`mb-6 border p-4 rounded-2xl flex items-center justify-center gap-3 shadow-lg transition-all shrink-0 ${isPurged ? 'bg-blue-500/10 border-blue-500/30' : 'bg-emerald-500/10 border-emerald-500/30'}`}>
            <span className="text-lg">{isPurged ? '🔄' : '⚡'}</span>
            <span className={`text-[9px] font-black uppercase tracking-widest ${isPurged ? 'text-blue-400' : 'text-emerald-400'}`}>
              {isPurged ? 'Aguardando Sincronia de Histórico' : 'Gatilhos de Alta Performance Ativos'}
            </span>
          </div>

          <div className="flex flex-col gap-2 mb-8 shrink-0">
            <div className="bg-white/5 p-4 rounded-2xl border border-white/10 flex justify-between items-center shadow-md">
               <span className="text-[8px] text-white/40 font-black uppercase tracking-widest">Leis Dominantes</span>
               <span className={`text-xl font-black ${isPurged ? 'text-white/40' : 'text-emerald-400'}`}>{activeLawsCount}</span>
            </div>
            <div className="bg-white/5 p-4 rounded-2xl border border-white/10 flex justify-between items-center shadow-md">
               <span className="text-[8px] text-white/40 font-black uppercase tracking-widest">Impacto Máximo Atual</span>
               <span className="text-xl font-black text-[#d4af37]">
                 {weights && Object.values(weights).length > 0 ? Math.max(...Object.values(weights).map(v => v as number), 1000) : 1000}
               </span>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto no-scrollbar space-y-4 pb-10">
            {SYSTEM_LAWS.map((law) => {
              const perfBuffer = knowledgeBase.lawPerformance?.[law.id] || [];
              const hits = perfBuffer.reduce((a, b) => a + b, 0);
              const isHot = hits >= 1;
              const isDominant = hits >= 3;
              
              return (
                <div key={law.id} className={`p-5 rounded-[24px] border transition-all duration-300 flex items-center justify-between gap-4 shadow-sm ${isDominant ? 'bg-emerald-600/20 border-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.3)]' : isHot ? 'bg-[#d4af37]/10 border-[#d4af37]/60' : 'bg-white/5 border-white/10'}`}>
                  <div className="flex-1">
                     <div className="flex items-center gap-2 mb-1.5">
                        <span className={`text-[7px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded-md ${isDominant ? 'bg-emerald-500 text-black' : isHot ? 'bg-[#d4af37] text-black' : 'bg-white/10 text-white/60'}`}>
                          {hits} ACERTOS NO CICLO L12
                        </span>
                     </div>
                     <p className={`text-[11px] font-black uppercase leading-tight tracking-tight italic ${isHot ? 'text-white' : 'text-white/40'}`}>
                       {law.text}
                     </p>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <div className="flex-1 overflow-y-auto p-2 space-y-3 no-scrollbar pb-10">
          <div className="bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-3xl mb-4 text-center">
             <p className="text-[8px] text-emerald-500 font-black uppercase tracking-widest">
               R.V33.81: Motor Imperial operando com 15/18 fichas.
             </p>
          </div>

          {SYSTEM_LAWS.map((law) => {
            const isEnabled = (knowledgeBase.unbreakableRules || []).find(r => r.id === law.id)?.isActive ?? true;
            const isIntegrated = implementedLaws.includes(law.id);

            return (
              <div key={law.id} className={`p-4 rounded-2xl border flex items-center justify-between transition-all ${isEnabled ? 'bg-white/5 border-white/10' : 'bg-black/40 border-white/5 opacity-40'}`}>
                <div className="flex flex-col gap-1 pr-4">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${isEnabled ? 'bg-emerald-500 shadow-[0_0_8px_#10b981]' : 'bg-red-500'}`}></div>
                    <span className="text-[9px] font-black text-white uppercase tracking-tight italic">
                      {law.text.split(':')[0]}
                    </span>
                  </div>
                  <span className="text-[7px] text-white/40 font-bold uppercase tracking-widest leading-tight">
                    {law.text.split(':').slice(1).join(':').trim() || law.text}
                  </span>
                </div>

                <div className="flex flex-col items-end shrink-0">
                   <span className={`text-[6px] font-black uppercase tracking-widest ${isIntegrated ? 'text-[#d4af37]' : 'text-white/10'}`}>
                     {isIntegrated ? 'ATUADOR_OK' : 'SEM_LOGICA'}
                   </span>
                   <span className={`text-[8px] font-black ${isEnabled ? 'text-emerald-400' : 'text-red-500'}`}>
                     {isEnabled ? 'ACTIVE' : 'OFF'}
                   </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="pt-6 border-t border-white/10 bg-black/60 flex flex-col items-center gap-3 shrink-0">
         <button onClick={onClose} className="w-full py-5 bg-[#d4af37] text-black font-black text-[11px] uppercase tracking-widest rounded-2xl active:scale-95 transition-all shadow-xl shadow-[#d4af37]/20 border-b-4 border-amber-600">FECHAR AUDITORIA</button>
      </div>
    </div>
  );
};
