
import React, { useState, useEffect } from 'react';
import { getAllProfiles, saveTableProfile, deleteTableProfile, TableExperience } from '../services/database';

interface TableManagerProps {
  activeId: string;
  onSelect: (id: string) => void;
  onClose: () => void;
}

const EVOLUTION_PRESETS = [
  { id: 'evo_immersive', name: 'Immersive Roulette', type: 'LIVE' },
  { id: 'evo_vip', name: 'VIP Roulette', type: 'LIVE' },
  { id: 'evo_speed', name: 'Speed Roulette', type: 'FAST' },
  { id: 'evo_auto', name: 'Auto-Roulette', type: 'ALGO' },
  { id: 'evo_lightning', name: 'Lightning Roulette', type: 'MULTI' },
  { id: 'evo_xxx', name: 'XXXtreme Lightning', type: 'MULTI' },
  { id: 'evo_instant', name: 'Instant Roulette', type: 'ALGO' },
  { id: 'evo_french', name: 'French Roulette Gold', type: 'LIVE' }
];

const RouletteIcon = ({ className = "", active = false }) => (
  <svg viewBox="0 0 24 24" className={`${className} ${active ? 'animate-spin-slow' : ''}`} fill="none" stroke="currentColor" strokeWidth="1.5">
    <circle cx="12" cy="12" r="10" />
    <circle cx="12" cy="12" r="3" />
    <path d="M12 2v4M12 18v4M2 12h4M18 12h4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
  </svg>
);

