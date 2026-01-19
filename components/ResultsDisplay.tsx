
import React from 'react';
import type { AnalysisResult } from '../types';

interface ResultsDisplayProps {
  result: AnalysisResult | null;
}

export const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ result }) => {
  return (
    <>
      <div className="text-center">
        <div 
          key={result ? result.top1 : 'null'} 
          className="text-7xl font-bold text-emerald-400 animate-fade-in"
        >
          {result ? result.top1 : '-'}
        </div>
      </div>
      <div className="grid grid-cols-4 gap-2 mt-4">
        {result ? (
          result.top4.map((item, index) => (
            <div 
              key={item.num} 
              className="bg-slate-900/70 p-3 text-center rounded-lg animate-fade-in"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="font-bold text-emerald-400 text-xl">{item.num}</div>
              <div className="text-xs text-slate-400">({item.score})</div>
            </div>
          ))
        ) : (
          Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="bg-slate-900/70 p-3 h-16 text-center rounded-lg"></div>
          ))
        )}
      </div>
    </>
  );
};
