
import React from 'react';
import { ROULETTE_WHEEL, RED_NUMBERS } from '../constants';

interface WheelHeatmapProps {
  predictions: number[];
  strategicPoints: any[];
  lastNumber: number | null;
}

export const WheelHeatmap: React.FC<WheelHeatmapProps> = ({ predictions, strategicPoints, lastNumber }) => {
  // Mapeia a intensidade de cada número baseado em quantas vezes ele aparece nos strategicPoints
  const intensityMap = React.useMemo(() => {
    const map: Record<number, number> = {};
    strategicPoints.forEach(p => {
      const nums = [p.anchor, ...(p.neighbors || [])];
      nums.forEach(n => {
        map[n] = (map[n] || 0) + (p.origins?.length || 1);
      });
    });
    return map;
  }, [strategicPoints]);

  return (
    <div className="w-full flex flex-col gap-1.5 mt-2 animate-fade-in">
      <div className="flex items-center justify-between px-2">
         <span className="text-[6px] font-black text-white/20 uppercase tracking-[0.4em]">Visual Race Map</span>
         <span className="text-[6px] font-black text-[#d4af37] uppercase tracking-widest italic">Análise de Impacto</span>
      </div>
      
      <div className="relative w-full overflow-x-auto no-scrollbar pb-2">
        <div className="flex gap-0.5 px-2 min-w-max h-12 items-end">
          {ROULETTE_WHEEL.map((num, idx) => {
            const intensity = intensityMap[num] || 0;
            const isPredicted = predictions.includes(num);
            const isLast = lastNumber === num;
            const isZero = num === 0;
            const isRed = RED_NUMBERS.has(num);

            // Níveis de brilho baseados na intensidade
            const glowClass = intensity >= 3 ? 'shadow-[0_0_20px_#d4af37]' : intensity >= 2 ? 'shadow-[0_0_10px_#d4af37]' : '';
            const heightClass = intensity >= 3 ? 'h-full' : intensity >= 2 ? 'h-[90%]' : isPredicted ? 'h-[80%]' : 'h-[60%]';

            return (
              <div 
                key={idx}
                className={`
                  relative flex flex-col items-center justify-end w-6 transition-all duration-700
                  ${isPredicted ? 'opacity-100' : 'opacity-20'}
                  ${heightClass}
                `}
              >
                {/* Indicador de Último Número */}
                {isLast && (
                  <div className="absolute -top-3 w-1.5 h-1.5 bg-white rounded-full shadow-[0_0_10px_white] animate-bounce" />
                )}

                {/* Célula do Número */}
                <div className={`
                  w-full rounded-t-md flex items-center justify-center text-[8px] font-black transition-all duration-500
                  ${isPredicted ? 'border-t-2 border-[#d4af37] text-white' : 'text-white/40'}
                  ${isZero ? 'bg-emerald-600' : isRed ? 'bg-red-600' : 'bg-zinc-900'}
                  ${glowClass}
                  h-full
                `}>
                  {num}
                </div>

                {/* Badge de Multi-Confluência */}
                {intensity >= 2 && (
                  <div className="absolute -bottom-1 flex gap-0.5">
                    <div className="w-1 h-1 bg-[#d4af37] rounded-full animate-pulse"></div>
                    {intensity >= 3 && <div className="w-1 h-1 bg-[#d4af37] rounded-full animate-pulse delay-75"></div>}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
