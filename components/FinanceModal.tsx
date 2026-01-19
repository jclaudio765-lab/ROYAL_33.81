
import React, { useState } from 'react';
import { SessionStats } from '../types';

export interface FinanceModalProps {
  stats: SessionStats;
  setStats: React.Dispatch<React.SetStateAction<SessionStats>>;
  onClose: () => void;
}

const CHIP_VALUES = [0.5, 1, 2.5, 5, 10, 25, 50, 125, 250, 500];

export const FinanceModal: React.FC<FinanceModalProps> = ({ stats, setStats, onClose }) => {
  const [localBankroll, setLocalBankroll] = useState(stats.currentBalance.toString());
  
  const handleSave = () => {
    const val = parseFloat(localBankroll);
    if (!isNaN(val)) {
      setStats(prev => ({
        ...prev,
        currentBalance: val,
        initialBankroll: val,
        accuracy: 0
      }));
      onClose();
    }
  };

  const selectChip = (val: number) => {
    setStats(prev => ({ ...prev, chipValue: val }));
    if ('vibrate' in navigator) navigator.vibrate(20);
  };

  const lucroTotal = stats.currentBalance - stats.initialBankroll;

  return (
    <div className="fixed inset-0 z-[2500] bg-black/95 backdrop-blur-xl flex items-center justify-center p-6 animate-fade-in">
      <div className="w-full max-w-sm bg-[#0a0a08] border-2 border-[#d4af37]/30 rounded-[48px] overflow-hidden shadow-2xl flex flex-col relative max-h-[90vh]">
        <header className="p-6 border-b border-white/5 bg-white/2 flex justify-between items-center shrink-0">
          <div className="flex flex-col">
            <h2 className="text-[#d4af37] text-xl font-black uppercase italic tracking-tighter">Gestão Financeira</h2>
            <span className="text-white/20 text-[7px] font-black uppercase tracking-[0.3em]">Imperial Edition V19.8.9</span>
          </div>
          <button onClick={onClose} className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white/40">✕</button>
        </header>

        <div className="p-6 flex-1 overflow-y-auto no-scrollbar flex flex-col gap-6 pb-20">
          {/* MÉTRICAS VERTICAIS */}
          <div className="flex flex-col gap-2">
            <div className="bg-white/5 border border-white/10 p-5 rounded-3xl flex justify-between items-center shadow-md">
              <span className="text-[8px] text-white/40 font-black uppercase tracking-widest">Lucro Total</span>
              <span className={`text-xl font-black ${lucroTotal >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                R$ {lucroTotal.toFixed(2)}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-[9px] text-[#d4af37] font-black uppercase tracking-widest ml-4">Ajustar Banca Atual (R$)</label>
            <div className="flex gap-2">
              <input 
                type="number" 
                value={localBankroll}
                onChange={(e) => setLocalBankroll(e.target.value)}
                className="flex-1 bg-black/50 border border-white/10 rounded-2xl px-6 py-4 text-white font-black text-lg outline-none focus:border-[#d4af37]/50 transition-all text-center"
              />
              <button 
                onClick={handleSave}
                className="bg-[#d4af37] text-black px-4 rounded-2xl font-black text-[9px] uppercase active:scale-95"
              >
                SALVAR
              </button>
            </div>
          </div>

          {/* NOVO SELETOR DE FICHAS DENTRO DO FINANCEIRO */}
          <div className="flex flex-col gap-3">
             <label className="text-[9px] text-[#d4af37] font-black uppercase tracking-widest ml-4">Seletor de Fichas (LTM)</label>
             <div className="grid grid-cols-5 gap-2">
                {CHIP_VALUES.map(val => (
                  <button 
                    key={val}
                    onClick={() => selectChip(val)}
                    className={`h-10 rounded-xl font-black text-[10px] transition-all border flex items-center justify-center ${stats.chipValue === val ? 'bg-[#d4af37] text-black border-[#d4af37]' : 'bg-white/5 text-white/40 border-white/10'}`}
                  >
                    {val >= 100 ? (val/1000).toFixed(1) + 'k' : val}
                  </button>
                ))}
             </div>
          </div>

          <div className="bg-white/2 rounded-3xl border border-white/5 p-5 space-y-4">
             <div className="flex justify-between items-center">
                <span className="text-[8px] text-white/40 font-black uppercase tracking-widest">Greens / Reds</span>
                <span className="text-[10px] font-black">
                   <span className="text-emerald-500">{stats.userGreens}</span>
                   <span className="text-white/20 mx-1">/</span>
                   <span className="text-red-500">{stats.userReds}</span>
                </span>
             </div>
             <div className="w-full h-px bg-white/5"></div>
             <div className="flex justify-between items-center">
                <span className="text-[8px] text-[#d4af37] font-black uppercase tracking-widest">Ficha Ativa</span>
                <span className="text-[12px] text-white font-black">R$ {stats.chipValue}</span>
             </div>
          </div>
        </div>

        <footer className="p-6 bg-black border-t border-white/5 shrink-0">
           <button 
            onClick={onClose}
            className="w-full bg-white/5 text-white/40 py-4 rounded-2xl font-black text-[9px] uppercase tracking-[0.2em] shadow-xl active:scale-95 transition-all"
          >
            VOLTAR AO COMANDO
          </button>
        </footer>
      </div>
    </div>
  );
};
