
import React from 'react';
import { USER_INSTRUCTIONS_MEMO } from '../constants';

export const InstructionsPanel: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-[5500] bg-black/95 backdrop-blur-3xl flex items-center justify-center p-6 animate-fade-in">
      <div className="w-full max-w-sm bg-[#0a0a08] border-2 border-[#d4af37]/40 rounded-[48px] overflow-hidden shadow-[0_0_80px_rgba(212,175,55,0.15)] flex flex-col relative max-h-[85vh]">
        
        <header className="p-8 border-b border-white/5 bg-white/2 flex justify-between items-center shrink-0">
          <div className="flex flex-col">
            <h2 className="text-[#d4af37] text-xl font-black uppercase italic tracking-tighter">Mural do Dono</h2>
            <span className="text-white/20 text-[7px] font-black uppercase tracking-[0.3em]">Memória Permanente Ativa</span>
          </div>
          <button onClick={onClose} className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white/40 active:scale-90">✕</button>
        </header>

        <div className="flex-1 overflow-y-auto p-8 space-y-6 no-scrollbar">
          <div className="bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-3xl flex items-center gap-4">
             <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
             <p className="text-[8px] text-emerald-500 font-black uppercase leading-relaxed">
               A IA está processando estas regras em tempo real. Elas são a base da soberania do seu software.
             </p>
          </div>

          <div className="space-y-4">
            {USER_INSTRUCTIONS_MEMO.map((instruction, idx) => (
              <div key={idx} className="flex gap-4 group">
                 <div className="flex flex-col items-center">
                    <div className="w-5 h-5 rounded-full border border-[#d4af37]/40 flex items-center justify-center text-[8px] font-black text-[#d4af37] bg-black group-hover:bg-[#d4af37] group-hover:text-black transition-colors">
                      {idx + 1}
                    </div>
                    {idx < USER_INSTRUCTIONS_MEMO.length - 1 && <div className="w-px h-full bg-white/5 mt-2"></div>}
                 </div>
                 <div className="flex-1 pb-4">
                    <p className="text-[10px] text-white/80 font-black uppercase leading-relaxed tracking-tight italic">
                      {instruction}
                    </p>
                 </div>
              </div>
            ))}
          </div>
        </div>

        <footer className="p-8 bg-black border-t border-white/5 flex flex-col gap-4 shrink-0">
           <div className="text-center">
              <span className="text-white/10 text-[6px] font-black uppercase tracking-[0.5em]">Sync Neural V22.6.2 Validado</span>
           </div>
           <button 
             onClick={onClose}
             className="w-full bg-[#d4af37] text-black py-5 rounded-3xl font-black text-[10px] uppercase tracking-widest shadow-xl active:scale-95 transition-all"
           >
             CONFIRMAR SOBERANIA
           </button>
        </footer>
      </div>
    </div>
  );
};
