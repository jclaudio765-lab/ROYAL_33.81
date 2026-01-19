
import React, { useState, useRef, useEffect } from 'react';
import { runAiVisionScan } from '../services/rouletteAnalyzer';
import { RED_NUMBERS } from '../constants';

interface NeuralSyncProps {
  onDataFound: (numbers: number[]) => void;
  onClose: () => void;
}

export const NeuralSync: React.FC<NeuralSyncProps> = ({ onDataFound, onClose }) => {
  const [isActive, setIsActive] = useState(false);
  const [status, setStatus] = useState("SISTEMA STANDBY");
  const [isScanning, setIsScanning] = useState(false);
  const [detectedNums, setDetectedNums] = useState<number[]>([]);
  const [showValidation, setShowValidation] = useState(false);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    return () => {
      resetDriver();
    };
  }, []);

  const resetDriver = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsActive(false);
    setErrorCode(null);
    setStatus("DRIVER RESETADO");
  };

  const startCapture = async () => {
    setErrorCode(null);
    setStatus("INICIALIZANDO LENTE...");
    
    // Verificação de Contexto Seguro
    if (!window.isSecureContext) {
      setErrorCode("SECURITY_CONTEXT_ERROR");
      setStatus("ACESSO BLOQUEADO (HTTP)");
      return;
    }

    try {
      // Protocolo R.V33.59: Captura Resiliente
      const stream = await (navigator.mediaDevices as any).getDisplayMedia({
        video: { 
          cursor: "always",
          displaySurface: "browser",
          logicalSurface: true
        },
        audio: false,
        preferCurrentTab: false
      });
      
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsActive(true);
        setStatus("SINC ATIVA");
      }
      
      // Monitoramento de interrupção externa
      stream.getVideoTracks()[0].onended = () => {
        resetDriver();
        setStatus("CONEXÃO ENCERRADA");
      };
      
    } catch (err: any) {
      console.error("NeuralSync Error:", err);
      
      if (err.name === 'NotAllowedError') {
        setErrorCode("PERMISSION_DENIED");
        setStatus("PERMISSÃO NEGADA");
      } else if (err.name === 'NotFoundError') {
        setErrorCode("NO_DISPLAY_FOUND");
        setStatus("DISPOSITIVO NÃO ENCONTRADO");
      } else {
        setErrorCode("SYSTEM_BLOCK");
        setStatus("BLOQUEIO DO SISTEMA");
      }
    }
  };

  const takeSnapshot = async () => {
    if (!videoRef.current || !canvasRef.current || isScanning) return;
    setIsScanning(true);
    setStatus("IA PROCESSANDO...");
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const video = videoRef.current;

    if (ctx) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const base64 = canvas.toDataURL('image/jpeg', 0.8).split(',')[1];
      try {
        const result = await runAiVisionScan(base64);
        if (result.numbers && result.numbers.length > 0) {
          setDetectedNums(result.numbers);
          setShowValidation(true);
          setStatus("VINCULADO");
        } else {
          setStatus("MESA NÃO LOCALIZADA");
        }
      } catch (e) {
        setStatus("ERRO DE LINK");
      } finally {
        setIsScanning(false);
      }
    }
  };

  const renderErrorContent = () => {
    switch(errorCode) {
      case "PERMISSION_DENIED":
        return "Você recusou a permissão de captura. Clique em 'Restaurar Driver' e selecione a aba do cassino.";
      case "SECURITY_CONTEXT_ERROR":
        return "O sistema exige uma conexão HTTPS segura para vincular a tela.";
      case "SYSTEM_BLOCK":
        return "O navegador bloqueou a vinculação. Verifique as configurações de 'Privacidade e Segurança'.";
      default:
        return "Ocorreu uma falha técnica na comunicação neural. Tente resetar os drivers.";
    }
  };

  return (
    <div className="fixed inset-0 z-[6000] bg-black/95 backdrop-blur-2xl flex items-center justify-center p-4 animate-fade-in">
      <div className="w-full max-w-sm bg-[#0a0a08] border-2 border-[#d4af37]/30 rounded-[50px] overflow-hidden shadow-2xl flex flex-col relative">
        
        <div className="p-6 border-b border-[#d4af37]/10 flex justify-between items-center bg-white/5">
          <div className="flex flex-col">
            <h2 className="text-[#d4af37] text-[10px] font-black uppercase tracking-[0.4em]">VISOR FRACTAL V33.59</h2>
            <span className={`text-[7px] font-black uppercase tracking-widest ${isActive ? 'text-emerald-500' : 'text-amber-500 animate-pulse'}`}>
              {status}
            </span>
          </div>
          <button onClick={onClose} className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white/40">✕</button>
        </div>

        <div className="flex-1 p-8 flex flex-col gap-6 overflow-y-auto no-scrollbar">
          {errorCode ? (
            <div className="flex flex-col items-center gap-8 py-6 text-center animate-scale-in">
              <div className="w-20 h-20 bg-amber-500/10 rounded-full flex items-center justify-center border border-amber-500/20 text-4xl">⚠️</div>
              <div className="flex flex-col gap-3">
                 <h3 className="text-amber-500 text-[13px] font-black uppercase tracking-widest">Bloqueio Detectado</h3>
                 <p className="text-white/40 text-[9px] font-bold uppercase leading-relaxed px-4">
                   {renderErrorContent()}
                 </p>
              </div>
              <div className="flex flex-col gap-2 w-full">
                 <button onClick={resetDriver} className="w-full bg-white/5 border border-white/10 text-white/60 py-4 rounded-2xl font-black text-[9px] uppercase tracking-widest active:bg-white/10">Restaurar Driver</button>
                 <button onClick={startCapture} className="w-full bg-[#d4af37] text-black py-5 rounded-[28px] font-black text-[11px] uppercase tracking-widest">Tentar Novamente</button>
              </div>
            </div>
          ) : !isActive ? (
            <div className="flex flex-col items-center gap-10 py-6 text-center">
              <div className="w-24 h-24 bg-[#d4af37]/5 rounded-full flex items-center justify-center border border-[#d4af37]/10 text-5xl relative">
                 <div className="absolute inset-0 border-2 border-[#d4af37]/20 rounded-full animate-ping opacity-20"></div>
                 👁️‍🗨️
              </div>
              <div className="flex flex-col gap-4">
                <h3 className="text-white text-[15px] font-black uppercase tracking-[0.2em]">Sincronia Imperial</h3>
                <p className="text-white/40 text-[10px] font-bold uppercase leading-relaxed px-6">
                  Vincule a tela para que a IA Imperial monitore as rodadas automaticamente via captura fractal resiliente.
                </p>
              </div>
              <button onClick={startCapture} className="w-full bg-[#d4af37] text-black py-7 rounded-[32px] font-black text-[13px] uppercase tracking-[0.3em] shadow-xl active:scale-95 transition-all">VINCULAR TELA AGORA</button>
            </div>
          ) : showValidation ? (
            <div className="flex flex-col gap-6 animate-scale-in">
              <div className="bg-emerald-500/10 border border-emerald-500/20 p-6 rounded-[32px] text-center">
                 <span className="text-[12px] text-emerald-500 font-black uppercase tracking-[0.2em]">DADOS CAPTURADOS</span>
              </div>
              <div className="flex flex-wrap gap-2 justify-center max-h-56 overflow-y-auto p-5 bg-black/50 rounded-[40px] border border-white/5 no-scrollbar">
                {detectedNums.map((n, i) => (
                  <div key={i} className={`w-11 h-11 rounded-2xl flex items-center justify-center font-black text-white text-xl shadow-xl border border-white/10 ${RED_NUMBERS.has(n) ? 'bg-[#ef4444]' : n === 0 ? 'bg-[#10b981]' : 'bg-[#1c1a12]'}`}>{n}</div>
                ))}
              </div>
              <button onClick={() => { onDataFound(detectedNums); onClose(); }} className="w-full bg-emerald-500 text-black py-7 rounded-[32px] font-black text-[13px] uppercase tracking-[0.2em] shadow-2xl active:scale-95 transition-all">CONFIRMAR SINC</button>
              <button onClick={() => setShowValidation(false)} className="w-full py-4 bg-white/5 text-white/40 rounded-2xl font-black text-[9px] uppercase tracking-widest active:scale-95">NOVA CAPTURA</button>
            </div>
          ) : (
            <div className="flex flex-col gap-6 items-center">
              <div className="relative w-full aspect-video bg-black rounded-[45px] overflow-hidden border border-[#d4af37]/30 shadow-2xl">
                <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover opacity-70" />
                <div className="absolute top-4 right-4 bg-emerald-500 text-black px-6 py-2.5 rounded-full animate-pulse flex items-center gap-2 border border-black/20">
                  <div className="w-2.5 h-2.5 bg-black rounded-full"></div>
                  <span className="text-[10px] font-black uppercase tracking-widest">SINC ATIVA</span>
                </div>
                {/* Overlay de Diagnóstico */}
                <div className="absolute inset-0 border-[10px] border-white/5 pointer-events-none"></div>
              </div>
              <button onClick={takeSnapshot} disabled={isScanning} className="w-full bg-white text-black py-7 rounded-[32px] font-black text-[13px] uppercase tracking-[0.3em] shadow-2xl active:scale-95 transition-all">📸 ANALISAR TELA</button>
              <button onClick={resetDriver} className="text-white/20 text-[8px] font-black uppercase tracking-widest">Reiniciar Sincronia</button>
            </div>
          )}
        </div>
        <canvas ref={canvasRef} className="hidden" />
      </div>
    </div>
  );
};