export const TableManager: React.FC<TableManagerProps> = ({ activeId, onSelect, onClose }) => {
  const [profiles, setProfiles] = useState<TableExperience[]>([]);
  const [isEditing, setIsEditing] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [tab, setTab] = useState<'MY_TABLES' | 'EVO_PRESETS'>('MY_TABLES');

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    const data = await getAllProfiles();
    setProfiles(data);
  };

  const handleRename = async (profile: TableExperience) => {
    if (!editName.trim()) return;
    await saveTableProfile({ ...profile, name: editName });
    setIsEditing(null);
    load();
  };

  const handleCreateFromPreset = async (preset: {id: string, name: string}) => {
    const newProfile: TableExperience = {
      id: preset.id + '_' + Date.now(),
      name: preset.name,
      accuracy: 0,
      totalSpins: 0,
      lastWeights: {},
      detectedTraps: [],
      lastUpdated: Date.now()
    };
    await saveTableProfile(newProfile);
    onSelect(newProfile.id);
    load();
    setTab('MY_TABLES');
  };

  const handleDelete = async (id: string) => {
    if (id === 'default') {
      alert("A Mesa Padrão Imperial não pode ser destruída.");
      return;
    }
    if (confirm("Deseja apagar a experiência desta mesa?")) {
      await deleteTableProfile(id);
      if (activeId === id) onSelect('default');
      load();
    }
  };

  return (
    <div className="fixed inset-0 z-[5500] bg-black/95 backdrop-blur-xl flex items-center justify-center p-6 animate-fade-in">
      <div className="w-full max-w-sm bg-[#0a0a08] border-2 border-[#d4af37]/30 rounded-[48px] overflow-hidden shadow-2xl flex flex-col relative max-h-[85vh]">
        <header className="p-6 border-b border-white/5 bg-white/2 flex justify-between items-center shrink-0">
          <div className="flex flex-col">
            <h2 className="text-[#d4af37] text-xl font-black uppercase italic tracking-tighter">Gestão de Mesas</h2>
            <span className="text-white/20 text-[7px] font-black uppercase tracking-[0.3em]">Evolution Gaming Sync</span>
          </div>
          <button onClick={onClose} className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white/40">✕</button>
        </header>

        <div className="flex border-b border-white/5">
           <button onClick={() => setTab('MY_TABLES')} className={`flex-1 py-4 text-[9px] font-black uppercase tracking-widest transition-all ${tab === 'MY_TABLES' ? 'text-[#d4af37] bg-white/5' : 'text-white/20'}`}>Minhas Mesas</button>
           <button onClick={() => setTab('EVO_PRESETS')} className={`flex-1 py-4 text-[9px] font-black uppercase tracking-widest transition-all ${tab === 'EVO_PRESETS' ? 'text-[#d4af37] bg-white/5' : 'text-white/20'}`}>Evolution Presets</button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4 no-scrollbar">
          {tab === 'MY_TABLES' ? (
            profiles.length === 0 ? (
               <div className="text-center py-20 opacity-20 text-[9px] font-black uppercase">Nenhuma mesa gravada</div>
            ) : (
              profiles.map(p => {
                const isDefault = p.id === 'default' || p.name.toUpperCase().includes('PADRÃO');
                const isActive = p.id === activeId;
                
                return (
                  <div key={p.id} className={`p-4 rounded-3xl border transition-all ${isActive ? 'bg-[#d4af37]/10 border-[#d4af37]' : 'bg-white/2 border-white/10'}`}>
                    <div className="flex justify-between items-center mb-2">
                       <div className="flex items-center gap-2 flex-1 overflow-hidden">
                          <RouletteIcon 
                            className={`w-5 h-5 shrink-0 ${isDefault ? 'text-[#d4af37]' : 'text-white/20'}`} 
                            active={isActive}
                          />
                          {isEditing === p.id ? (
                            <input 
                              autoFocus
                              value={editName}
                              onChange={e => setEditName(e.target.value)}
                              onBlur={() => handleRename(p)}
                              onKeyDown={e => e.key === 'Enter' && handleRename(p)}
                              className="bg-black border border-[#d4af37]/40 rounded-lg px-2 py-1 text-xs text-white outline-none w-full"
                            />
                          ) : (
                            <div className="flex flex-col truncate">
                              <h3 className="text-[11px] font-black text-white uppercase truncate">{p.name}</h3>
                              {isDefault && <span className="text-[6px] font-black text-[#d4af37] uppercase tracking-widest">NÚCLEO IMPERIAL</span>}
                            </div>
                          )}
                       </div>
                       <div className="flex gap-2 shrink-0 ml-2">
                          <button onClick={() => { setIsEditing(p.id); setEditName(p.name); }} className="text-[#d4af37] text-[10px]">✎</button>
                          {!isDefault && <button onClick={() => handleDelete(p.id)} className="text-red-500 text-[10px]">✕</button>}
                       </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-[7px] text-white/40 font-black uppercase tracking-widest">{p.totalSpins} GIROS • {p.accuracy}% ACC</span>
                      <button 
                        onClick={() => { onSelect(p.id); onClose(); }} 
                        className={`px-4 py-1.5 rounded-full text-[7px] font-black uppercase tracking-widest transition-all ${isActive ? 'bg-emerald-500 text-black' : 'bg-white/10 text-white/60'}`}
                      >
                        {isActive ? 'CONECTADO' : 'CONECTAR'}
                      </button>
                    </div>
                  </div>
                );
              })
            )
          ) : (
            EVOLUTION_PRESETS.map(preset => (
              <button 
                key={preset.id}
                onClick={() => handleCreateFromPreset(preset)}
                className="w-full p-4 rounded-3xl bg-white/2 border border-white/10 flex items-center justify-between hover:border-[#d4af37]/40 transition-all text-left group"
              >
                <div className="flex items-center gap-3">
                  <RouletteIcon className="w-5 h-5 text-white/10 group-hover:text-[#d4af37] transition-colors" />
                  <div className="flex flex-col">
                    <span className="text-[11px] font-black text-white uppercase group-hover:text-[#d4af37] transition-colors">{preset.name}</span>
                    <span className={`text-[6px] font-black uppercase tracking-widest ${preset.type === 'LIVE' ? 'text-blue-400' : preset.type === 'ALGO' ? 'text-purple-400' : 'text-amber-500'}`}>{preset.type} MODE</span>
                  </div>
                </div>
                <span className="text-[#d4af37] text-lg">+</span>
              </button>
            ))
          )}
        </div>

        <footer className="p-6 bg-black border-t border-white/5 text-center shrink-0">
           <button 
             onClick={onClose}
             className="w-full bg-[#d4af37] text-black py-4 rounded-2xl font-black text-[9px] uppercase tracking-widest shadow-xl active:scale-95"
           >
             VOLTAR AO COMANDO
           </button>
        </footer>
      </div>
      <style>{`
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spin-slow {
          animation: spin-slow 8s linear infinite;
        }
      `}</style>
    </div>
  );
};
