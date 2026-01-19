
import React from 'react';
import type { HistoryItem } from '../types';

interface HistoryDisplayProps {
  history: HistoryItem[];
}

export const HistoryDisplay: React.FC<HistoryDisplayProps> = ({ history }) => {
  return (
    <div className="max-h-64 overflow-y-auto space-y-2 pr-2">
      {history.length > 0 ? (
        history.map((item) => (
          <div key={item.id} className="bg-slate-900/70 p-3 rounded-xl border border-slate-800 flex justify-between items-center group hover:border-slate-600 transition-colors">
            <div className="flex -space-x-1 overflow-hidden max-w-[120px]">
              {item.inputNumbers.slice(-3).map((num, i) => (
                <div key={i} className="w-6 h-6 rounded-full border border-slate-950 bg-slate-800 flex items-center justify-center text-[10px] font-bold">
                  {num}
                </div>
              ))}
            </div>
            <div className="text-right">
              <div className="text-[10px] text-slate-500 uppercase font-bold">Sugestão</div>
              <div className="flex items-center gap-2">
                <span className="font-black text-emerald-400 text-lg">{item.top1}</span>
                <span className="text-slate-700 text-xs">|</span>
                <span className="text-amber-400 font-bold text-xs">{item.top4}</span>
              </div>
            </div>
          </div>
        ))
      ) : (
        <p className="text-slate-600 text-center py-6 text-sm italic">Sessão iniciada agora.</p>
      )}
    </div>
  );
};
