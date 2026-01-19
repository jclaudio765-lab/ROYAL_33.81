
import { GoogleGenAI, Type } from "@google/genai";
import { ROULETTE_WHEEL, MASTER_DNA_TABLE } from '../constants.ts';
import type { AnalysisResult, KnowledgeBase } from '../types.ts';

/**
 * [SISTEMA SOBERANO R.V33.81 - PORTABLE EDITION]
 * 1. Inicializa o cliente usando a chave de ambiente.
 * 2. Garante conformidade total com os métodos da API v1.34.0.
 */

export const getCircularDistance = (num1: number, num2: number): number => {
  const idx1 = ROULETTE_WHEEL.indexOf(num1);
  const idx2 = ROULETTE_WHEEL.indexOf(num2);
  if (idx1 === -1 || idx2 === -1) return 37;
  const dist = Math.abs(idx1 - idx2);
  return Math.min(dist, 37 - dist);
};

const getMidpointNumber = (num1: number, num2: number): number => {
  const idx1 = ROULETTE_WHEEL.indexOf(num1);
  const idx2 = ROULETTE_WHEEL.indexOf(num2);
  let midIdx = Math.floor((idx1 + idx2) / 2);
  if (Math.abs(idx1 - idx2) > 18) {
    midIdx = (midIdx + 18.5) % 37;
  }
  return ROULETTE_WHEEL[Math.floor(midIdx)];
};

const BASE_SCORE = 1000;
const SNIPER_OVERRIDE_SCORE = 5000;
const FUSION_THRESHOLD = 3;
const DEFAULT_MAX_CHIPS = 15;
const EXPANDED_EXCEPTION_CHIPS = 18;

const CV_GROUPS = {
  'CV_0,1,4,7': [0, 1, 4, 7, 10, 11, 14, 17, 20, 21, 24, 27, 30, 31, 34],
  'CV_0,2,5,8': [0, 2, 5, 8, 10, 12, 15, 18, 20, 22, 25, 28, 30, 32, 35],
  'CV_0,3,6,9': [0, 3, 6, 9, 10, 13, 16, 19, 20, 23, 26, 29, 30, 33, 36]
};

const IMPERIAL_CORE_LOGIC = (history: number[], kb: KnowledgeBase) => {
  const scores = new Array(37).fill(0);
  const origins: { [key: number]: string[] } = {};
  const spreads: { [key: number]: number } = {};
  const dynamicWeights: { [lawId: string]: number } = {};
  
  const rules = kb.unbreakableRules || [];
  const isLawActive = (id: string) => {
    if (id === 'l30') return true; 
    return rules.find(r => r.id === id)?.isActive ?? true;
  };
  
  const activeDNA = kb.tendencyTable || MASTER_DNA_TABLE;
  const cleanHistory = history.slice(0, 12);
  const l10History = history.slice(0, 10);
  const n0 = cleanHistory[0]; 
  const n1 = cleanHistory[1]; 
  const n2 = cleanHistory[2]; 
  const n3 = cleanHistory[3]; 
  
  if (n0 === undefined) return { scores, origins, spreads, dynamicWeights };

  const weights = {
    l1: 1.0, l4: 1.0, l6: 1.0, l7: 1.0, l13: 1.0, 
    l30: 1.0, l32: 1.0, l33: 1.0, l34: 1.0, l35: 1.0, 
    l37: 1.0, l38: 1.5 // Peso agressivo para Terminal Quente
  };

  Object.assign(dynamicWeights, weights);

  const t0 = n0 % 10;
  const t1 = n1 !== undefined ? n1 % 10 : -1;
  const t2 = n2 !== undefined ? n2 % 10 : -1;
  const t3 = n3 !== undefined ? n3 % 10 : -1;

  if (isLawActive('l1')) {
    (activeDNA[n0] || []).forEach(target => {
      scores[target.target] += (BASE_SCORE * weights.l1);
      origins[target.target] = [...(origins[target.target] || []), "L1"];
      spreads[target.target] = Math.max(spreads[target.target] || 0, target.spread);
    });
  }

  if (isLawActive('l4')) {
    let targetTerminal = -1;
    if (t0 === t1 && t2 !== -1 && t2 !== t0) targetTerminal = t2;
    if (t1 === t2 && t3 !== -1 && t3 !== t1 && t0 !== t3) targetTerminal = t3;
    if (targetTerminal !== -1) {
      ROULETTE_WHEEL.filter(num => num % 10 === targetTerminal).forEach(num => {
        scores[num] += (SNIPER_OVERRIDE_SCORE * weights.l4);
        origins[num] = [...(origins[num] || []), "L4"];
        spreads[num] = 1; 
      });
    }
  }

  if (isLawActive('l38') && l10History.length >= 5) {
    const terminalCounts: Record<number, number> = {};
    l10History.forEach(num => {
      const term = num % 10;
      terminalCounts[term] = (terminalCounts[term] || 0) + 1;
    });
    Object.entries(terminalCounts).forEach(([term, count]) => {
      if (count >= 3) {
        const t = parseInt(term);
        ROULETTE_WHEEL.filter(n => n % 10 === t).forEach(n => {
          scores[n] += (BASE_SCORE * 2.0 * weights.l38);
          origins[n] = [...(origins[n] || []), "L38"];
          spreads[n] = 1;
        });
      }
    });
  }

  if (isLawActive('l30')) {
    const checkBack = (prevNum: number | undefined, label: string) => {
      if (prevNum !== undefined) {
        const prevTargets = activeDNA[prevNum] || [];
        const hasHit = prevTargets.some(t => getCircularDistance(n0, t.target) <= t.spread);
        prevTargets.forEach(target => {
          const multiplier = hasHit ? 0.4 : 1.6;
          scores[target.target] += (BASE_SCORE * multiplier * weights.l30);
          origins[target.target] = [...(origins[target.target] || []), label];
          spreads[target.target] = Math.max(spreads[target.target] || 0, target.spread);
        });
      }
    };
    checkBack(n1, "L30.1");
    checkBack(n2, "L30.2");
  }

  if (isLawActive('l32')) {
    const mirrors: Record<number, number> = { 12: 21, 21: 12, 13: 31, 31: 13, 23: 32, 32: 23 };
    if (mirrors[n0] !== undefined) {
      const target = mirrors[n0];
      scores[target] += (BASE_SCORE * 2.5 * weights.l32);
      origins[target] = [...(origins[target] || []), "L32"];
      spreads[target] = 1;
    }
  }

  return { scores, origins, spreads, dynamicWeights };
};

