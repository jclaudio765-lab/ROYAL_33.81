
export interface AnalysisResult {
  top1: number;
  top4: { num: number; score: number; label?: string; spread: number }[];
  strategicPoints: { 
    anchor: number; 
    neighbors: number[]; 
    spread: number; 
    probability: number;
    origins: string[];
    isGroup?: boolean;
    groupLabel?: string;
  }[];
  sortedScores: { num: number; score: number; spread: number; origins: string[]; label: string }[];
  strategy: {
    type: 'RACE' | 'TABELA' | 'BLOCK' | 'NUANCE_WAIT' | 'BRAKE';
    instruction: string;
    details: string;
    dominantOrigins: string[];
  };
  stats: {
    red: number;
    black: number;
    even: number;
    odd: number;
    low: number;
    high: number;
    dozens: [number, number, number];
    columns: [number, number, number];
  };
  confidence: number;
  stability: number; 
  thoughtTrace: string[]; 
  aiInsight?: string;
  isAiThinking?: boolean;
  blockedByRule?: string;
  dynamicWeights: { [lawId: string]: number };
  chaosLevel?: number;
}

export type TendencyRule = {
  target: number;
  spread: number; 
  relevance: number;
};

export type TendencyTable = {
  [triggerNumber: number]: TendencyRule[];
};

export interface UnbreakableRule {
  id: string;
  text: string;
  isActive: boolean;
  type: 'SYSTEM' | 'USER';
}

export interface KnowledgeBase {
  insights: string[];
  tendencyTable?: TendencyTable;
  unbreakableRules?: UnbreakableRule[];
  // Fix: Added lawPerformance to track hit/miss history (1 for hit, 0 for miss) of individual laws
  lawPerformance?: { [lawId: string]: number[] };
  lastUpdated: number;
}

export interface SessionStats {
  greens: number;
  reds: number;
  userGreens: number;
  userReds: number;
  total: number;
  accuracy: number;
  consecutiveReds: number;
  bankroll: number;
  initialBankroll: number;
  chipValue: number;
  currentBalance: number;
  pauseCount: number;
  hitHistory: boolean[]; // Buffer deslizante de 12 para acurácia de momento
}

export interface HistoryItem {
  id: string | number;
  inputNumbers: number[];
  top1: number;
  top4: string;
}

export interface DetectedPattern {
  name: string;
  color: string;
  numbers: number[];
}
