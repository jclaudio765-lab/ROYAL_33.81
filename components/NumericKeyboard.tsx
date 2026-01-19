
import React, { useState } from 'react';
import { RED_NUMBERS, BLACK_NUMBERS } from '../constants';

interface NumericKeyboardProps {
  onNumberClick: (num: number) => void;
  onBatchSubmit: (nums: number[]) => void;
  onUndo: () => void;
  onClose: () => void;
  compact?: boolean;
}

export const NumericKeyboard: React.FC<NumericKeyboardProps> = ({ onBatchSubmit, onUndo, onClose, compact }) => {
  const [selectedSequence, setSelectedSequence] = useState<number[]>([]);

  const getButtonClass = (num: number) => {
    if (num === 0) return 'bg-[#10b981] hover:bg-[#059669] text-black shadow-[0_0_10px_rgba(16,185,129,0.2)]';
    if (RED_NUMBERS.has(num)) return 'bg-[#ef4444] hover:bg-[#dc2626] text-white';
    if (BLACK_NUMBERS.has(num)) return 'bg-[#0f0e0a] border border-[#d4af37]/20 text-[#f1ece1] hover:bg-[#1c1a12]';
    return 'bg-[#1c1a12] text-[#f1ece1]';
  };

  const handleNumClick = (num: number) => {
    if (selectedSequence.length >= 37) return;
    setSelectedSequence([...selectedSequence, num]);
    if ('vibrate' in navigator) navigator.vibrate(10);
  };

  const removeLast = () => {
    setSelectedSequence(prev => prev.slice(0, -1));
  };

  const rows = [];
  for (let i = 1; i <= 36; i += 3) {
    rows.push([i, i + 1, i + 2]);
  }

  return (
    <div className="flex flex-col gap-1.5 select-none w-full max-w-[280px] animate-scale-in">
      {/* Display da Sequência Selecionada - Ultra Compacto */}
      <div className="bg-black/80 rounded-xl p-2 min-h-[36px] flex flex-wrap gap-1 items-center border border-[#d4af37]/20 shadow-inner">
        {selectedSequence.length === 0 ? (
          <span className="text-[7px] text-[#d4af37]/30 font-black uppercase tracking-[0.2em] w-full text-center">Aguardando Dados...</span>
        ) : (
          selectedSequence.map((n, i) => (
            <div key={i} className={`w-5 h-5 rounded-md flex items-center justify-center text-[9px] font-black text-white shadow-md animate-pop ${RED_NUMBERS.has(n) ? 'bg-[#ef4444]' : n === 0 ? 'bg-[#10b981]' : 'bg-[#1c1a12] border border-white/10'}`}>
              {n}
            </div>
          ))
        )}
      </div>

      <button
        onClick={() => handleNumClick(0)}
        className={`w-full py-1.5 text-sm font-black rounded-xl transition-all active:scale-95 shadow-md ${getButtonClass(0)}`}
      >
        0
      </button>

      <div className="grid grid-cols-3 gap-1">
        {rows.map((row, rowIndex) => (
          <React.Fragment key={rowIndex}>
            {row.map((num) => (
              <button
                key={num}
                onClick={() => handleNumClick(num)}
                className={`py-1.5 text-xs font-black rounded-lg transition-all active:scale-90 shadow-sm flex items-center justify-center ${getButtonClass(num)}`}
              >
                {num}
              </button>
            ))}
          </React.Fragment>
        ))}
      </div>

      {/* BLOCO DE COMANDO TRÍPLICE UNIFICADO R.V33.81 */}
      <div className="mt-1 grid grid-cols-[1fr_1.5fr_1fr] gap-1.5 h-12">
        {/* BOTÃO APAGAR */}
        <button 
          onClick={removeLast}
          disabled={selectedSequence.length === 0}
          className="bg-[#1c1a12] border border-[#d4af37]/10 rounded-2xl text-[#d4af37]/60 flex flex-col items-center justify-center active:bg-black transition-colors disabled:opacity-20 shadow-md"
        >
          <span className="text-sm">↩</span>
          <span className="text-[6px] font-black uppercase tracking-tighter">Apagar</span>
        </button>
        
        {/* BOTÃO INJETAR (COMANDO CENTRAL) */}
        <button 
          onClick={() => {
            if (selectedSequence.length > 0) {
              onBatchSubmit(selectedSequence);
              setSelectedSequence([]);
            }
          }}
          disabled={selectedSequence.length === 0}
          className={`rounded-2xl flex flex-col items-center justify-center transition-all active:scale-95 shadow-xl border-b-2 ${
            selectedSequence.length > 0 
              ? 'bg-gradient-to-r from-[#d4af37] to-[#c5a028] text-black border-[#9a7b1b]' 
              : 'bg-white/5 text-[#d4af37]/20 border-white/5'
          }`}
        >
          <span className="text-[9px] font-black leading-none">
            {selectedSequence.length > 0 ? `INJETAR ${selectedSequence.length}` : 'INJETAR'}
          </span>
          <span className="text-[5px] font-black uppercase tracking-widest mt-0.5">Imperial V33.81</span>
        </button>

        {/* BOTÃO SAIR */}
        <button 
          onClick={onClose}
          className="bg-red-500/10 border border-red-500/20 rounded-2xl text-red-500/60 flex flex-col items-center justify-center active:bg-red-500/20 transition-colors shadow-md"
        >
          <span className="text-sm">✕</span>
          <span className="text-[6px] font-black uppercase tracking-tighter">Sair</span>
        </button>
      </div>

      <style>{`
        @keyframes pop { from { transform: scale(0.8); opacity: 0; } to { transform: scale(1); opacity: 1; } }
        .animate-pop { animation: pop 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards; }
      `}</style>
    </div>
  );
};