export const calculateMathAnalysis = (numbers: number[], kb: KnowledgeBase, consecutiveReds: number, accuracy: number): AnalysisResult => {
  try {
    const history12 = numbers.slice(0, 12);
    const { scores, origins, spreads, dynamicWeights } = IMPERIAL_CORE_LOGIC(numbers, kb);
    const isLawActive = (id: string) => (kb.unbreakableRules || []).find(r => r.id === id)?.isActive ?? true;

    const threshold = accuracy < 20 ? (BASE_SCORE * 1.5) : (BASE_SCORE * 0.8);
    
    const rawTargets = scores.map((s, i) => ({ 
      num: i, score: s, origins: origins[i] || [], 
      spread: spreads[i] !== undefined ? spreads[i] : 1, 
      label: origins[i]?.[0] || "ALVO" 
    })).filter(x => x.score >= threshold);

    const sortedRaw = [...rawTargets].sort((a, b) => b.score - a.score);
    const finalFiltered = [];
    let currentChipCount = 0;
    const currentMaxBudget = sortedRaw.some(item => item.origins.includes("L32") || item.origins.includes("L4") || item.origins.includes("L38")) ? EXPANDED_EXCEPTION_CHIPS : DEFAULT_MAX_CHIPS;
    
    for (const item of sortedRaw) {
      const chipCost = (item.spread * 2) + 1;
      if (currentChipCount + chipCost <= currentMaxBudget) {
        finalFiltered.push(item);
        currentChipCount += chipCost;
      }
    }
    
    const isHolding = isLawActive('l34') && history12.length >= 8 && accuracy < 15;
    
    return {
      top1: finalFiltered[0]?.num || 0,
      top4: finalFiltered.map(f => ({ num: f.num, score: f.score, label: f.label, spread: f.spread })),
      strategicPoints: finalFiltered.map(s => ({ anchor: s.num, neighbors: [], spread: s.spread, probability: accuracy, origins: s.origins })),
      sortedScores: finalFiltered,
      strategy: { 
        type: isHolding ? 'BLOCK' : (finalFiltered.length > 0 ? 'TABELA' : 'BRAKE'), 
        instruction: isHolding ? `HOLDING: ${accuracy}%` : (finalFiltered[0]?.origins?.join(' + ') || "AGUARDANDO"), 
        details: `ESTADO PORTABLE V33.81`, 
        dominantOrigins: Array.from(new Set(finalFiltered.flatMap(f => f.origins))) 
      },
      stats: { red: 0, black: 0, even: 0, odd: 0, low: 0, high: 0, dozens: [0,0,0], columns: [0,0,0] },
      confidence: accuracy, stability: 100, thoughtTrace: [], dynamicWeights: dynamicWeights
    };
  } catch (e) { return createBlockedResult("ERRO_IA", "REBOOTING", 0, {}); }
};

const createBlockedResult = (instruction: string, details: string, stability: number, weights: any): AnalysisResult => ({
  top1: 0, top4: [], strategicPoints: [], sortedScores: [],
  strategy: { type: 'BLOCK', instruction, details, dominantOrigins: [] },
  stats: { red: 0, black: 0, even: 0, odd: 0, low: 0, high: 0, dozens: [0,0,0], columns: [0,0,0] },
  confidence: 0, stability, thoughtTrace: [], dynamicWeights: weights
});

export const runAiVisionScan = async (base64Data: string) => {
  if (!process.env.API_KEY) throw new Error("API_KEY_MISSING");
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: { parts: [{ inlineData: { mimeType: 'image/jpeg', data: base64Data } }, { text: "Extraia o histórico de números da roleta." }] },
    config: { responseMimeType: "application/json", responseSchema: { type: Type.OBJECT, properties: { numbers: { type: Type.ARRAY, items: { type: Type.INTEGER } }, diagnostic: { type: Type.STRING } }, required: ["numbers", "diagnostic"] } },
  });
  const data = JSON.parse(response.text || '{}');
  return { numbers: data.numbers || [], diagnostic: data.diagnostic || "Processado", detectedPatterns: [] };
};
