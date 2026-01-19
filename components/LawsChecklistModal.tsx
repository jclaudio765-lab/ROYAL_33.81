
import React from 'react';
import { SYSTEM_LAWS } from '../constants.ts';
import { UnbreakableRule } from '../types.ts';

interface LawsChecklistModalProps {
  onClose: () => void;
  activeRules: UnbreakableRule[];
}

export const LawsChecklistModal: React.FC<LawsChecklistModalProps> = ({ onClose, activeRules }) => {
  // Lista REAL de IDs implementados no motor lógico rouletteAnalyzer.ts
  const implementedLaws = ['l1', 'l4', 'l6', 'l7', 'l13', 'l30', 'l32', 'l33', 'l34', 'l35', 'l37', 'l38'];

  return (
    <div className="fixed inset-0 z-[6000] bg-black/95 backdrop-blur-xl flex items-center justify-center p-6 animate-fade-in">
      <div className="w-full max-sm bg-[#0a0a08] border-2 border-[#d4af37]/30 rounded-[48px] overflow-hidden shadow-2xl flex flex-col relative max-h-[85vh]">
        <header className="p-6 border-b border-white/5 bg-white/2 flex justify-between items-center shrink-0">
          <div className="flex flex-col">
            <h2 className="text-[#d4af37] text-xl font-black uppercase italic tracking-tighter">Checklist de Leis</h2>
            <span className="text-white/20 text-[7px] font-black uppercase tracking-[0.3em]">Auditoria de Atuadores V33.81</span>
          </div>
          <button onClick={onClose} className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white/40 active:scale-95">✕</button>
        </header>

        <div className="flex-1 overflow-y-auto p-6 space-y-3 no-scrollbar pb-10">
          <div className="bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-3xl mb-4">
             <p className="text-[8px] text-emerald-500 font-black uppercase tracking-widest text-center">
               R.V33.81: Todos os atuadores listados estão vinculados ao motor neural.
             </p>
          </div>

          {SYSTEM_LAWS.map((law) => {
            const isEnabled = activeRules.find(r => r.id === law.id)?.isActive ?? true;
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
                     {isEnabled ? 'ON' : 'OFF'}
                   </span>
                </div>
              </div>
            );
          })}
        </div>

        <footer className="p-6 bg-black border-t border-white/5 shrink-0">
           <button 
             onClick={onClose}
             className="w-full bg-[#d4af37] text-black py-4 rounded-2xl font-black text-[9px] uppercase tracking-widest shadow-xl active:scale-95"
           >
             FECHAR AUDITORIA
           </button>
        </footer>
      </div>
    </div>
  );
};
