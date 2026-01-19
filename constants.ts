
import { UnbreakableRule, TendencyTable } from './types';

/**
 * =====================================================================
 * [CONSTITUIÇÃO IMPERIAL] - REGRAS PÉTREAS (MEMÓRIA FÍSICA)
 * =====================================================================
 */
export const USER_INSTRUCTIONS_MEMO = [
  "JURAMENTO R.V33.81: Nenhuma lógica de lei será simplificada. Limite máximo de 15 fichas por sugestão, exceto Leis 4 e 32 (18 fichas).",
  "MEMÓRIA PÉTREA: As leis 1, 4, 6, 7, 13, 30, 32, 33, 34, 35, 37 e 38 são o núcleo e não podem ser removidas.",
  "SISTEMA AUTÔNOMO: Esta interface opera em modo soberano, sem dependências de repositórios externos.",
  "FORMATO EXPLÍCITO: Os números devem ser sugeridos explicitamente escritos com a quantidade de vizinhos igual ao DNA. Ex: '4 1v, 14 1v'.",
  "SLIDING WINDOW (L12): O sistema processa EXCLUSIVAMENTE os últimos 12 giros para acurácia e gatilho.",
  "LEI 38 (TERMINAL QUENTE): Monitora a repetição de terminais e vizinhos na Race em ciclos de 10 giros.",
  "LEI 30 (ATIVAÇÃO PERMANENTE): A lei 30 (T_atrasado) deve permanecer ativa independente de qualquer alteração.",
  "NOMENCLATURA SECO (R.V33.81): Fichas sem vizinhos originadas na grade devem ser exibidas na race com o rótulo 'seco'.",
  "LEI 4 (SNIPER EXPANDIDO): Em confluências da L4, projetar cobertura 1V em todos os alvos. Teto de 18 fichas permitido.",
  "LEI 13 (CAVALOS VERTICAIS): Analisa sequências na grade e projeta a execução SECA na Race.",
  "CÁLCULO FINANCEIRO IMPERIAL: Desconto imediato do saldo apostado e premiação de 36x sobre a ficha assertiva.",
  "NÚCLEO V33.81: Blindagem absoluta contra travamento de placar e modo de força bruta para sugestões."
];

export const CONSTITUTION_FINGERPRINT = "ROYAL_PRO_V33_81_SECO_RACE_STAMP_ACTIVE";

export const ROULETTE_WHEEL: number[] = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];

export const RED_NUMBERS: Set<number> = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
export const BLACK_NUMBERS: Set<number> = new Set([2, 4, 6, 8, 10, 11, 13, 15, 17, 20, 22, 24, 26, 28, 29, 31, 33, 35]);

export const SYSTEM_LAWS: UnbreakableRule[] = [
  { id: 'l1', text: '1. DNA MASTER: Termômetro Estatístico.', isActive: true, type: 'SYSTEM' },
  { id: 'l4', text: '4. SNIPER DOMINANTE: ABBA/ABBC 1V (Expansão 18F).', isActive: true, type: 'SYSTEM' },
  { id: 'l6', text: '6. FLUXO CRESCENTE: Progressão (+).', isActive: true, type: 'SYSTEM' },
  { id: 'l7', text: '7. FLUXO DECRESCENTE: Progressão (-).', isActive: true, type: 'SYSTEM' },
  { id: 'l13', text: '13. CAVALOS VERTICAIS: Execução SECO na Race.', isActive: true, type: 'SYSTEM' },
  { id: 'l30', text: '30. T_atrasado: Simulação de 2 Rodas Atrasadas (VÍNCULO PERMANENTE).', isActive: true, type: 'SYSTEM' },
  { id: 'l32', text: '32. LEI DO ESPELHO: Todos os Espelhos (Exceção 18 Fichas).', isActive: true, type: 'SYSTEM' },
  { id: 'l33', text: '33. LEI DO BOOMERANG: Repetência Setorial.', isActive: true, type: 'SYSTEM' },
  { id: 'l34', text: '34. PROTOCOLO HOLDING: Bloqueio 20%.', isActive: true, type: 'SYSTEM' },
  { id: 'l35', text: '35. ALERTA MANIPULAÇÃO: Repetição Proximidade (2v).', isActive: true, type: 'SYSTEM' },
  { id: 'l37', text: '37. LEI DO FLUXO DE TERMINAIS ALTERNADOS: Padrão A-B-A.', isActive: true, type: 'SYSTEM' },
  { id: 'l38', text: '38. PROTOCOLO DO TERMINAL QUENTE: Mapeamento de Frequência L10.', isActive: true, type: 'SYSTEM' }
];

