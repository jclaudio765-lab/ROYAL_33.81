
import React, { useState, useRef, useEffect } from 'react';
import { RED_NUMBERS } from '../constants';
import { runAiVisionScan } from '../services/rouletteAnalyzer';
import type { DetectedPattern } from '../types';

interface VisionScannerProps {
  onClose: () => void;
  onResult: (numbers: number[]) => void;
  mode: 'CAMERA' | 'PRINT';
}

// Ícone vetorial para a galeria
const GalleryIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="#d4af37" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-12 h-12">
    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
    <circle cx="8.5" cy="8.5" r="1.5" />
    <polyline points="21 15 16 10 5 21" />
  </svg>
);

export const VisionScanner: React.FC<VisionScannerProps> = ({ onClose, onResult, mode }) => {
  const [manualNums, setManualNums] = useState<number[]>([]);
  const [diagnostic, setDiagnostic] = useState<string>("");
  const [detectedPatterns, setDetectedPatterns] = useState<DetectedPattern[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [scanStatus, setScanStatus] = useState<string | null>(null);
  const [showValidation, setShowValidation] = useState(false);
  const [hasError, setHasError] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    if (mode === 'PRINT') {
      setTimeout(() => fileInputRef.current?.click(), 300);
    } else {
      const timer = setTimeout(() => startCamera(), 500);
      return () => clearTimeout(timer);
    }
  }, [mode]);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const stopCamera = () => {
    if (streamRef.current) {
      const tracks = streamRef.current.getTracks();
      tracks.forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
  };

  const startCamera = async () => {
    stopCamera();
    setHasError(false);
    setScanStatus("SINC LENTE V15...");
    
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setScanStatus("DRIVER NÃO SUPORTADO");
      setHasError(true);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) {
        streamRef.current = stream;
        videoRef.current.srcObject = stream;
        videoRef.current.setAttribute("playsinline", "true");
        await videoRef.current.play();
        setIsCameraActive(true);
        setScanStatus("VISOR ATIVO");
      }
    } catch (err) {
      setScanStatus("ACESSO NEGADO");
      setHasError(true);
    }
  };

  const processImageAndScan = async (source: HTMLVideoElement | HTMLImageElement) => {
    if (!canvasRef.current || isScanning) return;
    setIsScanning(true);
    setScanStatus("IA AUDITANDO...");
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const width = source instanceof HTMLVideoElement ? source.videoWidth : source.width;
      const height = source instanceof HTMLVideoElement ? source.videoHeight : source.height;
      
      canvas.width = 1024;
      canvas.height = Math.floor(1024 * (height / (width || 1)));
      ctx.drawImage(source, 0, 0, canvas.width, canvas.height);

      if (source instanceof HTMLVideoElement) stopCamera();

      const base64 = canvas.toDataURL('image/jpeg', 0.8).split(',')[1];
      try {
        const result = await runAiVisionScan(base64);
        if (result.numbers.length > 0) {
          setManualNums(result.numbers);
          setDiagnostic(result.diagnostic);
          setDetectedPatterns(result.detectedPatterns);
          setShowValidation(true);
          setScanStatus("AUDITORIA COMPLETA");
          if ('vibrate' in navigator) navigator.vibrate([100, 50, 100]);
        } else {
          setScanStatus("SEM DADOS");
          if (mode === 'CAMERA') startCamera(); 
        }
      } catch (e) {
        setScanStatus("ERRO NEURAL");
        if (mode === 'CAMERA') startCamera();
      }
    }
    setIsScanning(false);
  };

  const handleCapture = () => {
    if (videoRef.current && isCameraActive) {
       processImageAndScan(videoRef.current);
    }
  };

  return (
    <div className="fixed inset-0 z-[2500] bg-[#0f0e0a] flex flex-col animate-fade-in overflow-hidden">
      <div className="p-4 flex justify-between items-center border-b border-[#d4af37]/20 bg-[#1c1a12]">
        <div className="flex flex-col">
          <h2 className="text-[#d4af37] font-black text-[10px] uppercase tracking-[0.2em]">SCANNER OMNI-V15</h2>
          <span className={`text-[7px] font-bold uppercase tracking-widest ${isScanning ? 'text-emerald-500 animate-pulse' : (hasError ? 'text-red-500' : 'text-white/40')}`}>
            {scanStatus || "STANDBY"}
          </span>
        </div>
        <button onClick={() => { stopCamera(); onClose(); }} className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-white/40 active:scale-90">✕</button>
      </div>

      <div className="flex-1 p-4 flex flex-col items-center gap-4 overflow-y-auto no-scrollbar pb-10">
        {showValidation ? (
          <div className="w-full max-w-md flex flex-col gap-4 animate-scale-in">
             <div className="bg-[#1c1a12] p-5 rounded-[36px] border border-[#d4af37]/20 flex flex-col gap-4 shadow-2xl relative overflow-hidden">
                <div className="flex flex-col gap-1 pt-2">
                   <h3 className="text-white text-xs font-black uppercase tracking-tighter">Histórico Detectado</h3>
                   <div className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div>
                      <span className="text-[8px] text-emerald-500 font-bold uppercase">{diagnostic}</span>
                   </div>
                </div>

                <div className="bg-black/40 rounded-2xl p-4 border border-white/5">
                  <div className="grid grid-cols-5 gap-2 max-h-[220px] overflow-y-auto pr-2 no-scrollbar">
                    {manualNums.map((n, i) => (
                        <div key={i} className="flex flex-col items-center gap-1">
                          <div className={`w-10 h-10 rounded-xl flex flex-col items-center justify-center font-black text-white text-md shadow-lg border-2 ${RED_NUMBERS.has(n) ? 'bg-[#ef4444] border-red-400' : n === 0 ? 'bg-[#10b981] border-emerald-400' : 'bg-[#0a0a08] border-white/10'}`}>
                            {n}
                          </div>
                        </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                   <button onClick={() => { onResult(manualNums); stopCamera(); onClose(); }} className="w-full bg-[#d4af37] text-black py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl">INJETAR HISTÓRICO</button>
                   <button onClick={() => { setShowValidation(false); if(mode === 'CAMERA') startCamera(); }} className="w-full bg-white/5 text-white/40 py-3 rounded-2xl font-black text-[8px] uppercase tracking-widest">REESCANEAR</button>
                </div>
             </div>
          </div>
        ) : (
          <div className="w-full max-w-sm flex flex-col gap-4">
            {mode === 'CAMERA' ? (
              <div className="flex flex-col gap-4">
                <div className="relative aspect-[3/4] bg-black rounded-[36px] overflow-hidden border-2 border-[#d4af37]/30 shadow-2xl">
                  <video ref={videoRef} autoPlay playsInline muted className={`w-full h-full object-cover transition-opacity duration-700 ${isCameraActive ? 'opacity-100' : 'opacity-0'}`} />
                  
                  {isCameraActive && (
                    <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center">
                       <div className="w-4/5 h-1/4 border-2 border-[#d4af37]/40 rounded-xl flex items-center justify-center relative">
                          <div className="absolute -top-6 text-[8px] font-black text-[#d4af37] uppercase tracking-widest bg-black/60 px-2 py-1 rounded">MIRA DE HISTÓRICO</div>
                          <div className="w-full h-px bg-[#d4af37]/20"></div>
                       </div>
                    </div>
                  )}

                  {!isCameraActive && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0a0a08] gap-4 p-10 text-center">
                       <div className="w-10 h-10 border-4 border-[#d4af37]/10 border-t-[#d4af37] rounded-full animate-spin"></div>
                       <span className="text-[9px] text-[#d4af37]/40 font-black uppercase tracking-widest">Iniciando Lente...</span>
                    </div>
                  )}
                  {isCameraActive && <div className="absolute inset-x-0 h-1 bg-emerald-500 shadow-[0_0_20px_#10b981] animate-scan-line z-10"></div>}
                </div>
                <button onClick={handleCapture} disabled={isScanning || !isCameraActive} className="w-full py-5 bg-white text-black font-black text-[12px] uppercase tracking-[0.2em] rounded-[28px] shadow-2xl">
                  SCANEAR MESA AGORA
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center py-8 text-center gap-6 animate-scale-in">
                <div className="w-20 h-20 bg-[#1c1a12] rounded-[32px] flex items-center justify-center border-2 border-[#d4af37]/20">
                  <GalleryIcon />
                </div>
                <div className="flex flex-col gap-1">
                  <h3 className="text-white font-black uppercase text-xs tracking-widest">Importar Histórico</h3>
                  <p className="text-white/20 text-[8px] uppercase font-bold px-4 leading-relaxed">Carregue print do histórico da mesa para análise.</p>
                </div>
                <button onClick={() => fileInputRef.current?.click()} disabled={isScanning} className="w-full py-5 bg-[#d4af37] text-black font-black text-[10px] uppercase tracking-[0.2em] rounded-[28px] shadow-2xl">
                  ABRIR GALERIA
                </button>
              </div>
            )}
            <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                const img = new Image();
                img.onload = () => processImageAndScan(img);
                img.src = URL.createObjectURL(file);
              }
            }} />
          </div>
        )}
      </div>
      <canvas ref={canvasRef} className="hidden" />
      <style>{`
        @keyframes scanLine { 0% { top: 0%; opacity: 0; } 50% { opacity: 1; } 100% { top: 100%; opacity: 0; } }
        .animate-scan-line { animation: scanLine 2s ease-in-out infinite; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
      `}</style>
    </div>
  );
};
