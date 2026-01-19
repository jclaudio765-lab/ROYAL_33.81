
import React, { useState, useRef, useEffect } from 'react';
import { UnbreakableRule } from '../types';
import { GoogleGenAI } from "@google/genai";

interface UnbreakableRulesPanelProps {
  rules: UnbreakableRule[];
  onClose: () => void;
  onUpdate: (rules: UnbreakableRule[]) => void;
}

export const UnbreakableRulesPanel: React.FC<UnbreakableRulesPanelProps> = ({ rules, onClose, onUpdate }) => {
  const [newRuleText, setNewRuleText] = useState('');
  const [isTraining, setIsTraining] = useState(false);
  const [editingRuleId, setEditingRuleId] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'pt-BR';
      recognition.onresult = (event: any) => {
        let transcript = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        setNewRuleText(transcript);
      };
      recognition.onend = () => setIsListening(false);
      recognitionRef.current = recognition;
    }
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      setIsListening(true);
      recognitionRef.current?.start();
    }
  };

  const handleStartTraining = () => {
    setNewRuleText('');
    setEditingRuleId(null);
    setIsTraining(true);
  };

  const handleEditClick = (rule: UnbreakableRule) => {
    setNewRuleText(rule.text);
    setEditingRuleId(rule.id);
    setIsTraining(true);
  };

  const enactLaw = async () => {
    if (!newRuleText.trim()) return;
    setAiLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `VOCÊ É O TRADUTOR IMPERIAL V2. 
        Transforme o desejo do jogador em um PROTOCOLO DE ATUADOR TÉCNICO.
        REGRAS:
        1. Use termos: IF [Gatilho], THEN [Ação], DAMPING [Redução de Peso], STABILITY [+/- %].
        2. Seja extremamente conciso e imperativo.
        3. Se o desejo for sobre entropia ou caos, use STABILITY.
        4. IMPORTANTE: Ao ser solicitada sobre EVOLUÇÃO, entende-se obrigatoriamente como: MELHORIAS NAS ESTRATÉGIAS PARA ASSERTIVIDADE DO APLICATIVO.
        
        DESEJO DO USUÁRIO: "${newRuleText}"`,
      });

      const processedText = response.text?.trim() || newRuleText;

      if (editingRuleId) {
        const updatedRules = rules.map(r => 
          r.id === editingRuleId ? { ...r, text: `[SYNCED] ${processedText}`, isActive: true } : r
        );
        onUpdate(updatedRules);
        showToast("PROTOCOLO ATUALIZADO");
      } else {
        const learnedRule: UnbreakableRule = {
          id: Date.now().toString(),
          text: `[SYNCED] ${processedText}`,
          isActive: true,
          type: 'USER'
        };
        onUpdate([...rules, learnedRule]);
        showToast("PROTOCOLO SANCIONADO");
      }
      
      setNewRuleText('');
      setEditingRuleId(null);
      setIsTraining(false);
      if ('vibrate' in navigator) navigator.vibrate([100, 30, 100]);
    } catch (e) {
      alert("Erro na Sincronização Neural.");
    } finally {
      setAiLoading(false);
    }
  };

  const toggleRule = (id: string, active: boolean) => {
    const updated = rules.map(r => r.id === id ? { ...r, isActive: active } : r);
    onUpdate(updated);
    showToast(active ? "LEI REATIVADA" : "LEI REVOGADA");
    if ('vibrate' in navigator) navigator.vibrate(20);
  };

  const revokeRule = (id: string) => {
    const rule = rules.find(r => r.id === id);
    if (!rule) return;
    
    if (!rule.isActive && rule.type === 'USER') {
      if (confirm("Deseja EXCLUIR permanentemente este protocolo?")) {
        onUpdate(rules.filter(r => r.id !== id));
        showToast("PROTOCOLO EXCLUÍDO");
      }
      return;
    }

    const msg = rule.type === 'SYSTEM' 
      ? "ADVERTÊNCIA: Revogar esta lei fará com que o motor a ignore totalmente. Confirmar suspensão?" 
      : "Revogar lei? Ela será esmaecida e o motor de sugestões deixará de considerá-la imediatamente.";
      
    if (confirm(msg)) {
      toggleRule(id, false);
    }
  };

  return (
    <div className="fixed inset-0 z-[5000] bg-[#0a0a08]/98 backdrop-blur-3xl flex flex-col font-sans animate-fade-in overflow-hidden">
      {/* Toast de Feedback */}
      {toast && (
        <div className="fixed top-10 left-1/2 -translate-x-1/2 z-[6000] bg-emerald-500 text-black px-6 py-3 rounded-full font-black text-[10px] uppercase tracking-widest shadow-2xl animate-bounce">
          {toast}
        </div>
      )}

      <div className="p-6 border-b border-[#d4af37]/30 flex justify-between items-center bg-black/40">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-[#d4af37] rounded-lg flex items-center justify-center text-black shadow-[0_0_15px_rgba(212,175,55,0.4)]">
            <span className="text-xl">⚖️</span>
          </div>
          <div className="flex flex-col">
            <h2 className="text-[#d4af37] text-[11px] font-black uppercase tracking-[0.3em]">Imperial Rules Panel</h2>
            <span className="text-white/20 text-[7px] font-black uppercase tracking-[0.2em]">Soberania de Atuadores</span>
          </div>
        </div>
        <button onClick={onClose} className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white/40 active:scale-90 transition-all">✕</button>
      </div>

      <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6 items-center no-scrollbar pb-32">
        {!isTraining && (
          <div className="w-full max-w-sm flex flex-col gap-4">
            <button 
              onClick={handleStartTraining} 
              className="w-full bg-[#d4af37] text-black py-6 rounded-[32px] text-[10px] font-black uppercase tracking-[0.2em] shadow-2xl active:scale-95 transition-all border-b-4 border-[#c5a028]"
            >
              + NOVO PROTOCOLO SEMÂNTICO
            </button>
          </div>
        )}

        {isTraining && (
          <div className="w-full max-w-sm flex flex-col gap-4 animate-scale-in">
            <div className="bg-[#1c1a12] border-2 border-[#d4af37] rounded-[44px] p-6 shadow-[0_0_60px_rgba(212,175,55,0.1)] relative overflow-hidden">
              {aiLoading && (
                <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-10 flex flex-col items-center justify-center gap-4">
                   <div className="w-12 h-12 border-2 border-[#d4af37]/20 border-t-[#d4af37] rounded-full animate-spin"></div>
                   <span className="text-[8px] font-black text-[#d4af37] uppercase animate-pulse">Codificando Protocolo...</span>
                </div>
              )}
              
              <div className="flex justify-between items-center mb-6 px-2">
                 <span className="text-[9px] font-black text-[#d4af37] uppercase tracking-widest">
                   {editingRuleId ? 'Ajustar Intenção' : 'Nova Estratégia'}
                 </span>
                 <button onClick={() => setIsTraining(false)} className="text-white/20 text-[8px] font-black uppercase">Cancelar</button>
              </div>
              
              <textarea 
                value={newRuleText}
                onChange={(e) => setNewRuleText(e.target.value)}
                placeholder="Ex: 'Quando vier tal número, proteja tal setor...'"
                className="w-full bg-black/50 rounded-3xl p-5 text-[12px] h-32 text-white border border-white/5 outline-none focus:border-[#d4af37]/30 transition-all mb-4 no-scrollbar"
              />

              <div className="flex flex-col gap-3">
                 <div className="flex gap-2">
                    <button 
                      onClick={toggleListening} 
                      className={`flex-1 py-4 rounded-2xl font-black text-[9px] uppercase transition-all ${isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-white/5 text-white/40 border border-white/10'}`}
                    >
                      {isListening ? '🎙️ ESCUTANDO' : '🎙️ DITAR'}
                    </button>
                    <button 
                      onClick={enactLaw} 
                      disabled={aiLoading || !newRuleText.trim()} 
                      className="flex-[2] bg-[#d4af37] text-black rounded-2xl font-black text-[9px] uppercase shadow-xl disabled:opacity-30 active:scale-95 transition-all"
                    >
                      SANCIONAR
                    </button>
                 </div>
              </div>
            </div>
          </div>
        )}

        <div className="w-full max-w-sm space-y-4">
          {rules.map(rule => (
            <div 
              key={rule.id} 
              className={`p-6 rounded-[36px] border transition-all duration-1000 flex items-start justify-between gap-4 ${rule.isActive ? 'bg-[#11110f] border-[#d4af37]/50 shadow-[0_10px_30px_rgba(0,0,0,0.5)]' : 'bg-black/20 border-white/5 opacity-10 grayscale blur-[3px] scale-95 pointer-events-none'}`}
              style={!rule.isActive ? { pointerEvents: 'auto' } : {}}
            >
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                   <div className={`w-2 h-2 rounded-full ${rule.isActive ? (rule.text.includes('[SYNCED]') ? 'bg-emerald-400' : 'bg-[#d4af37]') : 'bg-red-900 shadow-none'} shadow-[0_0_10px_currentColor]`}></div>
                   <span className={`text-[8px] font-black uppercase tracking-widest ${rule.isActive ? (rule.text.includes('[SYNCED]') ? 'text-emerald-400' : 'text-[#d4af37]') : 'text-red-900'}`}>
                     {!rule.isActive ? 'PROTOCOLO SUSPENSO' : (rule.text.includes('[SYNCED]') ? 'SINC IMPERIAL' : 'LEI ORIGINÁRIA')}
                   </span>
                </div>
                <p className={`text-[11px] font-black uppercase leading-tight tracking-tight italic transition-all duration-500 ${rule.isActive ? 'text-white' : 'text-white/20 line-through decoration-red-900/60'}`}>
                  {rule.text.replace('[SYNCED] ', '')}
                </p>
                
                <div className="flex gap-4 mt-4">
                  {rule.isActive ? (
                    <>
                      <button 
                        onClick={() => handleEditClick(rule)}
                        className="text-[8px] font-black text-[#d4af37]/40 uppercase tracking-widest hover:text-[#d4af37]"
                      >
                        REFINAR
                      </button>
                      <button 
                        onClick={() => revokeRule(rule.id)}
                        className="text-[8px] font-black text-red-500/40 uppercase tracking-widest hover:text-red-500"
                      >
                        REVOGAR
                      </button>
                    </>
                  ) : (
                    <button 
                      onClick={() => toggleRule(rule.id, true)}
                      className="text-[8px] font-black text-emerald-500 uppercase tracking-[0.2em] px-4 py-2 bg-emerald-500/10 rounded-xl border border-emerald-500/20 active:bg-emerald-500 active:text-black transition-all"
                    >
                      REATIVAR LEI
                    </button>
                  )}
                  {!rule.isActive && rule.type === 'USER' && (
                    <button 
                      onClick={() => revokeRule(rule.id)}
                      className="text-[8px] font-black text-red-500/30 uppercase tracking-widest ml-auto"
                    >
                      EXCLUIR
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
