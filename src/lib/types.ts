export type TaskType =
  | "chat"
  | "classification"
  | "summarisation"
  | "code"
  | "rag"
  | "agentic";
export type QualityNeed = "frontier" | "good_enough" | "cheapest";
export type Tier = 1 | 2 | 3; // 3 = frontier, 2 = strong, 1 = basic

export interface ModelInfo {
  id: string;
  provider: string;
  name: string;
  inputPerM: number; // USD per 1M input tokens
  outputPerM: number;
  cacheReadPerM: number | null; // null = provider has no prompt caching
  cacheWritePerM: number | null;
  batchDiscount: number | null; // 0.5 = 50% off, null = no batch API
  batchStacksWithCache: boolean;
  tiers: Record<TaskType, Tier>;
}

export interface WorkloadLine {
  id: string;
  modelId: string;
  requestsPerMonth: number;
  inputTokens: number;
  outputTokens: number;
  task: TaskType;
  quality: QualityNeed;
  prefixShare: number; // 0..1 repeated prefix share of input
  batchableShare: number; // 0..1 requests that can wait 24h
}

export interface LeverSavings {
  downgrade: number;
  routing: number;
  caching: number;
  batch: number;
  committed: number;
}

export interface LineResult {
  lineId: string;
  currentModelId: string;
  recommendedModelId: string;
  routedToModelId: string | null;
  routedShare: number;
  currentMonthly: number;
  optimisedMonthly: number;
  savings: LeverSavings;
}

export interface Report {
  lines: LineResult[];
  currentMonthly: number;
  optimisedMonthly: number;
  monthlySavings: number;
  annualSavings: number;
  byLever: LeverSavings;
}