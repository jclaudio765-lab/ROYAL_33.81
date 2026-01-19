
import { TendencyTable, TendencyRule } from '../types';
import { MASTER_DNA_TABLE, RED_NUMBERS } from '../constants';
import React, { useState, useEffect, useRef } from 'react';

interface KnowledgeUploaderProps {
  onTableLearned: (table: TendencyTable) => void;
  onClose: () => void;
  initialTable: TendencyTable;
}

export const KnowledgeUploader: React.FC<KnowledgeUploaderProps> = ({ onTableLearned, onClose, initialTable }) => {
  const [memory, setMemory] = useState<TendencyTable>(() => JSON.parse(JSON.stringify(initialTable)));
  const [status, setStatus] = useState("MOTOR DNA V14.5 ATIVO");
  const [searchTerm, setSearchTerm] = useState('');
  const [snapshot, setSnapshot] = useState<TendencyTable | null>(null);
  
  const [editTarget, setEditTarget] = useState<{trigger: number, index: number | null, rule: TendencyRule} | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<{trigger: number, index: number} | null>(null);
  const [newTriggerVal, setNewTriggerVal] = useState<string>('');
  const [isAddingTrigger, setIsAddingTrigger] = useState(false);

  const universalFileInputRef = useRef<HTMLInputElement>(null);

  const commit = (updated: TendencyTable) => {
    const clone = JSON.parse(JSON.stringify(updated));
    setMemory(clone);
    onTableLearned(clone);
  };

  const createSnapshot = () => {
    setSnapshot(JSON.parse(JSON.stringify(memory)));
    setStatus("SNAPSHOT CRIADO ✓");
    if ('vibrate' in navigator) navigator.vibrate(50);
  };

  const restoreSnapshot = () => {
    if (snapshot) {
      commit(snapshot);
      setStatus("RESTAURADO PARA VERSÃO ANTERIOR");
      setSnapshot(null);
    }
  };

  const handleExport = () => {
    try {
      const blob = new Blob([JSON.stringify(memory, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const downloadAnchorNode = document.createElement('a');
      downloadAnchorNode.setAttribute("href", url);
      downloadAnchorNode.setAttribute("download", `dna_imperial_export_${Date.now()}.json`);
      document.body.appendChild(downloadAnchorNode);
      downloadAnchorNode.click();
      downloadAnchorNode.remove();
      URL.revokeObjectURL(url);
      setStatus("DNA EXPORTADO ✓");
    } catch (err) {
      setStatus("ERRO NO EXPORT");
    }
  };

  const handleSaveEdit = () => {
    if (!editTarget) return;
    const { trigger, index, rule } = editTarget;
    // Garantir que relevância seja pelo menos 1 ao salvar
    const finalRule = { ...rule, relevance: Math.max(1, rule.relevance || 1) };
    const updated = { ...memory };
    
    if (index === null) {
      updated[trigger] = [...(updated[trigger] || []), finalRule];
    } else {
      updated[trigger] = [...updated[trigger]];
      updated[trigger][index] = finalRule;
    }
    
    commit(updated);
    setEditTarget(null);
    setStatus(`G${trigger} ATUALIZADO`);
  };

  const executeDelete = () => {
    if (!confirmDelete) return;
    const { trigger, index } = confirmDelete;
    const updated = { ...memory };
    const rules = [...updated[trigger]];
    rules.splice(index, 1);
    
    if (rules.length === 0) {
      delete updated[trigger];
    } else {
      updated[trigger] = rules;
    }
    commit(updated);
    setConfirmDelete(null);
    setStatus("ELEMENTO REMOVIDO");
  };

  const handleCreateTrigger = () => {
    const val = parseInt(newTriggerVal);
    if (isNaN(val) || val < 0 || val > 36) {
      setStatus("NÚMERO INVÁLIDO");
      return;
    }
    if (memory[val]) {
      setSearchTerm(newTriggerVal);
      setIsAddingTrigger(false);
      return;
    }
    const updated = { ...memory, [val]: [] };
    commit(updated);
    setSearchTerm(newTriggerVal);
    setIsAddingTrigger(false);
    setNewTriggerVal('');
    setEditTarget({ trigger: val, index: null, rule: { target: 0, spread: 1, relevance: 1 } });
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const json = JSON.parse(ev.target?.result as string);
        const findTable = (obj: any): TendencyTable | null => {
          if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return null;
          const keys = Object.keys(obj);
          const isTable = keys.length > 0 && keys.some(k => {
             const n = parseInt(k);
             return !isNaN(n) && n >= 0 && n <= 36 && Array.isArray(obj[k]);
          });
          if (isTable) return obj;
          for (const key in obj) {
            const found = findTable(obj[key]);
            if (found) return found;
          }
          return null;
        };
        const table = findTable(json);
        if (table) {
          commit(table);
          setStatus("DNA RECONHECIDO ✓");
        } else {
          setStatus("DNA NÃO LOCALIZADO");
        }
      } catch(e) { setStatus("FALHA NA LEITURA"); }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const triggers = Object.keys(memory).map(Number).sort((a,b) => a-b).filter(n => !searchTerm || n.toString().includes(searchTerm));

  return (
    <div className="fixed inset-0 z-[2500] bg-black/98 backdrop-blur-3xl flex flex-col items-center justify-center p-4">
       <div className="w-full max-w-sm bg-[#0a0a08] border-2 border-[#d4af37]/30 rounded-[48px] flex flex-col shadow-2xl relative max-h-[92vh] overflow-hidden">
          
          <header className="p-6 border-b border-white/5 bg-white/2 text-center shrink-0">
             <button onClick={onClose} className="absolute top-6 right-6 text-white/20 text-2xl active:scale-90">✕</button>
             <h2 className="text-[#d4af37] text-xl font-black uppercase italic tracking-tighter">Editor Neural DNA</h2>
             <p className="text-white/30 text-[8px] font-black uppercase tracking-widest mt-1">{status}</p>
          </header>

          <div className="p-4 border-b border-white/5 flex gap-2 shrink-0">
             <input type="number" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Buscar Gatilho..." className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-[11px] text-white outline-none focus:border-[#d4af37]/40" />
             <button onClick={() => setIsAddingTrigger(true)} className="bg-[#d4af37] text-black px-4 rounded-2xl font-black text-[9px] uppercase active:scale-95">Novo Gatilho</button>
          </div>

          <div className="flex-1 overflow-y-auto p-5 no-scrollbar bg-black/40 space-y-4 pb-24">
             {triggers.length === 0 ? (
                <div className="text-center py-20 opacity-20 text-[10px] font-black uppercase">Nenhum DNA Localizado</div>
             ) : triggers.map(trigger => (
                <div key={trigger} className="bg-[#111] border border-white/10 rounded-[32px] p-4 shadow-inner">
                   <div className="flex justify-between items-center mb-4">
                      <div className="flex items-center gap-3">
                         <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black text-lg text-white border-2 ${trigger === 0 ? 'bg-emerald-600 border-emerald-400' : RED_NUMBERS.has(trigger) ? 'bg-red-600 border-red-400' : 'bg-zinc-900 border-white/10'}`}>{trigger}</div>
                         <div className="flex flex-col">
                            <span className="text-[7px] text-white/40 font-black uppercase">Gatilho</span>
                            <span className="text-[9px] text-[#d4af37] font-black uppercase">{memory[trigger]?.length} Nuances</span>
                         </div>
                      </div>
                      <button onClick={() => setEditTarget({ trigger, index: null, rule: { target: 0, spread: 1, relevance: 1 } })} className="w-8 h-8 bg-emerald-500/20 text-emerald-500 rounded-lg flex items-center justify-center border border-emerald-500/30 text-xl font-bold active:scale-90">+</button>
                   </div>

                   <div className="space-y-2">
                      {(memory[trigger] || []).map((rule, idx) => (
                         <div key={`${trigger}-${idx}`} className="flex items-center justify-between bg-black/80 p-3 rounded-2xl border border-white/5 group">
                            <div className="flex flex-col pl-1">
                               <span className="text-[6px] text-white/20 font-black uppercase mb-0.5">Alvo | R: {rule.relevance || 1}</span>
                               <span className="text-[12px] font-black text-white italic">{rule.target} <span className="text-[#d4af37] text-[8px] ml-1">{rule.spread}V</span></span>
                            </div>
                            <div className="flex gap-1">
                               <button onClick={() => setEditTarget({ trigger, index: idx, rule: { ...rule } })} className="w-8 h-8 rounded-lg bg-white/5 text-[#d4af37] flex items-center justify-center border border-[#d4af37]/20 active:scale-90">✎</button>
                               <button onClick={() => setConfirmDelete({ trigger, index: idx })} className="w-8 h-8 rounded-lg bg-red-600/10 text-red-500 flex items-center justify-center border border-red-500/20 active:scale-90">✕</button>
                            </div>
                         </div>
                      ))}
                   </div>
                </div>
             ))}
          </div>

          <footer className="p-6 border-t border-white/5 bg-black flex flex-col gap-3 shrink-0">
             <div className="grid grid-cols-2 gap-2">
                <button onClick={createSnapshot} className="py-3 bg-blue-500/10 border border-blue-500/30 rounded-xl text-blue-400 text-[8px] font-black uppercase active:bg-blue-500/20">Backup Local</button>
                <button onClick={handleExport} className="py-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400 text-[8px] font-black uppercase active:bg-emerald-500/20">Exportar JSON</button>
             </div>
             <button onClick={() => universalFileInputRef.current?.click()} className="py-3 bg-white/5 border border-white/10 rounded-xl text-white/60 text-[8px] font-black uppercase active:bg-white/10">Importar JSON</button>
             <button onClick={() => { if(confirm("Restaurar para o DNA Mestre?")) commit(MASTER_DNA_TABLE); }} className="w-full py-3 border border-red-600/30 text-red-500 rounded-xl font-black text-[9px] uppercase tracking-widest active:bg-red-600">Reset Mestre</button>
             <button onClick={onClose} className="w-full py-4 bg-[#d4af37] text-black rounded-2xl font-black text-[11px] uppercase tracking-widest shadow-xl">Salvar e Sair</button>
             <input type="file" ref={universalFileInputRef} className="hidden" accept=".json" onChange={handleImport} />
          </footer>

          {editTarget && (
            <div className="absolute inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-8 animate-fade-in">
              <div className="w-full bg-[#111] border border-[#d4af37]/40 rounded-[40px] p-6 shadow-2xl flex flex-col gap-6">
                 <div className="text-center">
                    <span className="text-[10px] text-[#d4af37] font-black uppercase tracking-widest">Ajustar Nuance</span>
                    <h3 className="text-white text-lg font-black italic">Gatilho {editTarget.trigger}</h3>
                 </div>
                 
                 <div className="space-y-4">
                    <div className="flex flex-col gap-1.5">
                       <label className="text-[7px] text-white/30 font-black uppercase ml-2">Número Alvo</label>
                       <input type="number" value={editTarget.rule.target} onChange={(e) => setEditTarget({...editTarget, rule: {...editTarget.rule, target: parseInt(e.target.value) || 0}})} className="w-full bg-black border border-white/10 rounded-2xl py-3 px-4 text-white font-black text-center" />
                    </div>
                    <div className="flex flex-col gap-1.5">
                       <label className="text-[7px] text-white/30 font-black uppercase ml-2">Vizinhos (V)</label>
                       <input type="number" value={editTarget.rule.spread} onChange={(e) => setEditTarget({...editTarget, rule: {...editTarget.rule, spread: parseInt(e.target.value) || 0}})} className="w-full bg-black border border-white/10 rounded-2xl py-3 px-4 text-[#d4af37] font-black text-center" />
                    </div>
                    <div className="flex flex-col gap-1.5">
                       <label className="text-[7px] text-white/30 font-black uppercase ml-2">Relevância Imperial (1-10)</label>
                       <input 
                         type="number" 
                         min="1" 
                         max="10" 
                         value={editTarget.rule.relevance === 0 ? "" : editTarget.rule.relevance} 
                         onChange={(e) => {
                           const val = e.target.value === "" ? 0 : parseInt(e.target.value);
                           setEditTarget({...editTarget, rule: {...editTarget.rule, relevance: isNaN(val) ? 0 : val}});
                         }} 
                         className="w-full bg-black border border-emerald-500/30 rounded-2xl py-3 px-4 text-emerald-400 font-black text-center" 
                       />
                       <span className="text-[6px] text-emerald-500/40 text-center font-bold uppercase">Aumenta a prioridade na fila Sniper 15</span>
                    </div>
                 </div>

                 <div className="flex flex-col gap-2">
                    <button onClick={handleSaveEdit} className="w-full bg-[#d4af37] text-black py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest">Confirmar Alteração</button>
                    <button onClick={() => setEditTarget(null)} className="w-full py-3 text-white/20 text-[8px] font-black uppercase">Cancelar</button>
                 </div>
              </div>
            </div>
          )}
          {confirmDelete && (
            <div className="absolute inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-8 animate-fade-in">
              <div className="w-full bg-[#111] border border-red-500/40 rounded-[40px] p-8 text-center flex flex-col gap-6">
                 <div className="text-4xl">⚠️</div>
                 <h3 className="text-white font-black uppercase text-sm mb-2">Excluir Nuance?</h3>
                 <div className="flex flex-col gap-2">
                    <button onClick={executeDelete} className="w-full bg-red-600 text-white py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest">Sim, Excluir</button>
                    <button onClick={() => setConfirmDelete(null)} className="w-full py-3 text-white/20 text-[8px] font-black uppercase">Manter Alvo</button>
                 </div>
              </div>
            </div>
          )}
          {isAddingTrigger && (
            <div className="absolute inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-8 animate-fade-in">
               <div className="w-full bg-[#111] border border-[#d4af37]/40 rounded-[40px] p-6 flex flex-col gap-6">
                  <div className="text-center">
                    <span className="text-[10px] text-[#d4af37] font-black uppercase tracking-widest">Injetar Novo Gatilho</span>
                    <h3 className="text-white text-lg font-black italic">Mapeamento Imperial</h3>
                  </div>
                  <input type="number" value={newTriggerVal} onChange={(e) => setNewTriggerVal(e.target.value)} placeholder="Número (0-36)" className="w-full bg-black border border-white/10 rounded-2xl py-5 text-white font-black text-center text-xl outline-none focus:border-[#d4af37]" autoFocus />
                  <div className="flex flex-col gap-2">
                    <button onClick={handleCreateTrigger} className="w-full bg-[#d4af37] text-black py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest">Criar Entrada DNA</button>
                    <button onClick={() => setIsAddingTrigger(false)} className="w-full py-3 text-white/20 text-[8px] font-black uppercase">Cancelar</button>
                  </div>
               </div>
            </div>
          )}
       </div>
    </div>
  );
};
