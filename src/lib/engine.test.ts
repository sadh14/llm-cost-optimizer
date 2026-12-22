import { describe, expect, it } from "vitest";
import { computeLine, computeReport, topOptions, verdictFor } from "./engine";
import type { ModelInfo, Tier, TaskType, WorkloadLine } from "./types";

const tiers = (
  t: Tier,
  o: Partial<Record<TaskType, Tier>> = {},
): Record<TaskType, Tier> => ({
  chat: t,
  classification: t,
  summarisation: t,
  code: t,
  rag: t,
  agentic: t,
  ...o,
});

// Fake round-number prices so tests never depend on real price changes.
const big: ModelInfo = {
  id: "big", provider: "x", name: "Big",
  inputPerM: 10, outputPerM: 30, cacheReadPerM: 1, cacheWritePerM: 12.5,
  batchDiscount: 0.5, batchStacksWithCache: true, tiers: tiers(3),
};
const mid: ModelInfo = {
  id: "mid", provider: "x", name: "Mid",
  inputPerM: 3, outputPerM: 15, cacheReadPerM: 0.3, cacheWritePerM: 3.75,
  batchDiscount: 0.5, batchStacksWithCache: true, tiers: tiers(2),
};
const small: ModelInfo = {
  id: "small", provider: "x", name: "Small",
  inputPerM: 0.25, outputPerM: 1.25, cacheReadPerM: 0.03, cacheWritePerM: 0.3,
  batchDiscount: 0.5, batchStacksWithCache: false,
  tiers: tiers(1, { classification: 2 }),
};

const line = (o: Partial<WorkloadLine> = {}): WorkloadLine => ({
  id: "l1", modelId: "big", requestsPerMonth: 1000,
  inputTokens: 1000, outputTokens: 500, task: "chat", quality: "frontier",
  prefixShare: 0, batchableShare: 0, ...o,
});

describe("cost engine", () => {
  it("computes current monthly cost from per-token prices", () => {
    const r = computeLine(line(), [big]);
    expect(r.currentMonthly).toBeCloseTo(25, 6);
  });

  it("downgrades to the cheapest model that meets the quality need", () => {
    const cls = computeLine(
      line({ task: "classification", quality: "good_enough" }),
      [big, mid, small],
    );
    expect(cls.recommendedModelId).toBe("small");
    const chat = computeLine(line({ quality: "good_enough" }), [big, mid, small]);
    expect(chat.recommendedModelId).toBe("mid");
    expect(topOptions(line({ quality: "good_enough" }), [big, mid, small], 3).map((m) => m.id)).toEqual(["mid", "big"]);
  });

  it("never downgrades or routes when quality must stay frontier", () => {
    const r = computeLine(line({ quality: "frontier" }), [big, mid, small]);
    expect(r.recommendedModelId).toBe("big");
    expect(r.routedToModelId).toBeNull();
    expect(r.savings.downgrade).toBe(0);
    expect(r.savings.routing).toBe(0);
  });

  it("picks the cheapest model when quality need is 'cheapest'", () => {
    const r = computeLine(line({ quality: "cheapest" }), [big, mid, small]);
    expect(r.recommendedModelId).toBe("small");
  });

  it("prices the cached prefix with cache read/write rates", () => {
    const r = computeLine(line({ prefixShare: 0.5 }), [big]);
    // 25 current -> 21.075 with caching (90% hit rate)
    expect(r.savings.caching).toBeCloseTo(3.925, 6);
  });

  it("computes caching savings on the recommended model, not the replaced one", () => {
    const r = computeLine(
      line({ quality: "good_enough", prefixShare: 0.5 }),
      [big, mid],
    );
    expect(r.recommendedModelId).toBe("mid");
    expect(r.savings.caching).toBeCloseTo(1.1775, 6); // mid prices
    expect(r.savings.caching).toBeLessThan(3.925); // what big would have given
  });

  it("applies batch discount only to the batchable share", () => {
    const r = computeLine(line({ batchableShare: 0.5 }), [big]);
    expect(r.savings.batch).toBeCloseTo(6.25, 6);
  });

  it("routes the easy share to a small model and keeps the rest", () => {
    const r = computeLine(line({ quality: "good_enough" }), [big, small]);
    expect(r.routedToModelId).toBe("small");
    expect(r.routedShare).toBe(0.4);
    expect(r.savings.routing).toBeCloseTo(9.65, 6); // 25 -> 15.35
  });
  it("routes easy good_enough traffic to the cheapest model; the rest stays on the recommended one", () => {
    const r = computeLine(line({ quality: "good_enough" }), [big, mid, small]);
    expect(r.recommendedModelId).toBe("mid");
    expect(r.routedToModelId).toBe("small");
    expect(r.routedShare).toBe(0.4);
    expect(r.savings.routing).toBeGreaterThan(0);
  });

  it("never routes frontier traffic to a lower-tier model", () => {
    const r = computeLine(line({ quality: "frontier" }), [big, mid, small]);
    expect(r.routedToModelId).toBeNull();
  });

  it("applies the flat committed-capacity discount last", () => {
    const r = computeLine(line(), [big]);
    expect(r.optimisedMonthly).toBeCloseTo(20, 6);
    expect(r.savings.committed).toBeCloseTo(5, 6);
  });

  it("does not double count: lever savings add up exactly to total savings", () => {
    const rep = computeReport(
      [
        line({ quality: "good_enough", prefixShare: 0.6, batchableShare: 0.5 }),
        line({ id: "l2", task: "classification", quality: "good_enough", requestsPerMonth: 200000, inputTokens: 300, outputTokens: 20, prefixShare: 0.8, batchableShare: 1 }),
      ],
      [big, mid, small],
    );
    const sum = Object.values(rep.byLever).reduce((a, b) => a + b, 0);
    expect(sum).toBeCloseTo(rep.monthlySavings, 6);
    for (const v of Object.values(rep.byLever)) expect(v).toBeGreaterThanOrEqual(0);
    expect(rep.optimisedMonthly).toBeLessThan(rep.currentMonthly);
  });

  it("throws on an unknown model id", () => {
    expect(() => computeLine(line({ modelId: "nope" }), [big])).toThrow();
  });

  it("classifies savings verdicts honestly", () => {
    expect(verdictFor(20)).toBe("already_efficient");
    expect(verdictFor(500)).toBe("moderate");
    expect(verdictFor(5000)).toBe("high_savings");
  });
});