
import React, { useState, useRef, useEffect, useCallback } from 'react';

interface CasinoPortalProps {
  onUrlLoaded?: () => void;
  showInput: boolean;
  setShowInput: (show: boolean) => void;
  isResilientMode: boolean;
  onToggleResilientMode?: () => void;
  isExternalMode?: boolean;
}

const PERMANENT_FAVORITES_KEY = 'ROYAL_PRO_GLOBAL_FAVORITES_v1';
const ACTIVE_URL_KEY = 'royal_pro_last_active_url';

export const CasinoPortal: React.FC<CasinoPortalProps> = ({ 
  onUrlLoaded, 
  showInput, 
  setShowInput, 
  isResilientMode, 
  onToggleResilientMode,
  isExternalMode = false 
}) => {
  const [url, setUrl] = useState('');
  const [activeUrl, setActiveUrl] = useState('');
  const [userSavedUrls, setUserSavedUrls] = useState<string[]>([]);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem(PERMANENT_FAVORITES_KEY);
    if (saved) try { setUserSavedUrls(JSON.parse(saved)); } catch (e) {}
    const lastActive = localStorage.getItem(ACTIVE_URL_KEY);
    if (lastActive) {
      setActiveUrl(lastActive);
      if (!isResilientMode) setShowInput(false);
    }
  }, [isResilientMode, setShowInput]);

  // ANIMAÇÃO MATRIX NEURAL
  useEffect(() => {
    if (!isResilientMode || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let particles: {x:number, y:number, vx:number, vy:number}[] = [];
    const particleCount = 40;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      particles = Array.from({length: particleCount}, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5
      }));
    };

    window.addEventListener('resize', resize);
    resize();

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = 'rgba(212, 175, 55, 0.05)';
      ctx.fillStyle = 'rgba(212, 175, 55, 0.1)';

      particles.forEach((p, i) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.5, 0, Math.PI * 2);
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dist = Math.hypot(p.x - p2.x, p.y - p2.y);
          if (dist < 150) {
            ctx.lineWidth = 1 - dist / 150;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }
      });
      animationFrameId = requestAnimationFrame(draw);
    };
    draw();
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resize);
    };
  }, [isResilientMode]);

  const handleLoad = (e?: React.FormEvent, targetUrl?: string) => {
    if (e) e.preventDefault();
    const finalUrl = targetUrl || url.trim();
    if (!finalUrl) return;
    let processedUrl = finalUrl.startsWith('http') ? finalUrl : 'https://' + finalUrl;
    setActiveUrl(processedUrl);
    localStorage.setItem(ACTIVE_URL_KEY, processedUrl);
    setShowInput(false);
  };

  const addFavorite = useCallback(() => {
    if (!url.trim()) return;
    const cleanUrl = url.trim();
    if (userSavedUrls.includes(cleanUrl)) return;
    
    const newFavorites = [...userSavedUrls, cleanUrl];
    setUserSavedUrls(newFavorites);
    localStorage.setItem(PERMANENT_FAVORITES_KEY, JSON.stringify(newFavorites));
    if ('vibrate' in navigator) navigator.vibrate(20);
  }, [url, userSavedUrls]);

  const removeFavorite = useCallback((e: React.MouseEvent, favToRemove: string) => {
    e.stopPropagation();
    const newFavorites = userSavedUrls.filter(fav => fav !== favToRemove);
    setUserSavedUrls(newFavorites);
    localStorage.setItem(PERMANENT_FAVORITES_KEY, JSON.stringify(newFavorites));
    if ('vibrate' in navigator) navigator.vibrate(10);
  }, [userSavedUrls]);

  return (
    <div className="w-full h-full flex flex-col bg-[#050505] relative">
      {isExternalMode ? (
        <div className="w-full h-full bg-[#1a0f0f] relative flex flex-col items-center justify-center overflow-hidden transition-colors duration-1000">
           <div className="z-10 flex flex-col items-center gap-6 p-8 text-center animate-fade-in">
             <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center border border-[#d4af37]/20 shadow-[0_0_60px_rgba(59,30,10,0.4)]">
                <span className="text-4xl">☕</span>
             </div>
             <div>
               <h3 className="text-[#d4af37] text-xl font-black uppercase tracking-[0.4em] mb-2 drop-shadow-lg">Modo Externo Ativo</h3>
               <p className="text-white/30 text-[9px] font-black uppercase tracking-[0.3em] leading-relaxed">
                 O sistema está monitorando sinais externos.<br/>Operação em mesa física ou software de terceiros.
               </p>
             </div>
             <div className="flex flex-col gap-2 mt-4">
                <div className="flex items-center gap-2 px-4 py-2 bg-black/40 rounded-full border border-white/5">
                   <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div>
                   <span className="text-[7px] font-black text-emerald-500 uppercase tracking-widest">Auditoria Imperial Conectada</span>
                </div>
             </div>
           </div>
           {/* Efeito de fumaça sutil para o café */}
           <div className="absolute inset-0 pointer-events-none opacity-20 bg-[radial-gradient(circle_at_50%_50%,rgba(212,175,55,0.05)_0%,transparent_70%)] animate-pulse"></div>
        </div>
      ) : isResilientMode ? (
        <div className="w-full h-full bg-[#1c1917] relative flex flex-col items-center justify-center overflow-hidden">
           <canvas ref={canvasRef} className="absolute inset-0 z-0" />
           <div className="z-10 flex flex-col items-center gap-6 p-8 text-center mt-[-50px]">
             <div className="w-20 h-20 bg-[#d4af37]/5 rounded-[40px] flex items-center justify-center border border-[#d4af37]/20 shadow-[0_0_50px_rgba(212,175,55,0.1)]">
                <span className="text-3xl animate-pulse">🛡️</span>
             </div>
             <div>
               <h3 className="text-[#d4af37] text-lg font-black uppercase tracking-[0.4em] mb-2">Resiliência Neural</h3>
               <p className="text-white/20 text-[8px] font-black uppercase tracking-[0.3em] leading-relaxed">
                 Interface Web suspensa para otimização.<br/>Processamento em background ativo.
               </p>
             </div>
             <button 
                onClick={onToggleResilientMode}
                className="px-8 py-3 bg-black/40 border border-[#d4af37]/30 rounded-full text-[9px] font-black text-[#d4af37] uppercase tracking-widest active:scale-95 transition-all"
             >
                Restaurar Terminal Web
             </button>
           </div>
        </div>
      ) : (
        <>
          {showInput && (
            <div className="absolute inset-0 bg-black/98 backdrop-blur-3xl z-[2000] flex flex-col p-8 overflow-y-auto no-scrollbar">
              <header className="flex items-center justify-between mb-12">
                 <div className="flex flex-col">
                    <h3 className="text-[#d4af37] text-2xl font-black uppercase italic tracking-tighter">Portal Imperial</h3>
                    <span className="text-white/20 text-[8px] font-black uppercase tracking-[0.4em]">Sovereign Web Access</span>
                 </div>
                 <button onClick={() => setShowInput(false)} className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center text-white/40">✕</button>
              </header>
              
              <form onSubmit={handleLoad} className="flex flex-col gap-4 mb-12">
                <div className="relative group">
                  <input
                    ref={inputRef}
                    type="text"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="ex: cassino.com"
                    className="w-full bg-white/5 border border-white/10 rounded-[32px] px-8 py-5 pr-20 text-sm text-white outline-none focus:border-[#d4af37]/60 transition-all"
                  />
                  <button 
                    type="button"
                    onClick={addFavorite}
                    className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/5 rounded-full flex items-center justify-center text-xl hover:bg-white/10 transition-colors"
                    title="Adicionar aos Favoritos"
                  >
                    ⭐
                  </button>
                </div>
                <button type="submit" className="w-full bg-[#d4af37] text-black py-5 rounded-[28px] text-[11px] font-black uppercase tracking-widest shadow-2xl active:scale-95">CONECTAR</button>
              </form>

              <div className="flex flex-col gap-4">
                <span className="text-[7px] text-[#d4af37]/40 font-black uppercase tracking-[0.4em] ml-4">Gatilhos Rápidos / Favoritos</span>
                {userSavedUrls.length === 0 ? (
                  <div className="p-8 text-center border border-white/5 rounded-[32px] bg-black/40">
                    <span className="text-[8px] font-black text-white/10 uppercase tracking-widest">Nenhum favorito salvo</span>
                  </div>
                ) : (
                  userSavedUrls.map((fav, i) => (
                    <div key={i} onClick={() => handleLoad(undefined, fav)} className="w-full group cursor-pointer text-left bg-black border border-white/5 p-5 rounded-[28px] flex items-center justify-between hover:border-[#d4af37]/40 transition-all">
                       <div className="flex flex-col overflow-hidden">
                         <span className="text-[11px] text-white font-black truncate">{fav}</span>
                         <span className="text-[6px] text-white/20 font-black uppercase tracking-widest mt-1">Conexão Imperial</span>
                       </div>
                       <div className="flex items-center gap-3">
                         <button 
                           onClick={(e) => removeFavorite(e, fav)}
                           className="w-8 h-8 rounded-full bg-red-500/5 text-red-500/40 flex items-center justify-center text-xs hover:bg-red-500/20 transition-all"
                         >
                           ✕
                         </button>
                         <span className="text-[#d4af37] text-lg">▶</span>
                       </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
          <div className="flex-1 relative bg-[#050505]">
            {!activeUrl ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 bg-[#0a0a08]">
                <button onClick={() => setShowInput(true)} className="px-12 py-5 bg-[#d4af37] text-black rounded-full text-[11px] font-black uppercase">CONECTAR PORTAL</button>
              </div>
            ) : (
              <iframe src={activeUrl} className="absolute inset-0 w-full h-full border-none" title="Casino" sandbox="allow-forms allow-scripts allow-same-origin allow-popups allow-modals" allow="geolocation; camera; microphone" />
            )}
          </div>
        </>
      )}
    </div>
  );
}
