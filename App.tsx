
/**
 * [DIRETRIZ OBRIGATÓRIA]: O sistema deverá utilizar apenas as últimas 12 rodadas para simular as jogadas 
 * e definir a porcentagem de acertos e erros e para as demais funcionalidades previstas no código.
 * 
 * [DIRETRIZ FINANCEIRA]: O sistema de cálculo financeiro deverá somar todas as fichas apostadas e 
 * descontar do saldo da conta imediatamente após o jogador confirmar a entrada, e deverá multiplicar 
 * a ficha vencedora/assertiva por 36x em caso de acerto (Green).
 * 
 * [SISTEMA DE NOMENCLATURA]: Todas as atualizações do aplicativo serão descritas da forma atual:
 * R de Royal, V de versão + número da versão do software (Ex: R.V33.81).
 */

import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { MASTER_DNA_TABLE, SYSTEM_LAWS, ROULETTE_WHEEL } from './constants.ts';
import type { AnalysisResult, SessionStats, KnowledgeBase } from './types.ts';
import { VisionScanner } from './components/VisionScanner.tsx';
import { FloatingFooter } from './components/FloatingFooter.tsx';
import { NumericKeyboard } from './components/NumericKeyboard.tsx';
import { CasinoPortal } from './components/CasinoPortal.tsx';
import { MemoryCheckout } from './components/MemoryCheckout.tsx';
import { FinanceModal } from './components/FinanceModal.tsx';
import { InstructionsPanel } from './components/InstructionsPanel.tsx';
import { KnowledgeUploader } from './components/KnowledgeUploader.tsx';
import { UnbreakableRulesPanel } from './components/UnbreakableRulesPanel.tsx';
import { QAModal } from './components/QAModal.tsx';
import { TableManager } from './components/TableManager.tsx';
import { NeuralSync } from './components/NeuralSync.tsx';
import { calculateMathAnalysis, getCircularDistance } from './services/rouletteAnalyzer.ts';
import { getTableProfile, saveTableProfile, TableExperience } from './services/database.ts';

const ACTIVE_PROFILE_KEY = 'royal_active_profile_v33_81';
const KB_STORAGE_KEY = 'royal_kb_v33_81';
const ENGINE_STATUS_KEY = 'royal_engine_v33_81';

