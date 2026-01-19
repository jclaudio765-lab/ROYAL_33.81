
import React, { useState } from 'react';

interface QAItem {
  q: string;
  a: string;
}

const QA_DATA: QAItem[] = [
  {
    q: "O que é a Auditoria DNA Master?",
    a: "É o coração do sistema. A IA escaneia o último número sorteado (gatilho) e busca na Tabela Mestra os pivôs centrais e suas nuances originais. Requer um histórico de 25 giros para ativação total da precisão."
  },
  {
    q: "O que são os Fluxos Crescente e Decrescente?",
    a: "Refere-se à progressão dos terminais (0-9) na grade da mesa. Ex: 22(T2) > 33(T3). O sistema detecta a tendência e projeta o Terminal 4 com cobertura 1v e protege o Terminal oposto (T1) com fichas secas."
  },
  {
    q: "O que significa a Lei do Pivô Central?",
    a: "Garante que o aplicativo mostre exatamente o centro da jogada definida na sua tabela. O HUD não desloca os números; se o alvo é o 28, o 28 aparecerá no centro da célula de sugestão."
  },
  {
    q: "Como o sistema reconhece a Race da mesa?",
    a: "Utilizamos a Roda Europeia Real (ROULETTE_WHEEL). Toda vizinhança (1v, 2v) é calculada com base na posição física real dos números no cilindro, garantindo cobertura orbital perfeita."
  },
  {
    q: "O que é o Protocolo Sovereign (Lei 27)?",
    a: "É o filtro de segurança. Ele impede que o sistema sugira jogadas baseadas em 'sorte' ou estatísticas fracas. Se não houver confluência com o DNA Mestre, o sinal é bloqueado."
  },
  {
    q: "Qual o limite de perda da sessão?",
    a: "O Protocolo de Proteção Imperial monitora seu capital. Se o ROI cair abaixo de -30%, o sistema sugere pausa para evitar exposição a mesas altamente manipuladas."
  }
];

export const QAModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [openIdx, setOpenIdx] = useState<number | null>(null);

  return (
    <div className="fixed inset-0 z-[5500] bg-black/95 backdrop-blur-xl flex items-center justify-center p-6 animate-fade-in">
      <div className="w-full max-w-sm bg-[#0a0a08] border-2 border-[#d4af37]/30 rounded-[48px] overflow-hidden shadow-2xl flex flex-col relative max-h-[85vh]">
        <header className="p-6 border-b border-white/5 bg-white/2 flex justify-between items-center shrink-0">
          <div className="flex flex-col">
            <h2 className="text-[#d4af37] text-xl font-black uppercase italic tracking-tighter">Imperial FAQ</h2>
            <span className="text-white/20 text-[7px] font-black uppercase tracking-[0.3em]">DNA Validado V20.6.0</span>
          </div>
          <button onClick={onClose} className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white/40">✕</button>
        </header>

        <div className="flex-1 overflow-y-auto p-6 space-y-4 no-scrollbar">
          {QA_DATA.map((item, idx) => (
            <div 
              key={idx} 
              className={`border rounded-3xl transition-all duration-300 ${openIdx === idx ? 'bg-[#d4af37]/5 border-[#d4af37]/40' : 'bg-white/2 border-white/10'}`}
            >
              <button 
                onClick={() => setOpenIdx(openIdx === idx ? null : idx)}
                className="w-full p-5 text-left flex justify-between items-center gap-4"
              >
                <span className={`text-[10px] font-black uppercase tracking-tight ${openIdx === idx ? 'text-[#d4af37]' : 'text-white/80'}`}>
                  {item.q}
                </span>
                <span className="text-[#d4af37] text-xs">{openIdx === idx ? '−' : '+'}</span>
              </button>
              
              {openIdx === idx && (
                <div className="px-5 pb-5 animate-slide-down">
                  <p className="text-[9px] text-white/50 font-bold leading-relaxed uppercase italic">
                    {item.a}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>

        <footer className="p-6 bg-black border-t border-white/5 text-center shrink-0">
           <p className="text-white/10 text-[6px] font-black uppercase tracking-[0.5em]">Sovereign Intelligence Unit</p>
           <button 
             onClick={onClose}
             className="w-full mt-4 bg-[#d4af37] text-black py-4 rounded-2xl font-black text-[9px] uppercase tracking-widest shadow-xl active:scale-95"
           >
             ENTENDIDO
           </button>
        </footer>
      </div>
    </div>
  );
};
