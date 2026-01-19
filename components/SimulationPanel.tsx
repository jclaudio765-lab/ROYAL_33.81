
import React from 'react';
import { ROULETTE_WHEEL } from '../constants';
import { AnalysisResult } from '../types';

interface SimulationPanelProps {
  onAddNumber: (num: number) => void;
  result: AnalysisResult | null;
  onExit: () => void;
}

export const SimulationPanel: React.FC<SimulationPanelProps> = ({ onAddNumber, result, onExit }) => {
  
  const simulateRandom = () => {
    const random = ROULETTE_WHEEL[Math.floor(Math.random() * ROULETTE_WHEEL.length)];
    onAddNumber(random);
    if ('vibrate' in navigator) navigator.vibrate(15);
  };

  const simulateGreen = () => {
    if (result && result.sortedScores.length > 0) {
      const luckyIndex = Math.floor(Math.random() * result.sortedScores.length);
      onAddNumber(result.sortedScores[luckyIndex].num);
      if ('vibrate' in navigator) navigator.vibrate([30, 10, 30]);
    } else {
      simulateRandom();
    }
  };

  // Demonstração da Lei 28: Boomerang (Injeta números do Arco Tier para gatilho)
  const simulateBoomerangDemo = () => {
    // Sequência de ativação: 33 -> 27 (Ambos no arco Tier 27-33)
    // Isso deve disparar a Lei 28 no motor
    onAddNumber(33);
    setTimeout(() => {
      onAddNumber(27);
      if ('vibrate' in navigator) navigator.vibrate([100, 50, 100]);
    }, 500);
  };

  return (
    <div className="fixed right-4 top-1/2 -translate-y-1/2 z-[1500] flex flex-col gap-3">
       <div className="bg-blue-600/90 backdrop-blur-md p-4 rounded-[32px] border border-blue-400/50 shadow-[0_0_30px_rgba(59,130,246,0.3)] flex flex-col items-center gap-4 animate-slide-left">
          <div className="flex flex-col items-center">
             <span className="text-[6px] font-black text-white/40 uppercase tracking-[0.3em]">Ambiente</span>
             <span className="text-[9px] font-black text-white uppercase tracking-widest">Simulação</span>
          </div>

          <div className="flex flex-col gap-2">
             <button 
               onClick={simulateRandom}
               className="w-12 h-12 bg-white/10 hover:bg-white/20 rounded-2xl flex items-center justify-center text-xl transition-all active:scale-90 border border-white/5"
               title="Giro Aleatório"
             >
               🎲
             </button>
             <button 
               onClick={simulateBoomerangDemo}
               className="w-12 h-12 bg-amber-500/20 hover:bg-amber-500/40 rounded-2xl flex items-center justify-center text-xl transition-all active:scale-90 border border-amber-500/30"
               title="Demo Boomerang (L28)"
             >
               🪃
             </button>
             <button 
               onClick={simulateGreen}
               className="w-12 h-12 bg-emerald-500/20 hover:bg-emerald-500/40 rounded-2xl flex items-center justify-center text-xl transition-all active:scale-90 border border-emerald-500/30"
               title="Simular Acerto (Green)"
             >
               ✅
             </button>
             <button 
               onClick={onExit}
               className="w-12 h-12 bg-red-600/20 hover:bg-red-600/40 rounded-2xl flex items-center justify-center text-xl transition-all active:scale-90 border border-red-500/30"
               title="Sair da Simulação"
             >
               ✕
             </button>
          </div>
          
          <div className="w-1 h-12 bg-white/5 rounded-full relative overflow-hidden">
             <div className="absolute inset-x-0 bottom-0 bg-blue-400 animate-pulse h-1/2"></div>
          </div>
       </div>
       <style>{`
          .animate-slide-left { animation: slideLeft 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275); }
          @keyframes slideLeft { from { transform: translateX(50px); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
       `}</style>
    </div>
  );
};