const RoyalEngine: React.FC<{ onHardReset: () => void }> = ({ onHardReset }) => {
  const [numbers, setNumbers] = useState<number[]>([]);
  const [activeProfile, setActiveProfile] = useState<string>(() => localStorage.getItem(ACTIVE_PROFILE_KEY) || 'default');
  const [activeProfileName, setActiveProfileName] = useState('PADRÃO');
  
  const [isEngineActive, setIsEngineActive] = useState<boolean>(() => localStorage.getItem(ENGINE_STATUS_KEY) === 'true');
  const [isFirstLaunch, setIsFirstLaunch] = useState(true);
  const [bootProgress, setBootProgress] = useState(0);
  const [bootStatus, setBootStatus] = useState("Iniciando Atuadores...");
  
  const [isQuickInputOpen, setIsQuickInputOpen] = useState(false);
  const [showCasinoInput, setShowCasinoInput] = useState(false);
  const [isExternalMode, setIsExternalMode] = useState(false);
  const [lastFeedback, setLastFeedback] = useState<'green' | 'red' | null>(null);
  const [playConfirmed, setPlayConfirmed] = useState(false);
  const [isHUDExpanded, setIsHUDExpanded] = useState(true);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [isAiThinking, setIsAiThinking] = useState(false);

  const [isServiceMenuOpen, setIsServiceMenuOpen] = useState(false);
  const [isTrainingOpen, setIsTrainingOpen] = useState(false);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [isNeuralSyncOpen, setIsNeuralSyncOpen] = useState(false);
  const [scannerMode, setScannerMode] = useState<'CAMERA' | 'PRINT'>('CAMERA');
  const [isRulesOpen, setIsRulesOpen] = useState(false);
  const [isFinanceOpen, setIsFinanceOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isQAOpen, setIsQAOpen] = useState(false);
  const [isTableManagerOpen, setIsTableManagerOpen] = useState(false);
  const [isInstructionsOpen, setIsInstructionsOpen] = useState(false);

  const [knowledgeBase, setKnowledgeBase] = useState<KnowledgeBase>(() => {
    try {
      const saved = localStorage.getItem(KB_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return { insights: [], tendencyTable: MASTER_DNA_TABLE, unbreakableRules: SYSTEM_LAWS, lawPerformance: {}, lastUpdated: 0 };
  });

  const [stats, setStats] = useState<SessionStats>(() => {
    return { 
      greens: 0, 
      reds: 0, 
      userGreens: 0, 
      userReds: 0, 
      total: 0, 
      accuracy: 0, 
      consecutiveReds: 0, 
      bankroll: 1000, 
      initialBankroll: 1000, 
      chipValue: 1, 
      currentBalance: 1000, 
      pauseCount: 0,
      hitHistory: [] 
    };
  });

  useEffect(() => {
    localStorage.setItem(KB_STORAGE_KEY, JSON.stringify(knowledgeBase));
  }, [knowledgeBase]);

  useEffect(() => {
    localStorage.setItem(ENGINE_STATUS_KEY, isEngineActive.toString());
  }, [isEngineActive]);

  useEffect(() => {
    const loadProfile = async () => {
      const profile = await getTableProfile(activeProfile);
      if (profile) setActiveProfileName(profile.name);
    };
    loadProfile();
  }, [activeProfile]);

  useEffect(() => {
    const interval = setInterval(() => {
      setBootProgress(prev => {
        if (prev >= 100) { 
          clearInterval(interval); 
          const loader = document.getElementById('initial-loader');
          if (loader) { loader.style.opacity = '0'; setTimeout(() => loader.remove(), 800); }
          setTimeout(() => setIsFirstLaunch(false), 200);
          return 100; 
        }
        if (prev === 50) setBootStatus("Protocolo Seco Ativo (V33.81)...");
        if (prev === 80) setBootStatus("Protocolo Imperial Soberano.");
        return prev + 10;
      });
    }, 30);
    return () => clearInterval(interval);
  }, []);

  const processNewNumber = useCallback((num: number, currentNumbers: number[], currentStats: SessionStats, currentResult: AnalysisResult | null, isConfirmationActive: boolean, currentKB: KnowledgeBase) => {
    let { userGreens, userReds, consecutiveReds, currentBalance, hitHistory } = currentStats;
    let currentHit = false;
    let nextLawPerformance = { ...(currentKB.lawPerformance || {}) };

    const slidingHistory = [num, ...currentNumbers].slice(0, 12);

    if (currentResult && currentResult.sortedScores && currentResult.sortedScores.length > 0) {
      const isHit = currentResult.sortedScores.some(suggestion => {
        const dist = getCircularDistance(num, suggestion.num);
        return dist <= (suggestion.spread || 0);
      });

      const lawsInvolved = Array.from(new Set(currentResult.sortedScores.flatMap(s => s.origins)));
      lawsInvolved.forEach(origin => {
        const baseLawId = origin.startsWith('L') ? 'l' + origin.slice(1).split('.')[0] : (origin.startsWith('CV') ? 'l13' : origin);
        const history = nextLawPerformance[baseLawId] || [];
        const isLawCorrect = currentResult.sortedScores
          .filter(s => s.origins.includes(origin))
          .some(s => getCircularDistance(num, s.num) <= s.spread);
        nextLawPerformance[baseLawId] = [...history, isLawCorrect ? 1 : 0].slice(-12);
      });

      if (isHit) { 
        consecutiveReds = 0; 
        setLastFeedback('green'); 
        currentHit = true;
        if (isConfirmationActive) {
          userGreens++; 
          currentBalance += currentStats.chipValue * 36;
        }
      } else { 
        consecutiveReds++; 
        setLastFeedback('red'); 
        currentHit = false;
        if (isConfirmationActive) userReds++; 
      }
      
      hitHistory = [...hitHistory, currentHit].slice(-12);
    }

    const systemGreens = hitHistory.filter(h => h).length;
    const sessionAccuracy = hitHistory.length > 0 ? Math.round((systemGreens / hitHistory.length) * 100) : 0;

    const updatedKB = { ...currentKB, lawPerformance: nextLawPerformance };
    const nextResult = calculateMathAnalysis(slidingHistory, updatedKB, consecutiveReds, sessionAccuracy);
    
    return {
      nextNumbers: slidingHistory,
      nextResult,
      nextStats: { ...currentStats, greens: systemGreens, reds: hitHistory.filter(h => !h).length, userGreens, userReds, total: hitHistory.length, consecutiveReds, accuracy: sessionAccuracy, currentBalance, hitHistory },
      updatedKB
    };
  }, []);

  const addNumbers = useCallback((newNums: number[]) => {
    setNumbers(prevNums => {
      let tempNumbers = [...prevNums];
      let tempStats = { ...stats };
      let tempResult = analysisResult;
      let isConfirmationPending = playConfirmed;
      let tempKB = { ...knowledgeBase };

      for (const num of newNums) {
        const step = processNewNumber(num, tempNumbers, tempStats, tempResult, isConfirmationPending, tempKB);
        tempNumbers = step.nextNumbers;
        tempStats = step.nextStats;
        tempResult = step.nextResult;
        tempKB = step.updatedKB;
        isConfirmationPending = false; 
      }

      setStats(tempStats);
      setAnalysisResult(tempResult);
      setKnowledgeBase(tempKB);
      setPlayConfirmed(false);
      
      saveTableProfile({
        id: activeProfile,
        name: activeProfileName,
        accuracy: tempStats.accuracy,
        totalSpins: tempStats.total,
        lastWeights: tempResult?.dynamicWeights || {},
        detectedTraps: [],
        lastUpdated: Date.now()
      });

      return tempNumbers;
    });
  }, [stats, analysisResult, processNewNumber, activeProfile, activeProfileName, playConfirmed, knowledgeBase]);

  const handleToggleConfirm = useCallback(() => {
    if (!analysisResult || analysisResult.strategy.type === 'BLOCK') return;
    setPlayConfirmed(prev => {
      const nextState = !prev;
      const totalChipsBet = analysisResult.sortedScores.reduce((acc, curr) => acc + (curr.spread * 2 + 1), 0);
      const betCost = totalChipsBet * stats.chipValue;
      
      setStats(current => ({ 
        ...current, 
        currentBalance: nextState ? current.currentBalance - betCost : current.currentBalance + betCost 
      }));
      return nextState;
    });
  }, [analysisResult, stats.chipValue]);

  const confidenceValue = stats.accuracy || 0;
  const signalHeight = `${Math.min(confidenceValue, 100)}%`;
  const signalColor = confidenceValue < 20 ? 'bg-red-500' : confidenceValue < 40 ? 'bg-yellow-500' : 'bg-emerald-500';
  const signalTextClass = confidenceValue < 20 ? 'text-red-500' : confidenceValue < 40 ? 'text-yellow-500' : 'text-emerald-500';

  return (
    <div className="fixed inset-0 text-[#f1ece1] overflow-hidden flex font-sans select-none bg-[#050505]">
      {!isFirstLaunch && (
        <div className="fixed left-4 bottom-8 z-[2000] flex flex-col gap-6 animate-slide-right items-center">
          <div className="flex flex-col items-center gap-2 mb-2">
             <div className="flex flex-col items-center">
                <span className={`text-[22px] font-black italic leading-none drop-shadow-[0_4px_8_rgba(0,0,0,0.9)] ${signalTextClass} transition-colors duration-500`}>
                   {confidenceValue}
                </span>
                <span className="text-[8px] font-black text-white/30 uppercase tracking-widest mt-0.5">%</span>
             </div>
             <div className="w-[12px] h-[180px] bg-white/5 rounded-full overflow-hidden flex flex-col-reverse relative border border-white/10 shadow-lg">
                <div 
                   className={`w-full ${signalColor} transition-all duration-1000 ease-out shadow-[0_0_25px_currentColor] opacity-60`}
                   style={{ height: signalHeight }}
                />
                <div className="absolute inset-0 pointer-events-none opacity-30 bg-[linear-gradient(0deg,transparent_0%,rgba(255,255,255,0.4)_50%,transparent_100%)] h-[20%] animate-scan-status-vertical"></div>
             </div>
             <span className="text-[6px] font-black text-white/20 uppercase tracking-[0.2em] mt-1">SINC 12G</span>
          </div>

          <div className="flex flex-col gap-4">
            <button onClick={() => setIsHUDExpanded(!isHUDExpanded)} className="w-14 h-14 bg-black/40 border-2 border-[#d4af37]/40 rounded-2xl flex items-center justify-center text-[#d4af37] shadow-lg backdrop-blur-md active:scale-95 transition-all">
              <span>{isHUDExpanded ? '▲' : '▼'}</span>
            </button>
            <button onClick={() => setIsQuickInputOpen(true)} className="w-14 h-14 bg-black/40 border-2 border-[#d4af37]/40 rounded-2xl flex items-center justify-center text-2xl text-[#d4af37] shadow-lg backdrop-blur-md active:scale-95 transition-all">
              ⌨️
            </button>
            <button onClick={() => setIsServiceMenuOpen(true)} className="w-14 h-14 bg-black/40 border-2 border-[#d4af37]/40 rounded-2xl flex items-center justify-center text-2xl text-[#d4af37] shadow-lg backdrop-blur-md active:scale-95 transition-all">
              ☰
            </button>
          </div>
        </div>
      )}

      {/* Menus e Modais */}
      <div className={`fixed inset-0 z-[5000] bg-black/70 backdrop-blur-sm transition-opacity duration-300 ${isServiceMenuOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} onClick={() => setIsServiceMenuOpen(false)}>
        <div className={`absolute top-0 right-0 bottom-0 w-[300px] bg-[#0a0a08] border-l-2 border-[#d4af37]/30 shadow-2xl flex flex-col transition-transform duration-500 ${isServiceMenuOpen ? 'translate-x-0' : 'translate-x-full'}`} onClick={e => e.stopPropagation()}>
           <header className="p-8 border-b border-white/5 bg-white/2">
               <h2 className="text-[#d4af37] text-xl font-black uppercase italic tracking-tighter">Imperial Hub</h2>
               <p className="text-white/20 text-[6px] font-black uppercase tracking-widest mt-2 leading-tight">R.V33.81 Auditor Ready.</p>
           </header>
           <div className="p-6 grid grid-cols-2 gap-3 overflow-y-auto no-scrollbar">
              {[
                { label: "PORTAL WEB", action: () => { setShowCasinoInput(true); setIsExternalMode(false); }, icon: "🌐" },
                { label: isExternalMode ? "RESTAURAR PORTAL" : "MODO EXTERNO", action: () => setIsExternalMode(!isExternalMode), icon: "☕" },
                { label: `MESAS: ${activeProfileName}`, action: () => setIsTableManagerOpen(true), icon: "🎰" },
                { label: "IA CAMERA", action: () => { setScannerMode('CAMERA'); setIsScannerOpen(true); }, icon: "📸" },
                { label: "PRINT SCAN", action: () => { setScannerMode('PRINT'); setIsScannerOpen(true); }, icon: "🖼️" },
                { label: "VINCULAR TELA", action: () => setIsNeuralSyncOpen(true), icon: "👁️‍🗨️" },
                { label: "PAINEL LEIS", action: () => setIsRulesOpen(true), icon: "⚖️" },
                { label: "EDITOR DNA", action: () => setIsTrainingOpen(true), icon: "🧬" },
                { label: `BANCA (R$${stats.chipValue})`, action: () => setIsFinanceOpen(true), icon: "💰" },
                { label: "AUDITORIA", action: () => setIsCheckoutOpen(true), icon: "🧠" },
                { label: "INSTRUÇÕES", action: () => setIsInstructionsOpen(true), icon: "📜" },
                { label: "SUPORTE QA", action: () => setIsQAOpen(true), icon: "❓" },
              ].map((btn, i) => (
                <button key={i} onClick={() => { btn.action(); setIsServiceMenuOpen(false); }} className={`h-28 rounded-3xl flex flex-col items-center justify-center gap-2 border border-white/10 ${btn.label === "MODO EXTERNO" || btn.label === "RESTAURAR PORTAL" ? 'bg-amber-900/10 border-amber-500/30' : 'bg-white/5'} text-white/60 hover:border-[#d4af37]/40 active:scale-95 transition-all`}>
                  <span className="text-2xl">{btn.icon}</span>
                  <span className="text-[7px] font-black uppercase tracking-widest text-center px-2">{btn.label}</span>
                </button>
              ))}
           </div>
           <footer className="p-6 mt-auto border-t border-white/5 flex flex-col gap-2">
              <button onClick={() => { setIsEngineActive(!isEngineActive); setIsServiceMenuOpen(false); }} className={`w-full py-4 rounded-2xl font-black text-[9px] uppercase tracking-widest transition-all ${isEngineActive ? 'bg-emerald-600 text-black' : 'bg-zinc-800 text-white/40'}`}>
                {isEngineActive ? 'MOTOR ONLINE' : 'MOTOR OFFLINE'}
              </button>
           </footer>
        </div>
      </div>

      <div className="flex-1 relative bg-[#050505]">
        <CasinoPortal showInput={showCasinoInput} setShowInput={setShowCasinoInput} isResilientMode={false} isExternalMode={isExternalMode} />
      </div>

      <FloatingFooter result={analysisResult} visible={!isFirstLaunch} stats={stats} isEngineOff={!isEngineActive} numbersCount={numbers.length} isExpanded={isHUDExpanded} setIsHUDExpanded={setIsHUDExpanded} isAiThinking={isAiThinking} playConfirmed={playConfirmed} onToggleConfirm={handleToggleConfirm} lastFeedback={lastFeedback} />
      
      {isScannerOpen && <VisionScanner mode={scannerMode} onClose={() => setIsScannerOpen(false)} onResult={ns => addNumbers(ns)} />}
      {isNeuralSyncOpen && <NeuralSync onDataFound={ns => addNumbers(ns)} onClose={() => setIsNeuralSyncOpen(false)} />}
      {isRulesOpen && <UnbreakableRulesPanel rules={knowledgeBase.unbreakableRules || []} onClose={() => setIsRulesOpen(false)} onUpdate={rs => setKnowledgeBase(p => ({...p, unbreakableRules: rs}))} />}
      {isTrainingOpen && <KnowledgeUploader onClose={() => setIsTrainingOpen(false)} onTableLearned={t => setKnowledgeBase(p => ({...p, tendencyTable: t}))} initialTable={knowledgeBase.tendencyTable || MASTER_DNA_TABLE} />}
      {isInstructionsOpen && <InstructionsPanel onClose={() => setIsInstructionsOpen(false)} />}
      {isFinanceOpen && <FinanceModal stats={stats} setStats={setStats} onClose={() => setIsFinanceOpen(false)} />}
      {isCheckoutOpen && <MemoryCheckout knowledgeBase={knowledgeBase} stats={stats} numbers={numbers} result={analysisResult} onClose={() => setIsCheckoutOpen(false)} />}
      {isQAOpen && <QAModal onClose={() => setIsQAOpen(false)} />}
      {isTableManagerOpen && <TableManager activeId={activeProfile} onSelect={(id) => { setActiveProfile(id); localStorage.setItem(ACTIVE_PROFILE_KEY, id); }} onClose={() => setIsTableManagerOpen(false)} />}
      {isQuickInputOpen && <div className="fixed inset-0 z-[6100] bg-black/80 flex items-center justify-center animate-fade-in"><NumericKeyboard onBatchSubmit={ns => { addNumbers(ns); setIsQuickInputOpen(false); }} onClose={() => setIsQuickInputOpen(false)} onUndo={() => {}} onNumberClick={() => {}} /></div>}

      {isFirstLaunch && (
        <div className="fixed inset-0 z-[9000] bg-[#050505] flex flex-col items-center justify-center p-12 text-center">
          <div className="w-32 h-32 bg-[#d4af37]/10 rounded-[40px] flex items-center justify-center text-5xl border border-[#d4af37]/30 animate-pulse mb-8">👑</div>
          <h1 className="text-[#d4af37] text-3xl font-black mb-4 tracking-tighter italic uppercase">R.V33.81</h1>
          <p className="text-white/40 text-[8px] font-black uppercase tracking-[0.3em] mb-8">System Audit Ready.</p>
          <div className="w-48 h-1 bg-white/5 rounded-full overflow-hidden mb-4"><div className="h-full bg-[#d4af37] transition-all" style={{ width: `${bootProgress}%` }}></div></div>
          <span className="text-white/40 text-[8px] font-black uppercase tracking-widest">{bootStatus}</span>
        </div>
      )}

      <style>{`
        @keyframes scan-status-vertical { 
          0% { transform: translateY(300%); } 
          100% { transform: translateY(-400%); } 
        }
        .animate-scan-status-vertical { animation: scan-status-vertical 4s linear infinite; }
      `}</style>
    </div>
  );
};

const App: React.FC = () => {
  const handleHardReset = useCallback(() => {
    localStorage.clear();
    const request = indexedDB.deleteDatabase('RoyalSovereignDB');
    const finalize = () => {
      if ('vibrate' in navigator) navigator.vibrate([200, 100, 200]);
      window.location.reload();
    };
    request.onsuccess = finalize;
    request.onerror = finalize;
    request.onblocked = finalize;
    setTimeout(finalize, 800);
  }, []);

  return <RoyalEngine onHardReset={handleHardReset} />;
};

export default App;