export const MASTER_DNA_TABLE: TendencyTable = {
  "0": [{ "target": 0, "spread": 1, "relevance": 1 }, { "target": 8, "spread": 1, "relevance": 1 }, { "target": 6, "spread": 1, "relevance": 1 }, { "target": 19, "spread": 1, "relevance": 1 }, { "target": 24, "spread": 1, "relevance": 1 }, { "target": 28, "spread": 1, "relevance": 1 }],
  "1": [{ "target": 1, "spread": 1, "relevance": 1 }, { "target": 11, "spread": 1, "relevance": 1 }, { "target": 7, "spread": 1, "relevance": 1 }, { "target": 25, "spread": 1, "relevance": 1 }, { "target": 26, "spread": 1, "relevance": 1 }],
  "2": [{ "target": 2, "spread": 1, "relevance": 1 }, { "target": 22, "spread": 1, "relevance": 1 }, { "target": 1, "spread": 1, "relevance": 1 }, { "target": 3, "spread": 1, "relevance": 1 }, { "target": 8, "spread": 1, "relevance": 1 }],
  "3": [{ "target": 18, "spread": 1, "relevance": 1 }, { "target": 28, "spread": 1, "relevance": 1 }, { "target": 8, "spread": 1, "relevance": 1 }, { "target": 1, "spread": 1, "relevance": 1 }],
  "4": [{ "target": 4, "spread": 1, "relevance": 1 }, { "target": 14, "spread": 1, "relevance": 1 }, { "target": 16, "spread": 1, "relevance": 1 }, { "target": 27, "spread": 1, "relevance": 1 }, { "target": 7, "spread": 1, "relevance": 1 }, { "target": 1, "spread": 0, "relevance": 1 }],
  "5": [{ "target": 5, "spread": 1, "relevance": 1 }, { "target": 34, "spread": 1, "relevance": 1 }, { "target": 1, "spread": 1, "relevance": 1 }, { "target": 2, "spread": 1, "relevance": 1 }],
  "6": [{ "target": 6, "spread": 1, "relevance": 1 }, { "target": 8, "spread": 1, "relevance": 1 }, { "target": 4, "spread": 1, "relevance": 1 }, { "target": 14, "spread": 1, "relevance": 1 }, { "target": 0, "spread": 1, "relevance": 1 }],
  "7": [{ "target": 7, "spread": 1, "relevance": 1 }, { "target": 27, "spread": 1, "relevance": 1 }, { "target": 20, "spread": 1, "relevance": 1 }, { "target": 23, "spread": 1, "relevance": 1 }, { "target": 4, "spread": 1, "relevance": 1 }],
  "8": [{ "target": 2, "spread": 1, "relevance": 1 }, { "target": 12, "spread": 1, "relevance": 1 }, { "target": 22, "spread": 1, "relevance": 1 }, { "target": 32, "spread": 1, "relevance": 1 }, { "target": 30, "spread": 2, "relevance": 1 }],
  "9": [{ "target": 1, "spread": 1, "relevance": 1 }, { "target": 11, "spread": 1, "relevance": 1 }, { "target": 21, "spread": 1, "relevance": 1 }, { "target": 31, "spread": 1, "relevance": 1 }, { "target": 19, "spread": 0, "relevance": 1 }, { "target": 29, "spread": 1, "relevance": 1 }],
  "10": [{ "target": 10, "spread": 1, "relevance": 1 }, { "target": 11, "spread": 1, "relevance": 1 }, { "target": 27, "spread": 1, "relevance": 1 }, { "target": 29, "spread": 1, "relevance": 1 }, { "target": 21, "spread": 1, "relevance": 1 }],
  "11": [{ "target": 30, "spread": 2, "relevance": 1 }, { "target": 19, "spread": 1, "relevance": 1 }, { "target": 22, "spread": 1, "relevance": 1 }, { "target": 24, "spread": 1, "relevance": 1 }, { "target": 2, "spread": 1, "relevance": 1 }],
  "12": [{ "target": 12, "spread": 1, "relevance": 1 }, { "target": 21, "spread": 1, "relevance": 1 }, { "target": 6, "spread": 1, "relevance": 1 }, { "target": 11, "spread": 1, "relevance": 1 }, { "target": 20, "spread": 1, "relevance": 1 }],
  "13": [{ "target": 13, "spread": 1, "relevance": 1 }, { "target": 10, "spread": 1, "relevance": 1 }, { "target": 29, "spread": 1, "relevance": 1 }, { "target": 31, "spread": 1, "relevance": 1 }, { "target": 4, "spread": 1, "relevance": 1 }],
  "14": [{ "target": 14, "spread": 2, "relevance": 1 }, { "target": 17, "spread": 2, "relevance": 1 }, { "target": 0, "spread": 2, "relevance": 1 }],
  "15": [{ "target": 15, "spread": 1, "relevance": 1 }, { "target": 28, "spread": 1, "relevance": 1 }, { "target": 27, "spread": 2, "relevance": 1 }, { "target": 20, "spread": 4, "relevance": 1 }],
  "16": [{ "target": 21, "spread": 2, "relevance": 1 }, { "target": 32, "spread": 1, "relevance": 1 }, { "target": 16, "spread": 1, "relevance": 1 }, { "target": 11, "spread": 1, "relevance": 1 }, { "target": 29, "spread": 1, "relevance": 1 }],
  "17": [{ "target": 1, "spread": 1, "relevance": 1 }, { "target": 11, "spread": 1, "relevance": 1 }, { "target": 21, "spread": 1, "relevance": 1 }, { "target": 31, "spread": 1, "relevance": 1 }, { "target": 17, "spread": 1, "relevance": 1 }, { "target": 3, "spread": 1, "relevance": 1 }],
  "18": [{ "target": 13, "spread": 1, "relevance": 1 }, { "target": 23, "spread": 1, "relevance": 1 }, { "target": 33, "spread": 1, "relevance": 1 }, { "target": 18, "spread": 1, "relevance": 1 }, { "target": 0, "spread": 0, "relevance": 1 }, { "target": 11, "spread": 0, "relevance": 1 }, { "target": 3, "spread": 1, "relevance": 1 }],
  "19": [{ "target": 4, "spread": 1, "relevance": 1 }, { "target": 14, "spread": 1, "relevance": 1 }, { "target": 16, "spread": 1, "relevance": 1 }, { "target": 27, "spread": 1, "relevance": 1 }, { "target": 1, "spread": 0, "relevance": 1 }],
  "20": [{ "target": 20, "spread": 1, "relevance": 1 }, { "target": 27, "spread": 1, "relevance": 1 }, { "target": 28, "spread": 1, "relevance": 1 }, { "target": 4, "spread": 1, "relevance": 1 }, { "target": 17, "spread": 0, "relevance": 1 }, { "target": 34, "spread": 0, "relevance": 1 }],
  "21": [{ "target": 4, "spread": 1, "relevance": 1 }, { "target": 14, "spread": 1, "relevance": 1 }, { "target": 16, "spread": 1, "relevance": 1 }, { "target": 27, "spread": 1, "relevance": 1 }, { "target": 12, "spread": 1, "relevance": 1 }, { "target": 1, "spread": 0, "relevance": 1 }],
  "22": [{ "target": 22, "spread": 1, "relevance": 1 }, { "target": 25, "spread": 1, "relevance": 1 }, { "target": 11, "spread": 1, "relevance": 1 }, { "target": 19, "spread": 1, "relevance": 1 }, { "target": 5, "spread": 1, "relevance": 1 }],
  "23": [{ "target": 23, "spread": 2, "relevance": 1 }, { "target": 27, "spread": 1, "relevance": 1 }, { "target": 20, "spread": 1, "relevance": 1 }, { "target": 19, "spread": 2, "relevance": 1 }, { "target": 7, "spread": 2, "relevance": 1 }],
  "24": [{ "target": 24, "spread": 1, "relevance": 1 }, { "target": 11, "spread": 1, "relevance": 1 }, { "target": 25, "spread": 1, "relevance": 1 }, { "target": 26, "spread": 1, "relevance": 1 }, { "target": 22, "spread": 1, "relevance": 1 }],
  "25": [{ "target": 25, "spread": 1, "relevance": 1 }, { "target": 22, "spread": 1, "relevance": 1 }, { "target": 27, "spread": 1, "relevance": 1 }, { "target": 29, "spread": 1, "relevance": 1 }, { "target": 1, "spread": 1, "relevance": 1 }],
  "26": [{ "target": 11, "spread": 1, "relevance": 1 }, { "target": 21, "spread": 1, "relevance": 1 }, { "target": 31, "spread": 1, "relevance": 1 }, { "target": 0, "spread": 1, "relevance": 1 }, { "target": 1, "spread": 1, "relevance": 1 }],
  "27": [{ "target": 27, "spread": 1, "relevance": 1 }, { "target": 7, "spread": 1, "relevance": 1 }, { "target": 11, "spread": 1, "relevance": 1 }, { "target": 21, "spread": 1, "relevance": 1 }, { "target": 20, "spread": 1, "relevance": 1 }],
  "28": [{ "target": 3, "spread": 1, "relevance": 1 }, { "target": 13, "spread": 1, "relevance": 1 }, { "target": 23, "spread": 1, "relevance": 1 }, { "target": 33, "spread": 1, "relevance": 1 }, { "target": 20, "spread": 1, "relevance": 1 }],
  "29": [{ "target": 1, "spread": 1, "relevance": 1 }, { "target": 11, "spread": 1, "relevance": 1 }, { "target": 21, "spread": 1, "relevance": 1 }, { "target": 31, "spread": 1, "relevance": 1 }, { "target": 7, "spread": 1, "relevance": 1 }, { "target": 10, "spread": 1, "relevance": 1 }],
  "30": [{ "target": 30, "spread": 2, "relevance": 1 }, { "target": 25, "spread": 1, "relevance": 1 }, { "target": 22, "spread": 1, "relevance": 1 }],
  "31": [{ "target": 5, "spread": 1, "relevance": 1 }, { "target": 15, "spread": 1, "relevance": 1 }, { "target": 25, "spread": 1, "relevance": 1 }, { "target": 35, "spread": 1, "relevance": 1 }, { "target": 31, "spread": 1, "relevance": 1 }, { "target": 13, "spread": 1, "relevance": 1 }],
  "32": [{ "target": 16, "spread": 1, "relevance": 1 }, { "target": 34, "spread": 1, "relevance": 1 }, { "target": 0, "spread": 1, "relevance": 1 }, { "target": 8, "spread": 1, "relevance": 1 }],
  "33": [{ "target": 33, "spread": 1, "relevance": 1 }, { "target": 34, "spread": 1, "relevance": 1 }, { "target": 15, "spread": 1, "relevance": 1 }, { "target": 35, "spread": 1, "relevance": 1 }, { "target": 22, "spread": 1, "relevance": 1 }, { "target": 11, "spread": 1, "relevance": 1 }, { "target": 0, "spread": 0, "relevance": 1 }, { "target": 26, "spread": 0, "relevance": 1 }],
  "34": [{ "target": 34, "spread": 1, "relevance": 1 }, { "target": 33, "spread": 1, "relevance": 1 }, { "target": 5, "spread": 1, "relevance": 1 }, { "target": 0, "spread": 1, "relevance": 1 }, { "target": 18, "spread": 1, "relevance": 1 }],
  "35": [{ "target": 6, "spread": 1, "relevance": 1 }, { "target": 16, "spread": 1, "relevance": 1 }, { "target": 26, "spread": 1, "relevance": 1 }, { "target": 36, "spread": 1, "relevance": 1 }, { "target": 31, "spread": 1, "relevance": 1 }],
  "36": [{ "target": 36, "spread": 2, "relevance": 1 }, { "target": 21, "spread": 2, "relevance": 1 }, { "target": 35, "spread": 1, "relevance": 1 }, { "target": 19, "spread": 0, "relevance": 1 }, { "target": 9, "spread": 2, "relevance": 1 }]
};
