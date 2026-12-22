import type {
  LeverSavings,
  LineResult,
  ModelInfo,
  QualityNeed,
  Report,
  Tier,
  TaskType,
  WorkloadLine,
} from "./types";

// Every assumption lives here so it can be documented and tested.
export const ASSUMPTIONS = {
  cacheHitRate: 0.9, // share of cached-prefix tokens served as cache reads
  committedDiscount: 0.2, // Meterline flat 20% off remaining list-price spend
  // Share of requests that are "easy" enough to route to a small model.
  easyShare: {
    classification: 0.8,
    summarisation: 0.5,
    agentic: 0.5,
    chat: 0.4,
    rag: 0.4,
    code: 0.2,
  } as Record<TaskType, number>,
};

const REQUIRED_TIER: Record<QualityNeed, Tier> = {
  frontier: 3,
  good_enough: 2,
  cheapest: 1,
};

/** Cost of one request at list price, no discounts. */
export function blendedPrice(m: ModelInfo, line: WorkloadLine): number {
  return (
    (line.inputTokens * m.inputPerM + line.outputTokens * m.outputPerM) / 1e6
  );
}

function prefixPrice(m: ModelInfo, useCache: boolean): number {
  if (!useCache || m.cacheReadPerM === null) return m.inputPerM;
  const write = m.cacheWritePerM ?? m.inputPerM;
  const hit = ASSUMPTIONS.cacheHitRate;
  const effective = hit * m.cacheReadPerM + (1 - hit) * write;
  return Math.min(effective, m.inputPerM);
}

function perRequestCost(
  m: ModelInfo,
  line: WorkloadLine,
  useCache: boolean,
): number {
  const prefix = line.inputTokens * line.prefixShare;
  const rest = line.inputTokens - prefix;
  return (
    (rest * m.inputPerM +
      prefix * prefixPrice(m, useCache) +
      line.outputTokens * m.outputPerM) /
    1e6
  );
}

function segmentCost(
  m: ModelInfo,
  requests: number,
  line: WorkloadLine,
  opts: { cache: boolean; batch: boolean },
): number {
  const canBatch = opts.batch && m.batchDiscount !== null;
  const batchReq = canBatch ? requests * line.batchableShare : 0;
  const liveReq = requests - batchReq;
  const live = liveReq * perRequestCost(m, line, opts.cache);
  if (!canBatch || batchReq === 0) return live;
  const d = m.batchDiscount ?? 0;
  const batchedPerReq = m.batchStacksWithCache
    ? perRequestCost(m, line, opts.cache) * (1 - d)
    : // Providers where the two don't stack: take whichever is cheaper.
      Math.min(
        perRequestCost(m, line, false) * (1 - d),
        perRequestCost(m, line, opts.cache),
      );
  return live + batchReq * batchedPerReq;
}

/** Models that meet the quality requirement, cheapest first. */
export function qualifyingModels(
  line: WorkloadLine,
  catalog: ModelInfo[],
): ModelInfo[] {
  const need = REQUIRED_TIER[line.quality];
  return catalog
    .filter((m) => m.tiers[line.task] >= need)
    .sort((a, b) => blendedPrice(a, line) - blendedPrice(b, line));
}

export function topOptions(
  line: WorkloadLine,
  catalog: ModelInfo[],
  n = 3,
): ModelInfo[] {
  return qualifyingModels(line, catalog).slice(0, n);
}

function routingTarget(
  line: WorkloadLine,
  catalog: ModelInfo[],
  base: ModelInfo,
): ModelInfo | null {
  // Routing sends only the EASY share of traffic to the cheapest model. The hard
  // share stays on the recommended model, which already meets the quality bar.
  // If the user must stay frontier, nothing is routed.
  if (line.quality === "frontier") return null;

  const cheapest = catalog
    .filter((m) => m.tiers[line.task] >= 1)
    .sort((a, b) => blendedPrice(a, line) - blendedPrice(b, line))[0];
  if (!cheapest) return null;

  return blendedPrice(cheapest, line) < blendedPrice(base, line) ? cheapest : null;
}

/**
 * Lever order (each stage works on what the previous one left):
 * 1. downgrade  - changes which model's prices every later lever uses
 * 2. routing    - moves easy traffic off, so later levers don't discount it twice
 * 3. caching    - only on the model(s) that still serve the traffic
 * 4. batch      - only on the remaining traffic that can wait
 * 5. committed  - flat % on whatever list-price spend is left
 */
export function computeLine(
  line: WorkloadLine,
  catalog: ModelInfo[],
): LineResult {
  const current = catalog.find((m) => m.id === line.modelId);
  if (!current) throw new Error(`Unknown model: ${line.modelId}`);

  const best = qualifyingModels(line, catalog)[0];
  const recommended =
    best && blendedPrice(best, line) < blendedPrice(current, line)
      ? best
      : current;

  const target = routingTarget(line, catalog, recommended);
  const share = target ? ASSUMPTIONS.easyShare[line.task] : 0;
  const req = line.requestsPerMonth;

  const routed: { m: ModelInfo; share: number }[] =
    target && share > 0
      ? [
          { m: recommended, share: 1 - share },
          { m: target, share },
        ]
      : [{ m: recommended, share: 1 }];

  const sum = (
    segs: { m: ModelInfo; share: number }[],
    opts: { cache: boolean; batch: boolean },
  ) =>
    segs.reduce((acc, s) => acc + segmentCost(s.m, req * s.share, line, opts), 0);

  const none = { cache: false, batch: false };
  const c0 = segmentCost(current, req, line, none);
  const c1 = sum([{ m: recommended, share: 1 }], none);
  const c2 = sum(routed, none);
  const c3 = sum(routed, { cache: true, batch: false });
  const c4 = sum(routed, { cache: true, batch: true });
  const c5 = c4 * (1 - ASSUMPTIONS.committedDiscount);

  return {
    lineId: line.id,
    currentModelId: current.id,
    recommendedModelId: recommended.id,
    routedToModelId: target && share > 0 ? target.id : null,
    routedShare: target ? share : 0,
    currentMonthly: c0,
    optimisedMonthly: c5,
    savings: {
      downgrade: c0 - c1,
      routing: c1 - c2,
      caching: c2 - c3,
      batch: c3 - c4,
      committed: c4 - c5,
    },
  };
}

export function computeReport(
  lines: WorkloadLine[],
  catalog: ModelInfo[],
): Report {
  const results = lines.map((l) => computeLine(l, catalog));
  const byLever: LeverSavings = {
    downgrade: 0,
    routing: 0,
    caching: 0,
    batch: 0,
    committed: 0,
  };
  let currentMonthly = 0;
  let optimisedMonthly = 0;
  for (const r of results) {
    currentMonthly += r.currentMonthly;
    optimisedMonthly += r.optimisedMonthly;
    byLever.downgrade += r.savings.downgrade;
    byLever.routing += r.savings.routing;
    byLever.caching += r.savings.caching;
    byLever.batch += r.savings.batch;
    byLever.committed += r.savings.committed;
  }
  const monthlySavings = currentMonthly - optimisedMonthly;
  return {
    lines: results,
    currentMonthly,
    optimisedMonthly,
    monthlySavings,
    annualSavings: monthlySavings * 12,
    byLever,
  };
}

export type Verdict = "high_savings" | "moderate" | "already_efficient";

export function verdictFor(monthlySavings: number): Verdict {
  if (monthlySavings > 1000) return "high_savings";
  if (monthlySavings < 50) return "already_efficient";
  return "moderate";
}