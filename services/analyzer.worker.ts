
import { calculateMathAnalysis } from './rouletteAnalyzer';

/**
 * [NEURAL_WORKER_CORE] - V1.0
 * Este worker isola os cálculos pesados da Thread Principal.
 */

self.onmessage = (e: MessageEvent) => {
  const { numbers, kb, consecutiveReds, accuracy } = e.data;
  
  try {
    const result = calculateMathAnalysis(numbers, kb, consecutiveReds, accuracy);
    self.postMessage(result);
  } catch (err) {
    console.error("Erro no processamento do Worker:", err);
    self.postMessage({ error: true });
  }
};
