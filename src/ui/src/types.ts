/**
 * Shared data shapes for the post-quantum auditor.
 * The shapes match the JSON served by the Python backend.
 */

export interface AuditResult {
  address: string;
  type: string;
  risk_level: string;
  notes: string;
}

export interface MigrationStep {
  step: number;
  description: string;
  tools: string[];
}

export interface CorrelationPoint {
  date: string;
  quantum_news_score: number;
  btc_price: number;
}
